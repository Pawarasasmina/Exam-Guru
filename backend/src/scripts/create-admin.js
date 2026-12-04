import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { z } from "zod";
import { parseEnv } from "../config/env.js";
import { connectDatabase } from "../config/db.js";
import { Admin } from "../models/Admin.js";
try {
  const env = parseEnv(process.env);
  const credentials = z
    .object({
      INITIAL_ADMIN_EMAIL: z.email(),
      INITIAL_ADMIN_PASSWORD: z.string().min(14).max(128),
    })
    .parse(process.env);
  const email = credentials.INITIAL_ADMIN_EMAIL.toLowerCase();
  const password = credentials.INITIAL_ADMIN_PASSWORD;
  await connectDatabase(env.MONGODB_URI);
  await Admin.init();
  if (await Admin.exists({ email }))
    throw new Error("Administrator already exists; no changes made");
  await Admin.create({
    email,
    passwordHash: await bcrypt.hash(password, 12),
    name: "Administrator",
    role: "super_admin",
  });
  console.log(
    "Super administrator created. Remove INITIAL_ADMIN_PASSWORD from your environment.",
  );
} catch (error) {
  console.error(
    error instanceof z.ZodError
      ? "Invalid environment or administrator credentials"
      : "Administrator creation failed; verify configuration or existing account",
  );
  if (error instanceof z.ZodError) {
    for (const issue of error.issues) {
      console.error(`${issue.path.join(".")}: ${issue.message}`);
    }
  }
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
