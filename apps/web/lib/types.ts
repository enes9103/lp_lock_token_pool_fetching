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
