import { beforeEach, describe, expect, it, vi } from "vitest";
import { UserRole } from "@prisma/client";
import { cloudinary } from "../../src/shared/config/cloudinary.config.js";
import { prisma } from "../../src/shared/config/prisma.js";
import { api, createTestUser, resetAll } from "../setup/test-helpers.js";
import { createRequire } from "node:module";

const API = "/talenthub/api/v1";

describe("Profile & Resume Integration Tests", () => {
  beforeEach(async () => {
    await resetAll();
    vi.restoreAllMocks();
  });

  it("supports progressive onboarding and evaluates isComplete accurately even when years_of_experience is 0", async () => {
    const { token } = await createTestUser({ role: UserRole.CANDIDATE });

    // 1. Partial profile (missing bio, location, years_of_experience, resume_Url)
    const createRes = await api
      .post(`${API}/profile/me`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        skills: ["TypeScript", "Node.js"],
      });

    expect(createRes.status).toBe(201);

    const getRes1 = await api
      .get(`${API}/profile/me`)
      .set("Authorization", `Bearer ${token}`);
    expect(getRes1.body.data.profile.isComplete).toBe(false);

    //   2. Fill remaining text fields with years_of_experience = 0
    const patchRes = await api
      .patch(`${API}/profile/me`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        bio: "Entry-level backend developer building REST APIs with Express and PostgreSQL.",
        location: "Karu, Nigeria",
        years_of_experience: 0,
      });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.profile.years_of_experience).toBe(0);
    //   still false until resume_url is uploaded
    const getRes2 = await api
      .get(`${API}/profile/me`)
      .set("Authorization", `Bearer ${token}`);
    expect(getRes2.body.data.profile.isComplete).toBe(false);
  });

  it("uploads a PDF resume via multer + mocked Cloudinary and marks profile complete", async () => {
    const { user, token } = await createTestUser({ role: UserRole.CANDIDATE });

    await api
      .post(`${API}/profile/me`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        bio: "Backend engineer experienced with Node.js, Redis, BullMQ, and Prisma.",
        location: "Abuja, Nigeria",
        years_of_experience: 0,
        skills: ["Node.js", "PostgreSQL"],
      });

    //   Mock Cloudinary upload_stream so no external nectwork call occurs
    vi.spyOn(cloudinary.uploader, "upload_stream").mockImplementation(((
      _options: unknown,
      callback?: (err: unknown, result?: unknown) => void,
    ) => {
      if (callback) {
        callback(null, {
          secure_url: `https://cloudinary.com/resume_${user.id}.pdf`,
          public_id: `talenthub/resumes/resume_${user.id}`,
        });
      }
      return { end: vi.fn() } as unknown as ReturnType<
        typeof cloudinary.uploader.upload_stream
      >;
    }) as typeof cloudinary.uploader.upload_stream);

    const fakePDBuffer = Buffer.from("%PDF-1.4 mock resume content");

    const uploadRes = await api
      .patch(`${API}/profile/me/resume`)
      .set("Authorization", `Bearer ${token}`)
      .attach("resume", fakePDBuffer, {
        filename: "resume.pdf",
        contentType: "application/pdf",
      });

    expect(uploadRes.status).toBe(200);
    expect(uploadRes.body.data.resume_Url).toContain(`resume_${user.id}.pdf`);

    const meRes = await api
      .get(`${API}/profile/me`)
      .set("Authorization", `Bearer ${token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.data.profile.isComplete).toBe(true);
  });

  it("rejects non-document file MIME types (e.g., image/png) with 400", async () => {
    const { token } = await createTestUser({ role: UserRole.CANDIDATE });

    const res = await api
      .patch(`${API}/profile/me/resume`)
      .set("Authorization", `Bearer ${token}`)
      .attach("resume", Buffer.from("fake-png-bytes"), {
        filename: "avatar.png",
        contentType: "image/png",
      });

    expect(res.status).toBe(400);
  });

  it("blocks deleting resume when candidate has an active PENDING application", async () => {
    const employer = await createTestUser({ role: UserRole.EMPLOYER });
    const candidate = await createTestUser({ role: UserRole.CANDIDATE });

    await prisma.profile.create({
      data: {
        userId: candidate.user.id,
        bio: "Experienced full-stack developer looking for backend roles.",
        location: "Lagos, Nigeria",
        years_of_experience: 3,
        skills: ["TypeScript"],
        resume_Url: "https://cloudinary.com",
      },
    });

    const company = await prisma.company.create({
      data: {
        ownerId: employer.user.id,
        name: "Test Corp",
        slug: "test-corp",
        description:
          "A software company building developer tools across Africa",
        industry: "Software",
        website: "https://example.com",
        headquarters: "Lagos",
        size: "SIZE_11_50",
      },
    });

    const job = await prisma.job.create({
      data: {
        companyId: company.id,
        title: "API Developer",
        slug: "api-developer-123",
        description:
          "Build and maintain RESTFUL microservices with TypeScript.",
        location: "REMOTE",
        workType: "FULLTIME",
        experienceLevel: "MID",
      },
    });

    await prisma.application.create({
      data: {
        userId: candidate.user.id,
        jobId: job.id,
        status: "PENDING",
      },
    });

    const deleteRes = await api
      .delete(`${API}/profile/me/resume`)
      .set("Authorization", `Bearer ${candidate.token}`);

    expect([400, 409]).toContain(deleteRes.status);
  });
});
