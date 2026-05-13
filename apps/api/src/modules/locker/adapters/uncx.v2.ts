import { createGetLocksForTokenAdapter } from "../core/getLocksForTokenAdapterFactory.js";
import { LockerAdapter } from "../core/types.js";

const base: LockerAdapter = {
  meta: {
    id: "uncx-locker-v2",
    providerName: "UNCX",
    protocol: "UNCX",
    version: "v2",
    supportedChains: ["56", "1", "8453"],
    lockerByChain: {
      "56": "0xc765bddb93b0d1c1a88282ba0fa6b2d00e3e0c83",
      "1": "0x663a5c229c09b049e36dcc11a9b0d4a8eb9db214",
      "8453": "0xc4e637d37113192f4f1f060daebd7758de7f4131"
    },
    priority: 11,
    implemented: true
  },
  supports(chainId): chainId is "56" | "1" | "8453" {
    return this.meta.supportedChains.includes(chainId as "56" | "1" | "8453");
  },
  getLockerAddress(chainId) {
    const address = this.meta.lockerByChain[chainId];
    if (!address) throw new Error(`Locker address not configured for ${this.meta.id} on chain ${chainId}`);
    return address;
  },
  readLocks: async () => ({ totalLocks: 0n, locks: [], range: { start: 0n, end: 0n } })
};

export const uncxV2Adapter = createGetLocksForTokenAdapter(base, (chainId) => {
  const profileByChain = {
    "56": {
      countFunctionName: "getNumLocksForToken" as const,
      allowCountOnlyOnListError: true,
      readStrategy: "tokenLocksByIndex" as const
    },
    "1": {
      countFunctionName: "getNumLocksForToken" as const,
      allowCountOnlyOnListError: true,
      readStrategy: "tokenLocksByIndex" as const
    },
    "8453": {
      countFunctionName: "getNumLocksForToken" as const,
      allowCountOnlyOnListError: true,
      readStrategy: "tokenLocksByIndex" as const
    }
  } as const;
  return profileByChain[chainId];
});
