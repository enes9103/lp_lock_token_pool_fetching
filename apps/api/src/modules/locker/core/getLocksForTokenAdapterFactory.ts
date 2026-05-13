import { LockerAdapter } from "./types.js";
import { normalizeGetLocksForToken } from "./normalizers.js";
import { ChainId } from "./types.js";

const getLocksForTokenAbi = [
  {
    type: "function",
    name: "getNumLocksForToken",
    stateMutability: "view",
    inputs: [{ name: "_lpToken", type: "address" }],
    outputs: [{ name: "", type: "uint256" }]
  },
  {
    type: "function",
    name: "getLocksForToken",
    stateMutability: "view",
    inputs: [
      { name: "_lpToken", type: "address" },
      { name: "_start", type: "uint256" },
      { name: "_end", type: "uint256" }
    ],
    outputs: [
      {
        name: "",
        type: "tuple[]",
        components: [
          { name: "lockDate", type: "uint256" },
          { name: "amount", type: "uint256" },
          { name: "initialAmount", type: "uint256" },
          { name: "unlockDate", type: "uint256" },
          { name: "lockID", type: "uint256" },
          { name: "owner", type: "address" }
        ]
      }
    ]
  }
] as const;

const discoverLockedTokensAbi = [
  {
    type: "function",
    name: "getNumLockedTokens",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }]
  },
  {
    type: "function",
    name: "getLockedTokenAtIndex",
    stateMutability: "view",
    inputs: [{ name: "_index", type: "uint256" }],
    outputs: [{ name: "", type: "address" }]
  }
] as const;

type GetLocksForTokenProfile = {
  countFunctionName?: "getNumLocksForToken" | "totalLockCountForToken";
  listFunctionName?: "getLocksForToken";
  supportsPoolDiscovery?: boolean;
  allowCountOnlyOnListError?: boolean;
  readStrategy?: "rangeCall" | "tokenLocksByIndex";
};

type ProfileResolver = GetLocksForTokenProfile | ((chainId: ChainId) => GetLocksForTokenProfile);

const countAbiByFunction = {
  getNumLocksForToken: getLocksForTokenAbi[0],
  totalLockCountForToken: {
    type: "function",
    name: "totalLockCountForToken",
    stateMutability: "view",
    inputs: [{ name: "_tokenAddress", type: "address" }],
    outputs: [{ name: "", type: "uint256" }]
  }
} as const;

export const createGetLocksForTokenAdapter = (
  adapter: LockerAdapter,
  profile: ProfileResolver = {}
): LockerAdapter => ({
  ...adapter,
  discoverPools: async ({ client, chainId, pageSize }) => {
    const resolvedProfile = typeof profile === "function" ? profile(chainId) : profile;
    if (resolvedProfile.supportsPoolDiscovery === false) {
      throw new Error(`pool_discovery_not_supported_for_${adapter.meta.id}_${chainId}`);
    }

    const locker = adapter.getLockerAddress(chainId);
    const totalPools = (await client.readContract({
      address: locker,
      abi: [discoverLockedTokensAbi[0]],
      functionName: "getNumLockedTokens"
    })) as bigint;

    if (totalPools === 0n) {
      return { totalPools, range: { start: 0n, end: 0n }, pools: [] };
    }

    const end = totalPools > BigInt(pageSize) ? BigInt(pageSize) : totalPools;
    const pools: `0x${string}`[] = [];
    for (let i = 0n; i < end; i++) {
      const pool = (await client.readContract({
        address: locker,
        abi: [discoverLockedTokensAbi[1]],
        functionName: "getLockedTokenAtIndex",
        args: [i]
      })) as `0x${string}`;
      pools.push(pool);
    }

    return {
      totalPools,
      range: { start: 0n, end },
      pools
    };
  },
  readLocks: async ({ client, chainId, poolId, pageSize }) => {
    const resolvedProfile = typeof profile === "function" ? profile(chainId) : profile;
    const countFunctionName = resolvedProfile.countFunctionName ?? "getNumLocksForToken";
    const listFunctionName = resolvedProfile.listFunctionName ?? "getLocksForToken";
    const readStrategy = resolvedProfile.readStrategy ?? "rangeCall";
    const locker = adapter.getLockerAddress(chainId);

    const totalLocks = (await client.readContract({
      address: locker,
      abi: [countAbiByFunction[countFunctionName]],
      functionName: countFunctionName,
      args: [poolId]
    })) as bigint;

    if (totalLocks === 0n) {
      return {
        totalLocks,
        range: { start: 0n, end: 0n },
        locks: []
      };
    }

    const fetchCount = totalLocks > BigInt(pageSize) ? BigInt(pageSize) : totalLocks;
    const end = fetchCount - 1n;

    let rawLocks: readonly {
      lockDate: bigint;
      amount: bigint;
      initialAmount: bigint;
      unlockDate: bigint;
      lockID: bigint;
      owner: `0x${string}`;
    }[] = [];

    try {
      if (readStrategy === "tokenLocksByIndex") {
        const tokenLocksGetterAbi = [
          {
            type: "function",
            name: "tokenLocks",
            stateMutability: "view",
            inputs: [
              { name: "", type: "address" },
              { name: "", type: "uint256" }
            ],
            outputs: [
              { name: "lockDate", type: "uint256" },
              { name: "amount", type: "uint256" },
              { name: "initialAmount", type: "uint256" },
              { name: "unlockDate", type: "uint256" },
              { name: "lockID", type: "uint256" },
              { name: "owner", type: "address" }
            ]
          }
        ] as const;

        const list: {
          lockDate: bigint;
          amount: bigint;
          initialAmount: bigint;
          unlockDate: bigint;
          lockID: bigint;
          owner: `0x${string}`;
        }[] = [];
        for (let i = 0n; i <= end; i++) {
          const rowRaw = (await client.readContract({
            address: locker,
            abi: tokenLocksGetterAbi,
            functionName: "tokenLocks",
            args: [poolId, i]
          })) as readonly [bigint, bigint, bigint, bigint, bigint, `0x${string}`];
          const row = {
            lockDate: rowRaw[0],
            amount: rowRaw[1],
            initialAmount: rowRaw[2],
            unlockDate: rowRaw[3],
            lockID: rowRaw[4],
            owner: rowRaw[5]
          };
          list.push(row);
        }
        rawLocks = list;
      } else {
        rawLocks = (await client.readContract({
          address: locker,
          abi: getLocksForTokenAbi,
          functionName: listFunctionName,
          args: [poolId, 0n, end]
        })) as readonly {
          lockDate: bigint;
          amount: bigint;
          initialAmount: bigint;
          unlockDate: bigint;
          lockID: bigint;
          owner: `0x${string}`;
        }[];
      }
    } catch (error) {
      if (!resolvedProfile.allowCountOnlyOnListError) {
        throw error;
      }
      return {
        totalLocks,
        range: { start: 0n, end },
        locks: []
      };
    }

    return {
      totalLocks,
      range: { start: 0n, end },
      locks: normalizeGetLocksForToken(rawLocks)
    };
  }
});
