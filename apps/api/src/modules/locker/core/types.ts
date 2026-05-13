export type ChainId = "56" | "1" | "8453";

export type LockerProtocol =
  | "GoPlusSafeTokenLocker"
  | "OnlyMoons"
  | "PinkLock"
  | "TokenToolLock"
  | "UNCX"
  | "DxLock"
  | "DaoLock"
  | "Floki"
  | "TeamFinance"
  | "PinkLockV2"
  | "MapleLocker"
  | "DeepLock"
  | "MOFO"
  | "Mudra"
  | "Gempad"
  | "PartyDao";

export type SyncInput = {
  chainId: string;
  poolId: `0x${string}`;
  pageSize?: number;
  protocol?: LockerProtocol;
};

export type NormalizedLock = {
  lockId: string;
  owner: string;
  amount: string;
  initialAmount: string;
  lockDate: string;
  unlockDate: string;
};

export type ProviderLockRead = {
  providerId: string;
  providerName: string;
  chainId: string;
  locker: `0x${string}`;
  protocol: LockerProtocol;
  version: string;
  implemented: boolean;
  ok: boolean;
  totalLocks?: string;
  range?: { start: string; end: string };
  locks?: NormalizedLock[];
  error?: string;
};

export type SyncResult = {
  chainId: string;
  poolId: string;
  providers: ProviderLockRead[];
};

export type LockerAdapterMeta = {
  id: string;
  providerName: string;
  protocol: LockerProtocol;
  version: string;
  supportedChains: ChainId[];
  lockerByChain: Partial<Record<ChainId, `0x${string}`>>;
  priority: number;
  implemented: boolean;
};

export type AdapterReadInput = {
  client: {
    readContract: (args: any) => Promise<unknown>;
  };
  chainId: ChainId;
  poolId: `0x${string}`;
  pageSize: number;
};

export type AdapterReadOutput = {
  totalLocks: bigint;
  locks: NormalizedLock[];
  range: { start: bigint; end: bigint };
};

export interface LockerAdapter {
  meta: LockerAdapterMeta;
  supports(chainId: string): chainId is ChainId;
  getLockerAddress(chainId: ChainId): `0x${string}`;
  readLocks(input: AdapterReadInput): Promise<AdapterReadOutput>;
}
