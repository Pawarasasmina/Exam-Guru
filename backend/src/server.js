import mongoose from "mongoose";
import pino from "pino";
import { parseEnv } from "./config/env.js";
import { connectDatabase } from "./config/db.js";
import { createApp } from "./app.js";
import { Attempt, AttemptGate, GuestSession } from "./models/Attempt.js";
import { expireAttempts } from "./services/attempts.js";
import { PaperVersion } from "./models/PaperVersion.js";
import { Admin } from "./models/Admin.js";
import { Paper } from "./models/Paper.js";
import { Examination } from "./models/Examination.js";
import { PaperCategory } from "./models/PaperCategory.js";
import {
  BankQuestion,
  MediaAsset,
  AuditLog,
  PlatformSetting,
} from "./models/Resources.js";
const logger = pino();
try {
  const env = parseEnv(process.env);
  await connectDatabase(env.MONGODB_URI);
  await Promise.all(
    [
      Attempt,
      AttemptGate,
      GuestSession,
      PaperVersion,
      Admin,
      Paper,
      Examination,
      PaperCategory,
      BankQuestion,
      MediaAsset,
      AuditLog,
      PlatformSetting,
    ].map((model) => model.init()),
  );
  let expiring = false;
  const expirationJob = setInterval(async () => {
    if (expiring) return;
    expiring = true;
    try {
      await expireAttempts();
    } catch {
      logger.error("Attempt expiration sweep failed");
    } finally {
      expiring = false;
    }
  }, 10000);
  expirationJob.unref();
  const server = createApp(env, {
    ready: () => mongoose.connection.readyState === 1,
  }).listen(env.PORT, () =>
    logger.info({ port: env.PORT }, "Exam Guru API started"),
  );
  const shutdown = () => {
    clearInterval(expirationJob);
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
} catch (error) {
  logger.error(
    {
      name: error.name,
      issues: error.issues?.map((i) => ({
        field: i.path.join("."),
        message: i.message,
      })),
    },
    "Startup failed. Check environment configuration and database connectivity.",
  );
  process.exit(1);
}
