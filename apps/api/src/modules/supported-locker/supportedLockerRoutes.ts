import { Router } from "express";
import { z } from "zod";
import { getSupportedLockerOverview } from "./supportedLockerService.js";

export const supportedLockerRoutes = Router();

const overviewSchema = z.object({
  chainIds: z
    .string()
    .optional()
    .transform((v) => (v ? v.split(",").map((x) => x.trim()).filter(Boolean) : undefined)),
  pageSize: z.coerce.number().int().positive().max(200).optional(),
  includePending: z.coerce.boolean().optional()
});

supportedLockerRoutes.get("/supported-lockers/overview", async (req, res, next) => {
  try {
    const query = overviewSchema.parse(req.query);
    const chainIds = query.chainIds as ("56" | "1" | "8453")[] | undefined;
    const result = await getSupportedLockerOverview({
      chainIds,
      pageSize: query.pageSize,
      includePending: query.includePending
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
});
