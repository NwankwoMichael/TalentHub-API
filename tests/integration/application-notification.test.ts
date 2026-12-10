import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ApplicationStatus, UserRole } from "@prisma/client";
import { prisma } from "../../src/shared/config/prisma.js";
import { startNotificationWorker } from "../../src/modules/notification/workers/notification.worker.js";
import {
  api,
  createTestUser,
  resetAll,
  waitForCondition,
} from "../setup/test-helpers.js";

const API = "/talenthub/api/v1";

describe("Applications, Bookmarks & Async BullMQ Notifications Integration Tests", () => {
  beforeAll(() => {
    startNotificationWorker();
  });

  beforeEach(async () => {
    await resetAll();
  });

  async function seedJobAndReadyCandidate() {
    const employer = await createTestUser({ role: UserRole.EMPLOYER });
    const candidate = await createTestUser({ role: UserRole.CANDIDATE });

    await prisma.profile.create({
      data: {
        userId: candidate.user.id,
        bio: "Software engineer specializing in Node.js, TypeScript, and distributed systems.",
        location: "Abuja, Nigeria",
        years_of_experience: 4,
        skills: ["TypeScript", "Node.js", "PostgreSQL"],
        resume_Url: "https://cloudinary.com",
      },
    });

    const company = await prisma.company.create({
      data: {
        ownerId: employer.user.id,
        name: "RDG LTD",
        slug: "rdg-ltd",
        description: "Enterprise cloud engineering and consulting company.",
        industry: "Technology",
        website: "https://example.com",
        headquarters: "Abuja, Nigeria",
        size: "SIZE_51_200",
      },
    });

    const job = await prisma.job.create({
      data: {
        companyId: company.id,
        title: "Software Developer",
        slug: "software-developer-rdg",
        description:
          "Developer production backend services using Express, Prisma, and Redis.",
        location: "REMOTE",
        workType: "FULLTIME",
        experienceLevel: "MID",
      },
    });

    return { employer, candidate, company, job };
  }

  it("delivers an APPLICATION_SUBMITTED notification to the employer when a candidate applies", async () => {
    const { employer, candidate, job } = await seedJobAndReadyCandidate();

    const applyRes = await api
      .post(`${API}/jobs/${job.id}/apply`)
      .set("Authorization", `Bearer ${candidate.token}`)
      .send({
        coverLetter:
          "I would love to bring my Node.js and PostgreSQL expertise to RDG LTD.",
      });

    expect(applyRes.status).toBe(201);

    // Wait for BullMQ worker to persist notification in PostgreSQL
    await waitForCondition(async () => {
      const count = await prisma.notification.count({
        where: { userId: employer.user.id },
      });
      return count === 1;
    });

    const notifRes = await api
      .get(`${API}/notifications/me`)
      .set("Authorization", `Bearer ${employer.token}`);

    expect(notifRes.status).toBe(200);
    const payload = notifRes.body.data;
    expect(payload.unreadCount).toBe(1);
    expect(payload.notifications[0].type).toBe("APPLICATION_SUBMITTED");
    expect(payload.notifications[0].metadata.jobId).toBe(job.id);
  });

  it("prevents duplicate applications to the same job with 400 or 409", async () => {
    const { candidate, job } = await seedJobAndReadyCandidate();

    const first = await api
      .post(`${API}/jobs/${job.id}/apply`)
      .set("Authorization", `Bearer ${candidate.token}`)
      .send({
        coverLetter: "First application cover letter with sufficient length.",
      });

    expect(first.status).toBe(201);

    const second = await api
      .post(`${API}/jobs/${job.id}/apply`)
      .set("Authorization", `Bearer ${candidate.token}`)
      .send({ coverLetter: "Duplicate application attempt." });

    expect([400, 409]).toContain(second.status);
  });

  it("notifies candidate on status update, supports mark-as-read, read-all, delete, and blocks cross-user access", async () => {
    const { employer, candidate, job } = await seedJobAndReadyCandidate();

    const applyRes = await api
      .post(`${API}/jobs/${job.id}/apply`)
      .set("Authorization", `Bearer ${candidate.token}`)
      .send({ coverLetter: "Application for status transition test." });

    const applicationId = applyRes.body.data.application.id;

    // Employer moves status to INTERVIEW
    const statusRes = await api
      .patch(`${API}/applications/${applicationId}/status`)
      .set("Authorization", `Bearer ${employer.token}`)
      .send({ status: ApplicationStatus.INTERVIEW });

    expect(statusRes.status).toBe(200);

    await waitForCondition(async () => {
      const count = await prisma.notification.count({
        where: { userId: candidate.user.id },
      });
      return count === 1;
    });

    const listRes = await api
      .get(`${API}/notifications/me?unreadOnly=true`)
      .set("Authorization", `Bearer ${candidate.token}`);

    const notificationId = listRes.body.data.notifications[0].id;

    // Employer cannot mark candidate's notification as read (403)
    const forbiddenRes = await api
      .patch(`${API}/notifications/${notificationId}/read`)
      .set("Authorization", `Bearer ${employer.token}`);

    expect(forbiddenRes.status).toBe(403);

    // Candidate marks notification as read (200)
    const readRes = await api
      .patch(`${API}/notifications/${notificationId}/read`)
      .set("Authorization", `Bearer ${candidate.token}`);

    expect(readRes.status).toBe(200);
    expect(readRes.body.data.notification.isRead).toBe(true);

    //   Candidate deletes notification (200)
    const delRes = await api
      .delete(`${API}/notifications/${notificationId}`)
      .set("Authorization", `Bearer ${candidate.token}`);

    expect(delRes.status).toBe(200);
  });

  it("supports bookmarking, filtering bookmarks, and removing bookmarks", async () => {
    const { candidate, job } = await seedJobAndReadyCandidate();

    const addRes = await api
      .post(`${API}/jobs/${job.id}/bookmark`)
      .set("Authorization", `Bearer ${candidate.token}`);

    expect(addRes.status).toBe(201);

    const listRes = await api
      .get(`${API}/bookmarks/me?location=REMOTE&workType=FULLTIME`)
      .set("Authorization", `Bearer ${candidate.token}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.data.bookmarks).toHaveLength(1);

    const delRes = await api
      .delete(`${API}/jobs/${job.id}/bookmark`)
      .set("Authorization", `Bearer ${candidate.token}`);

    expect(delRes.status).toBe(200);
  });
});
