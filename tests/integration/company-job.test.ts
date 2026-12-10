import { beforeEach, describe, expect, it } from "vitest";
import { JobExperienceLevel, UserRole, UserStatus } from "@prisma/client";
import { prisma } from "../../src/shared/config/prisma.js";
import { api, createTestUser, resetAll } from "../setup/test-helpers.js";

const API = "/talenthub/api/v1";

const validCompanyPayload = {
  name: "Paystack Nigeria",
  description:
    "Modern online and offline payments infrastructure built for Africa.",
  industry: "Fintech",
  website: "https://paystack.com",
  headquarters: "Lagos, Nigeria",
  size: "SIZE_201_500",
  foundedYear: 2015,
};

describe("Company & Job Integration Tests", () => {
  beforeEach(async () => {
    await resetAll();
  });

  it("allows an EMOLOYER to create a company and look it up by slug", async () => {
    const { token } = await createTestUser({ role: UserRole.EMPLOYER });

    const createRes = await api
      .post(`${API}/companies`)
      .set("Authorization", `Bearer ${token}`)
      .send(validCompanyPayload);

    expect(createRes.status).toBe(201);
    const { slug, id } = createRes.body.data.company;
    expect(slug).toContain("paystack-nigeria");

    const slugRes = await api.get(`${API}/companies/slug/${slug}`);
    expect(slugRes.status).toBe(200);
    expect(slugRes.body.data.company.id).toBe(id);
  });

  it("blocks a CANDIDATE from creating a company with 403", async () => {
    const { token } = await createTestUser({ role: UserRole.CANDIDATE });

    const res = await api
      .post(`${API}/companies`)
      .set("Authorization", `Bearer ${token}`)
      .send(validCompanyPayload);

    expect(res.status).toBe(403);
  });

  it("prevents another EMPLOYER from updating a company they do not own", async () => {
    const owner = await createTestUser({ role: UserRole.EMPLOYER });
    const otherEmployer = await createTestUser({ role: UserRole.EMPLOYER });

    const createRes = await api
      .post(`${API}/companies`)
      .set("Authorization", `Bearer ${owner.token}`)
      .send(validCompanyPayload);

    const companyId = createRes.body.data.company.id;

    const patchRes = await api
      .patch(`${API}/companies/${companyId}`)
      .set("Authorization", `Bearer ${otherEmployer.token}`)
      .send({ headquarters: "Abuja, Nigeria" });

    expect(patchRes.status).toBe(403);
  });

  it("blocks deleting a company that still has active jobs", async () => {
    const { token } = await createTestUser({ role: UserRole.EMPLOYER });

    const companyRes = await api
      .post(`${API}/companies`)
      .set("Authorization", `Bearer ${token}`)
      .send(validCompanyPayload);

    const companyId = companyRes.body.data.company.id;

    await api.post(`${API}/jobs`).set("Authorization", `Bearer ${token}`).send({
      companyId,
      title: "Senior Node.js Engineer",
      description:
        "Design and scale distributed TypeScript and PostgreSQL services for millions of users.",
      salaryMin: 120000,
      salaryMax: 160000,
      location: "REMOTE",
      workType: "FULLTIME",
      experienceLevel: "SENIOR",
    });

    const deleteRes = await api
      .delete(`${API}/companies/${companyId}`)
      .set("Authorization", `Bearer ${token}`);

    expect([400, 401]).toContain(deleteRes.status);
  });

  it("filters jobs by location, workType, and search term with pagination", async () => {
    const { token } = await createTestUser({ role: UserRole.EMPLOYER });

    const companyRes = await api
      .post(`${API}/companies`)
      .set("Authorization", `Bearer ${token}`)
      .send(validCompanyPayload);

    const companyId = companyRes.body.data.company.id;

    await api.post(`${API}/jobs`).set("Authorization", `Bearer ${token}`).send({
      companyId,
      title: "Backend TypeScript Developer",
      description:
        "Build high-throughput REST APIs using Node.js, Express, Prisma, and Redis.",
      location: "REMOTE",
      workType: "FULLTIME",
      experienceLevel: "MID",
    });

    await api.post(`${API}/jobs`).set("Authorization", `Bearer ${token}`).send({
      companyId,
      title: "Frontend React Designer",
      description:
        "Craft accessible, responsive web interfaces for our merchant dashboard.",
      location: "ONSITE",
      workType: "CONTRACT",
      experienceLevel: "ENTRY",
    });

    const filterRes = await api.get(
      `${API}/jobs?location=REMOTE&workType=FULLTIME&search=TypeScript`,
    );

    expect(filterRes.status).toBe(200);
    expect(filterRes.body.data.jobs).toHaveLength(1);
    expect(filterRes.body.data.jobs[0].title).toBe(
      "Backend TypeScript Developer",
    );
  });

  it("blocks deleting a job that already has applications", async () => {
    const employer = await createTestUser({ role: UserRole.EMPLOYER });
    const candidate = await createTestUser({ role: UserRole.CANDIDATE });

    const companyRes = await api
      .post(`${API}/companies`)
      .set("Authorization", `Bearer ${employer.token}`)
      .send(validCompanyPayload);

    const jobRes = await api
      .post(`${API}/jobs`)
      .set("Authorization", `Bearer ${employer.token}`)
      .send({
        companyId: companyRes.body.data.company.id,
        title: "Platform Engineer",
        description:
          "Maintain cloud infrastructure, CI/CD pipelines, and observability tooling.",
        location: "HYBRID",
        workType: "FULLTIME",
        experienceLevel: "SENIOR",
      });

    const jobId = jobRes.body.data.job.id;

    await prisma.application.create({
      data: {
        userId: candidate.user.id,
        jobId,
        coverLetter: "Excited to contribute to your platform engineering team!",
      },
    });

    const deleteRes = await api
      .delete(`${API}/jobs/${jobId}`)
      .set("Authorization", `Bearer ${employer.token}`);

    expect([400, 409]).toContain(deleteRes.status);
  });
});
