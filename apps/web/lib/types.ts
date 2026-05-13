export type SnapshotRow = {
  providerId: string;
  providerName: string;
  protocol: string;
  version: string;
  locker: string;
  totalLocks: string;
  locks?: Array<{
    lockId: string;
    owner: string;
    amount: string;
    initialAmount: string;
    lockDate: string;
    unlockDate: string;
  }>;
};

export type PoolLocksResponse = {
  pool: {
    chainId: string;
    poolId: string;
  };
  snapshot: SnapshotRow[];
};

export type LockerMeta = {
  id: string;
  providerName: string;
  protocol: string;
  version: string;
  supportedChains: string[];
  priority: number;
  implemented: boolean;
  lockerByChain: Record<string, string>;
};

export type LockersResponse = {
  lockers: LockerMeta[];
};

export type SupportedLockerProviderOverview = {
  providerId: string;
  providerName: string;
  protocol: string;
  version: string;
  implemented: boolean;
  priority: number;
  locker?: string;
  supportsDiscovery: boolean;
  discovery?: {
    ok: boolean;
    totalPools?: string;
    range?: { start: string; end: string };
    pools?: string[];
    error?: string;
  };
};

export type SupportedLockerOverviewByChain = {
  chainId: string;
  rpcConfigured: boolean;
  providers: SupportedLockerProviderOverview[];
};

export type SupportedLockerOverviewResponse = {
  chains: SupportedLockerOverviewByChain[];
};
