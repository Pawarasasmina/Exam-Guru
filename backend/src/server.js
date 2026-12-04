import mongoose from "mongoose";
import pino from "pino";
import { parseEnv } from "./config/env.js";
import { connectDatabase } from "./config/db.js";
import { createApp } from "./app.js";
const logger = pino();
try {
  const env = parseEnv(process.env);
  await connectDatabase(env.MONGODB_URI);
  const server = createApp(env, {
    ready: () => mongoose.connection.readyState === 1,
  }).listen(env.PORT, () =>
    logger.info({ port: env.PORT }, "Exam Guru API started"),
  );
  const shutdown = () =>
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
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
