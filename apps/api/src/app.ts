import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { ZodError } from "zod";
import { env } from "./config/env.js";
import { healthRoutes } from "./modules/health/healthRoutes.js";
import { lockerRoutes } from "./modules/locker/lockerRoutes.js";
import { supportedLockerRoutes } from "./modules/supported-locker/supportedLockerRoutes.js";

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());
app.use(morgan("dev"));

app.use("/api", healthRoutes);
app.use("/api", lockerRoutes);
app.use("/api", supportedLockerRoutes);

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (error instanceof ZodError) {
    return res.status(400).json({ message: "Invalid request", issues: error.issues });
  }

  if (error instanceof Error) {
    return res.status(500).json({ message: error.message });
  }

  return res.status(500).json({ message: "Unexpected server error" });
});
