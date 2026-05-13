import { createGetLocksForTokenAdapter } from "../core/getLocksForTokenAdapterFactory.js";
import { LockerAdapter } from "../core/types.js";

const base: LockerAdapter = {
  meta: {
    id: "pinksale-pinklock-v1",
    providerName: "PinkSale",
    protocol: "PinkLock",
    version: "v1",
    supportedChains: ["56"],
    lockerByChain: {
      "56": "0x7ee058420e5937496f5a2096f04caa7721cf70cc"
    },
    priority: 2,
    implemented: true
  },
  supports(chainId): chainId is "56" {
    return this.meta.supportedChains.includes(chainId as "56");
  },
  getLockerAddress(chainId) {
    const address = this.meta.lockerByChain[chainId];
    if (!address) throw new Error(`Locker address not configured for ${this.meta.id} on chain ${chainId}`);
    return address;
  },
  readLocks: async () => ({ totalLocks: 0n, locks: [], range: { start: 0n, end: 0n } })
};

export const pinksaleV1Adapter = createGetLocksForTokenAdapter(base, (chainId) => {
  if (chainId === "56") {
    return { countFunctionName: "totalLockCountForToken", supportsPoolDiscovery: false };
  }

  return {};
});
