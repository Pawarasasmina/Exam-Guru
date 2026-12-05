import "dotenv/config";
import { z } from "zod";
const schema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),
  MONGODB_URI: z
    .string()
    .regex(/^mongodb(\+srv)?:\/\//, "Set a valid MongoDB connection URI"),
  JWT_SECRET: z.string().min(32, "Must contain at least 32 characters"),
  JWT_EXPIRES_IN: z
    .string()
    .regex(/^\d+[smhd]$/, "Use a duration such as 1d or 12h")
    .default("1d"),
  GUEST_SESSION_SECRET: z
    .string()
    .min(32, "Must contain at least 32 characters"),
  FRONTEND_URL: z.url().default("http://localhost:5173"),
});
export function parseEnv(input) {
  const env = schema.parse(input);
  if (
    env.NODE_ENV === "production" &&
    (!env.FRONTEND_URL.startsWith("https://") ||
      /localhost|example|change.?me/i.test(
        env.JWT_SECRET + env.GUEST_SESSION_SECRET + env.FRONTEND_URL,
      ))
  )
    throw new Error("Unsafe production configuration");
  return env;
}
