import { PrismaClient } from "@prisma/client";
import { env } from "../config/env.js";

export const prisma = env.ENABLE_PERSISTENCE && env.DATABASE_URL ? new PrismaClient() : null;
