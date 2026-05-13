import { LockerAdapter, LockerProtocol } from "../core/types.js";

const notImplementedRead = async () => {
  throw new Error("adapter_not_implemented");
};

const createStub = (
  id: string,
  providerName: string,
  protocol: LockerProtocol,
  supportedChains: ("1" | "56" | "8453")[],
  priority: number
): LockerAdapter => ({
  meta: {
    id,
    providerName,
    protocol,
    version: "pending",
    supportedChains,
    lockerByChain: {},
    priority,
    implemented: false
  },
  supports(chainId): chainId is "1" | "56" | "8453" {
    return this.meta.supportedChains.includes(chainId as "1" | "56" | "8453");
  },
  getLockerAddress(chainId) {
    const address = this.meta.lockerByChain[chainId];
    if (!address) throw new Error(`locker_address_missing_for_${this.meta.id}_${chainId}`);
    return address;
  },
  readLocks: notImplementedRead
});

// Matrix sourced from the Supported Locker table for Ethereum(1), BSC(56), Base(8453)
export const stubAdapters: LockerAdapter[] = [
  createStub("goplus-safetoken-locker", "GoPlus SafeToken Locker", "GoPlusSafeTokenLocker", ["1", "56", "8453"], 100),
  createStub("onlymoons", "OnlyMoons", "OnlyMoons", ["1", "56", "8453"], 101),
  createStub("tokentool-lock", "TokenToolLock", "TokenToolLock", ["56"], 102),
  createStub("dxlock", "DxLock", "DxLock", ["1", "56", "8453"], 103),
  createStub("daolock", "DaoLock", "DaoLock", ["56"], 104),
  createStub("floki", "Floki", "Floki", ["1", "56"], 105),
  createStub("teamfinance", "TeamFinance", "TeamFinance", ["1", "56", "8453"], 106),
  createStub("maplelocker", "MapleLocker", "MapleLocker", ["56"], 107),
  createStub("deeplock", "DeepLock", "DeepLock", ["56"], 108),
  createStub("mofo", "MOFO", "MOFO", ["56"], 109),
  createStub("mudra", "Mudra", "Mudra", ["56"], 110),
  createStub("gempad", "gempad", "Gempad", ["1", "56", "8453"], 111),
  createStub("partydao", "partyDao", "PartyDao", ["8453"], 112),
  createStub("pinklockv2", "PinkLockV2", "PinkLockV2", ["1", "56", "8453"], 113)
];
