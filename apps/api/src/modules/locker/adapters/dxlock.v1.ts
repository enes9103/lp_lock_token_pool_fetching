import { createGetLocksForTokenAdapter } from "../core/getLocksForTokenAdapterFactory.js";
import { LockerAdapter } from "../core/types.js";

const base: LockerAdapter = {
  meta: {
    id: "dxlock-v1",
    providerName: "DxLock",
    protocol: "DxLock",
    version: "v1",
    supportedChains: ["1", "56", "8453"],
    lockerByChain: {
      "1": "0x180Ad8AFBa82d80c21bfdE40966567Fa45f6332F",
      "56": "0x180Ad8AFBa82d80c21bfdE40966567Fa45f6332F",
      "8453": "0x180Ad8AFBa82d80c21bfdE40966567Fa45f6332F"
    },
    priority: 13,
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
  readLocks: async () => ({ totalLocks: 0n, locks: [], range: { start: 0n, end: 0n } })
};

export const dxlockV1Adapter = createGetLocksForTokenAdapter(base, () => ({
  countFunctionName: "getNumLocksForToken",
  allowCountOnlyOnListError: true,
  supportsPoolDiscovery: false
}));

