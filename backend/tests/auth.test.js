import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import bcrypt from "bcrypt";
import { createApp } from "../src/app.js";
import { authService } from "../src/services/auth.js";
import { parseEnv } from "../src/config/env.js";
const env = {
  NODE_ENV: "test",
  FRONTEND_URL: "http://localhost:5173",
  JWT_SECRET: "a".repeat(40),
  JWT_EXPIRES_IN: "1d",
};
const admin = {
  _id: "507f1f77bcf86cd799439011",
  name: "Test Admin",
  email: "admin@test.example",
  role: "super_admin",
  active: true,
  sessionVersion: 0,
  passwordHash: await bcrypt.hash("a-secure-test-password", 4),
};
function setup(overrides = {}) {
  const record = { ...admin, ...overrides };
  const repo = {
    findOne: vi.fn(() => ({ select: vi.fn().mockResolvedValue(record) })),
    findById: vi.fn(async () => record),
    updateOne: vi.fn(async () => {
      record.sessionVersion++;
    }),
  };
  const auth = authService(env, repo);
  const app = createApp(env, { auth, logging: false, ready: () => true });
  return { app, auth, record, repo };
}
const post = (app, path) =>
  request(app)
    .post("/api/v1/admin/auth/" + path)
    .set("Origin", env.FRONTEND_URL)
    .set("X-Exam-Guru", "1");
describe("administrator security", () => {
  it("signs in with an HttpOnly cookie and excludes credentials from responses", async () => {
    const { app } = setup();
    const response = await post(app, "login").send({
      email: admin.email,
      password: "a-secure-test-password",
    });
    expect(response.status).toBe(200);
    expect(response.headers["set-cookie"][0]).toContain("HttpOnly");
    expect(response.headers["set-cookie"][0]).toContain("SameSite=Lax");
    expect(response.body.admin.passwordHash).toBeUndefined();
    expect(response.headers["cache-control"]).toBe("no-store");
  });
  it("rejects incorrect credentials", async () => {
    const { app } = setup();
    expect(
      (await post(app, "login").send({ email: admin.email, password: "wrong" }))
        .status,
    ).toBe(401);
  });
  it("rejects deactivated administrators", async () => {
    const { app } = setup({ active: false });
    expect(
      (
        await post(app, "login").send({
          email: admin.email,
          password: "a-secure-test-password",
        })
      ).status,
    ).toBe(401);
  });
  it("protects private routes from missing and malformed tokens", async () => {
    const { app } = setup();
    expect((await request(app).get("/api/v1/admin/auth/me")).status).toBe(401);
    expect(
      (
        await request(app)
          .get("/api/v1/admin/auth/me")
          .set("Cookie", "admin_session=invalid")
      ).status,
    ).toBe(401);
  });
  it("enforces the super administrator role", async () => {
    const { app, auth } = setup({ role: "question_editor" });
    const { token } = await auth.login(admin.email, "a-secure-test-password");
    expect(
      (
        await request(app)
          .get("/api/v1/admin/permissions")
          .set("Cookie", `admin_session=${token}`)
      ).status,
    ).toBe(403);
  });
  it("revokes the session on logout", async () => {
    const { app, auth } = setup();
    const { token } = await auth.login(admin.email, "a-secure-test-password");
    const cookie = `admin_session=${token}`;
    expect((await post(app, "logout").set("Cookie", cookie)).status).toBe(204);
    expect(
      (await request(app).get("/api/v1/admin/auth/me").set("Cookie", cookie))
        .status,
    ).toBe(401);
  });
  it("rejects a session after deactivation", async () => {
    const { app, auth, record } = setup();
    const { token } = await auth.login(admin.email, "a-secure-test-password");
    record.active = false;
    expect(
      (
        await request(app)
          .get("/api/v1/admin/auth/me")
          .set("Cookie", `admin_session=${token}`)
      ).status,
    ).toBe(401);
  });
  it("requires the configured origin and custom header on writes", async () => {
    const { app } = setup();
    expect(
      (await request(app).post("/api/v1/admin/auth/login").send({})).status,
    ).toBe(403);
    expect(
      (
        await request(app)
          .post("/api/v1/admin/auth/login")
          .set("Origin", "https://evil.example")
          .set("X-Exam-Guru", "1")
          .send({})
      ).status,
    ).toBe(403);
  });
  it("rejects invalid input without calling the repository", async () => {
    const { app, repo } = setup();
    expect(
      (await post(app, "login").send({ email: { $ne: null }, password: "x" }))
        .status,
    ).toBe(400);
    expect(repo.findOne).not.toHaveBeenCalled();
  });
  it("returns readiness based on database connectivity", async () => {
    const app = createApp(env, { logging: false });
    expect((await request(app).get("/api/v1/health")).status).toBe(503);
  });
});
describe("environment validation", () => {
  const valid = {
    ...env,
    GUEST_SESSION_SECRET: "b".repeat(40),
    MONGODB_URI: "mongodb://localhost/exam-guru",
  };
  it("requires database and strong secrets", () => {
    expect(() => parseEnv({})).toThrow();
    expect(parseEnv(valid).PORT).toBe(5000);
    expect(() => parseEnv({ ...valid, JWT_SECRET: "short" })).toThrow();
  });
  it("rejects insecure production origins", () => {
    expect(() => parseEnv({ ...valid, NODE_ENV: "production" })).toThrow();
  });
});
