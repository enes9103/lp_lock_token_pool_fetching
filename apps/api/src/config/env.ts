import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const apiRoot = path.resolve(__dirname, "../../");
const repoRoot = path.resolve(apiRoot, "../..");

// Load both workspace-local and repo-root env files to avoid cwd-dependent behavior.
dotenv.config({ path: path.join(repoRoot, ".env") });
dotenv.config({ path: path.join(apiRoot, ".env"), override: true });

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(8080),
  DATABASE_URL: z.string().optional(),
  ENABLE_PERSISTENCE: z.string().optional().transform((v) => v === "true"),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
  DEFAULT_FROM_BLOCK: z.coerce.number().int().nonnegative().default(0),
  CHAIN_RPC_56: z.preprocess((v) => (v === "" ? undefined : v), z.string().url().optional()),
  CHAIN_RPC_1: z.preprocess((v) => (v === "" ? undefined : v), z.string().url().optional()),
  CHAIN_RPC_8453: z.preprocess((v) => (v === "" ? undefined : v), z.string().url().optional())
});

export const env = schema.parse(process.env);
