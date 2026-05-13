import { createGetLocksForTokenAdapter } from "../core/getLocksForTokenAdapterFactory.js";
import { LockerAdapter } from "../core/types.js";

const base: LockerAdapter = {
  meta: {
    id: "uncx-locker-v31",
    providerName: "UNCX",
    protocol: "UNCX",
    version: "v3.1",
    supportedChains: ["56", "1", "8453"],
    lockerByChain: {
      "56": "0xf1f7f21e2ea80ab110d0f95faa64655688341990",
      "1": "0x7f5c649856f900d15c83741f45ae46f5c6858234",
      "8453": "0x231278edd38b00b07fbd52120cef685b9baebcc1"
    },
    priority: 10,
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

export const uncxV31Adapter = createGetLocksForTokenAdapter(base, (chainId) => {
  const profileByChain = {
    "56": { countFunctionName: "getNumLocksForToken" as const, allowCountOnlyOnListError: true },
    "1": { countFunctionName: "getNumLocksForToken" as const, allowCountOnlyOnListError: true },
    "8453": { countFunctionName: "getNumLocksForToken" as const, allowCountOnlyOnListError: true }
  } as const;
  return profileByChain[chainId];
});
