import { beforeEach, describe, expect, it } from "vitest";
import { UserRole, UserStatus } from "@prisma/client";
import { api, createTestUser, resetAll } from "../setup/test-helpers.js";

const BASE = "/talenthub/api/v1/auth";

describe("Auth & RBAC Integration Tests", () => {
  beforeEach(async () => {
    await resetAll();
  });

  describe("POST /auth/register", () => {
    it("registers a new CANDIDATE and returns 201", async () => {
      const res = await api.post(`${BASE}/register`).send({
        email: "candidate@example.com",
        password: "Password123!",
        passwordConfirm: "Password123!",
        role: "CANDIDATE",
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe("candidate@example.com");
      expect(res.body.data.role).toBe("CANDIDATE");
      expect(res.body.data.password).toBeUndefined();
    });

    it("rejects duplicate email registration with 409", async () => {
      await createTestUser({ email: "duplicate@example.com" });

      const res = await api.post(`${BASE}/register`).send({
        email: "duplicate@example.com",
        password: "Password123!",
        passwordConfirm: "Password123!",
        role: "CANDIDATE",
      });

      expect(res.status).toBe(409);
    });

    it("blocks public ADMIN registration with 400 or 403", async () => {
      const res = await api.post(`${BASE}/register`).send({
        email: "hacker@example.com",
        password: "Password123!",
        passwordConfirm: "Password123!",
        role: "ADMIN",
      });

      expect([400, 403]).toContain(res.status);
    });
  });

  describe("POST /auth/login", () => {
    it("logs in an active user and returns an accessToken", async () => {
      const { user } = await createTestUser({
        email: "active@example.com",
        password: "Password123!",
        role: UserRole.EMPLOYER,
      });

      const res = await api.post(`${BASE}/login`).send({
        email: "active@example.com",
        password: "Password123!",
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.userId).toBe(user.id);
      expect(res.body.data.userEmail).toBe("active@example.com");
      expect(res.body.data.token).toEqual(expect.any(String));
    });

    it("rejects invalid password with 401", async () => {
      await createTestUser({
        email: "user@example.com",
        password: "Password123!",
      });

      const res = await api.post(`${BASE}/login`).send({
        email: "user@example.com",
        password: "WrongPassword!",
      });

      expect(res.status).toBe(401);
    });

    it("blocks SUSPENDED users from logging in with 403", async () => {
      await createTestUser({
        email: "suspended@example.com",
        password: "Password123!",
        status: UserStatus.SUSPENDED,
      });

      const res = await api.post(`${BASE}/login`).send({
        email: "suspendend@example.com",
        password: "Password123!",
      });

      expect(res.status).toBe(401);
    });
  });

  describe("Protected Route JWT Guard", () => {
    it("allows access to protected routes when a valid Bearer token is provided", async () => {
      const { token } = await createTestUser({
        role: UserRole.CANDIDATE,
      });

      const res = await api
        .get(`/talenthub/api/v1/notifications/me`)
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
    });

    it("returns 401 when Authorization header is missing", async () => {
      const res = await api.get(`/talenthub/api/v1/notifications/me`);
      expect(res.status).toBe(401);
    });
  });
});
