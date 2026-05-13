import { NormalizedLock } from "./types.js";

type RawLock = {
  lockDate: bigint;
  amount: bigint;
  initialAmount: bigint;
  unlockDate: bigint;
  lockID: bigint;
  owner: `0x${string}`;
};

export const normalizeGetLocksForToken = (rows: readonly RawLock[]): NormalizedLock[] =>
  rows.map((row) => ({
    lockId: row.lockID.toString(),
    owner: row.owner,
    amount: row.amount.toString(),
    initialAmount: row.initialAmount.toString(),
    lockDate: row.lockDate.toString(),
    unlockDate: row.unlockDate.toString()
  }));
