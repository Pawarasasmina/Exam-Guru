import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import pinoHttp from "pino-http";
import { z } from "zod";
import { authService, publicAdmin } from "./services/auth.js";
import { checkOrigin, requireAdmin, requireRole } from "./middleware/auth.js";
import { asyncRoute, HttpError } from "./utils/errors.js";
import { contentRoutes } from "./routes/content.js";
import { examinationRoutes } from "./routes/examination.js";
import { resourceRoutes } from "./routes/resources.js";
import { AuditLog } from "./models/Resources.js";
export function createApp(
  env,
  {
    auth = authService(env),
    ready = () => false,
    logging = true,
    onError,
  } = {},
) {
  const app = express();
  app.disable("x-powered-by");
  if (env.TRUST_PROXY) app.set("trust proxy", env.TRUST_PROXY);
  if (logging)
    app.use(
      pinoHttp({
        redact: [
          "req.headers.cookie",
          "req.headers.authorization",
          "res.headers.set-cookie",
        ],
        serializers: {
          req: (req) => ({ method: req.method, url: req.url?.split("?")[0] }),
        },
      }),
    );
  app.use(
    helmet(),
    cors({ origin: env.FRONTEND_URL, credentials: true }),
    express.json({ limit: "2mb" }),
    cookieParser(),
  );
  app.get("/api/v1/health", (_req, res) =>
    res
      .status(ready() ? 200 : 503)
      .json({ status: ready() ? "ready" : "database-unavailable" }),
  );
  app.use(
    "/api/v1",
    rateLimit({ windowMs: 60000, limit: 120 }),
    checkOrigin(env),
  );
  const cookie = {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/v1/admin",
  };
  app.use("/api/v1/admin", (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.use("/api/v1/admin", (req, res, next) => {
    res.on("finish", () => {
      if (
        AuditLog.db.readyState === 1 &&
        req.admin &&
        !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
        res.statusCode < 400
      )
        AuditLog.create({
          admin: req.admin._id,
          method: req.method,
          path: req.originalUrl.split("?")[0],
          status: res.statusCode,
        }).catch(() => req.log?.error("Audit event could not be recorded"));
    });
    next();
  });
  app.post(
    "/api/v1/admin/auth/login",
    rateLimit({ windowMs: 900000, limit: 10 }),
    asyncRoute(async (req, res) => {
      const { email, password } = z
        .object({
          email: z.email().transform((v) => v.toLowerCase().trim()),
          password: z.string().min(1).max(128),
        })
        .strict()
        .parse(req.body);
      const result = await auth.login(email, password);
      req.admin = result.admin;
      res
        .cookie("admin_session", result.token, cookie)
        .json({ admin: publicAdmin(result.admin) });
    }),
  );
  app.get("/api/v1/admin/auth/me", requireAdmin(auth), (req, res) =>
    res.json({ admin: publicAdmin(req.admin) }),
  );
  app.post(
    "/api/v1/admin/auth/logout",
    requireAdmin(auth),
    asyncRoute(async (req, res) => {
      await auth.logout(req.admin);
      res.clearCookie("admin_session", cookie).status(204).end();
    }),
  );
  app.get(
    "/api/v1/admin/permissions",
    requireAdmin(auth),
    requireRole("super_admin"),
    (_req, res) =>
      res.json({
        roles: ["super_admin", "content_manager", "question_editor"],
      }),
  );
  app.use("/api/v1", examinationRoutes(env, auth));
  app.use("/api/v1", resourceRoutes(auth));
  app.use("/api/v1", contentRoutes(auth));
  app.use((_req, _res, next) => next(new HttpError(404, "Endpoint not found")));
  app.use((err, req, res, _next) => {
    onError?.(err);
    if (err.type === "entity.parse.failed")
      return res.status(400).json({ error: "Malformed JSON body" });
    if (err.code === 11000)
      return res
        .status(409)
        .json({
          error: err.keyPattern?.email
            ? "This administrator email is already in use"
            : "This slug is already in use",
        });
    if (err.name === "VersionError")
      return res
        .status(409)
        .json({ error: "Content changed. Reload before saving again." });
    if (err instanceof z.ZodError)
      return res.status(400).json({
        error: "Invalid input",
        issues: err.issues.map(({ path, message }) => ({ path, message })),
      });
    const status = err.status || 500;
    if (status >= 500)
      req.log?.error(
        { err: { name: err.name, message: "Internal request failure" } },
        "Request failed",
      );
    res.status(status).json({
      error: status >= 500 ? "An unexpected error occurred" : err.message,
    });
  });
  return app;
}
