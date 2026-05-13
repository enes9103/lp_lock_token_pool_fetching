import { createGetLocksForTokenAdapter } from "../core/getLocksForTokenAdapterFactory.js";
import { LockerAdapter } from "../core/types.js";

const base: LockerAdapter = {
  meta: {
    id: "pinksale-pinklock-v2",
    providerName: "PinkSale",
    protocol: "PinkLock",
    version: "v2",
    supportedChains: ["56"],
    lockerByChain: {
      "56": "0x407993575c91ce7643a4d4ccacc9a98c36ee1bbe"
    },
    priority: 1,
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

export const pinksaleV2Adapter = createGetLocksForTokenAdapter(base, (chainId) => {
  if (chainId === "56") {
    return { countFunctionName: "totalLockCountForToken", supportsPoolDiscovery: false };
  }

  return {};
});
