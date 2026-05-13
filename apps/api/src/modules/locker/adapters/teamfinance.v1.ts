import { AdapterDiscoverInput, AdapterDiscoverOutput, AdapterReadInput, AdapterReadOutput, LockerAdapter } from "../core/types.js";

const teamFinanceAbi = [
  {
    type: "function",
    name: "getAllDepositIds",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256[]" }]
  },
  {
    type: "function",
    name: "getDepositDetails",
    stateMutability: "view",
    inputs: [{ name: "_id", type: "uint256" }],
    outputs: [
      {
        type: "tuple",
        components: [
          { name: "tokenAddress", type: "address" },
          { name: "withdrawalAddress", type: "address" },
          { name: "tokenAmount", type: "uint256" },
          { name: "unlockTime", type: "uint256" },
          { name: "withdrawn", type: "bool" }
        ]
      }
    ]
  }
] as const;

type DepositDetails = readonly [`0x${string}`, `0x${string}`, bigint, bigint, boolean];

const base: LockerAdapter = {
  meta: {
    id: "teamfinance-locker-v1",
    providerName: "TeamFinance",
    protocol: "TeamFinance",
    version: "v1",
    supportedChains: ["1", "56", "8453"],
    lockerByChain: {
      "1": "0xe2fe530c047f2d85298b07d9333c05737f1435fb",
      "56": "0x0c89c0407775dd89b12918b9c0aa42bf96518820",
      "8453": "0x4f0fd563be89ec8c3e7d595bf3639128c0a7c33a"
    },
    priority: 12,
    implemented: true
  },
  supports(chainId): chainId is "1" | "56" | "8453" {
    return this.meta.supportedChains.includes(chainId as "1" | "56" | "8453");
  },
  getLockerAddress(chainId) {
    const address = this.meta.lockerByChain[chainId];
    if (!address) throw new Error(`Locker address not configured for ${this.meta.id} on chain ${chainId}`);
    return address;
  },
  discoverPools: async (input) => discoverPools(base, input),
  readLocks: async (input) => readLocks(base, input)
};

const getAllDepositIds = async (adapter: LockerAdapter, input: Pick<AdapterReadInput, "client" | "chainId">): Promise<bigint[]> => {
  const locker = adapter.getLockerAddress(input.chainId);
  return (await input.client.readContract({
    address: locker,
    abi: [teamFinanceAbi[0]],
    functionName: "getAllDepositIds"
  })) as bigint[];
};

const getDepositDetails = async (
  adapter: LockerAdapter,
  input: Pick<AdapterReadInput, "client" | "chainId">,
  depositId: bigint
): Promise<DepositDetails> => {
  const locker = adapter.getLockerAddress(input.chainId);
  return (await input.client.readContract({
    address: locker,
    abi: [teamFinanceAbi[1]],
    functionName: "getDepositDetails",
    args: [depositId]
  })) as DepositDetails;
};

const discoverPools = async (adapter: LockerAdapter, input: AdapterDiscoverInput): Promise<AdapterDiscoverOutput> => {
  const allIds = await getAllDepositIds(adapter, input);
  const totalPools = BigInt(allIds.length);
  if (totalPools === 0n) {
    return { totalPools: 0n, range: { start: 0n, end: 0n }, pools: [] };
  }

  const fetchCount = totalPools > BigInt(input.pageSize) ? BigInt(input.pageSize) : totalPools;
  const start = totalPools - fetchCount;
  const end = totalPools;

  const seen = new Set<string>();
  const pools: `0x${string}`[] = [];

  for (let i = start; i < end; i++) {
    const depositId = allIds[Number(i)];
    const details = await getDepositDetails(adapter, input, depositId);
    const [tokenAddress, , tokenAmount, , withdrawn] = details;
    if (withdrawn || tokenAmount === 0n) continue;
    const key = tokenAddress.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    pools.push(tokenAddress);
  }

  return {
    totalPools,
    range: { start, end },
    pools
  };
};

const readLocks = async (adapter: LockerAdapter, input: AdapterReadInput): Promise<AdapterReadOutput> => {
  const allIds = await getAllDepositIds(adapter, input);
  if (!allIds.length) {
    return { totalLocks: 0n, range: { start: 0n, end: 0n }, locks: [] };
  }

  const target = input.poolId.toLowerCase();
  const matched: {
    lockId: string;
    owner: string;
    amount: string;
    initialAmount: string;
    lockDate: string;
    unlockDate: string;
  }[] = [];

  for (const depositId of allIds) {
    const details = await getDepositDetails(adapter, input, depositId);
    const [tokenAddress, withdrawalAddress, tokenAmount, unlockTime, withdrawn] = details;
    if (tokenAddress.toLowerCase() !== target || withdrawn || tokenAmount === 0n) continue;
    matched.push({
      lockId: depositId.toString(),
      owner: withdrawalAddress,
      amount: tokenAmount.toString(),
      initialAmount: tokenAmount.toString(),
      lockDate: "0",
      unlockDate: unlockTime.toString()
    });
  }

  const totalLocks = BigInt(matched.length);
  if (totalLocks === 0n) {
    return { totalLocks: 0n, range: { start: 0n, end: 0n }, locks: [] };
  }

  const end = totalLocks > BigInt(input.pageSize) ? BigInt(input.pageSize) : totalLocks;
  return {
    totalLocks,
    range: { start: 0n, end },
    locks: matched.slice(0, Number(end))
  };
};

export const teamFinanceV1Adapter = base;
