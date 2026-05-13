import { Router } from "express";
import { z } from "zod";
import { discoverLockedPools, getPoolLockSnapshot, listLockers, syncPoolLocks } from "./lockerService.js";

export const lockerRoutes = Router();

const hexAddress = z.string().regex(/^0x[a-fA-F0-9]{40}$/);
const protocolEnum = z.enum([
  "GoPlusSafeTokenLocker",
  "OnlyMoons",
  "PinkLock",
  "TokenToolLock",
  "UNCX",
  "DxLock",
  "DaoLock",
  "Floki",
  "TeamFinance",
  "PinkLockV2",
  "MapleLocker",
  "DeepLock",
  "MOFO",
  "Mudra",
  "Gempad",
  "PartyDao"
]);

lockerRoutes.get("/lockers", (req, res) => {
  const chainId = z.string().optional().parse(req.query.chainId);
  res.json({ lockers: listLockers(chainId) });
});

const syncSchema = z.object({
  chainId: z.string().min(1),
  poolId: hexAddress,
  pageSize: z.coerce.number().int().positive().max(200).optional(),
  protocol: protocolEnum.optional()
});

lockerRoutes.post("/indexer/sync", async (req, res, next) => {
  try {
    const body = syncSchema.parse(req.body);
    const result = await syncPoolLocks({
      chainId: body.chainId,
      poolId: body.poolId as `0x${string}`,
      pageSize: body.pageSize,
      protocol: body.protocol
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

const discoverSchema = z.object({
  chainId: z.string().min(1),
  pageSize: z.coerce.number().int().positive().max(200).optional(),
  protocol: protocolEnum.optional()
});

lockerRoutes.get("/pools/discover", async (req, res, next) => {
  try {
    const query = discoverSchema.parse(req.query);
    const result = await discoverLockedPools(query);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

const snapshotSchema = z.object({
  chainId: z.string().min(1),
  poolId: hexAddress
});

lockerRoutes.get("/pools/locks", async (req, res, next) => {
  try {
    const query = snapshotSchema.parse(req.query);
    const snapshot = await getPoolLockSnapshot(query.chainId, query.poolId);
    res.json({
      pool: query,
      snapshot
    });
  } catch (error) {
    next(error);
  }
});
