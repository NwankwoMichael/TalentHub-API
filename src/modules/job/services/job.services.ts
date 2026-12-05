import type { UserRole } from "@prisma/client";
import { generateSlug } from "../../../shared/config/slugs/generateSlug.js";
import { logger } from "../../../shared/lib/logger.js";
import { NotFoundError } from "../../../shared/errors/notfoundError.js";
import { ValidationError } from "../../../shared/errors/validationError.js";
import { companyServices } from "../../company/services/company.services.js";

import type {
  CreateJobInput,
  UpdateJobInput,
  ListJobsQuery,
} from "../dto/job.dto.js";

import {
  createJobDB,
  findJobByIdDB,
  findJobBySlugDB,
  findJobsDB,
  findJobsByCompanyDB,
  updateJobDB,
  deleteJobDB,
  countAllApplicationsDB,
} from "../repositories/job.repositories.js";

import type { JobData } from "../types/jobs.types.js";
import {
  buildListCacheKey,
  deleteCache,
  deleteCachedByPattern,
  getCache,
  setCache,
} from "../../../shared/lib/cache.js";

const JOB_CACHE_TTL = 300;
const JOB_LIST_CACHE_TTL = 120;

const JOB_CACHE_KEYS = {
  byId: (jobId: string) => `jobs:id:${jobId}`,
  bySlug: (slug: string) => `jobs:slug:${slug}`,
  byCompany: (companyId: string) => `jobs:company:${companyId}`,
  list: (query: ListJobsQuery) => buildListCacheKey("jobs", query),
  listPattern: "jobs:list:*",
};

export class JobServices {
  async verifyJobOwnership(
    jobId: string,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<JobData> {
    const job = await findJobByIdDB(jobId);

    if (!job) {
      logger.error("No job matching provided job ID was found");
      throw new NotFoundError("Job not found");
    }

    await companyServices.verifyCompanyOwnership(
      job.companyId,
      requesterId,
      requesterRole,
    );

    return job;
  }

  async createJobService(
    requesterId: string,
    requesterRole: UserRole,
    data: CreateJobInput,
  ): Promise<JobData> {
    await companyServices.verifyCompanyOwnership(
      data.companyId,
      requesterId,
      requesterRole,
    );

    const slug = generateSlug(data.title);

    const newJob = await createJobDB({ ...data, slug });

    await Promise.all([
      deleteCachedByPattern(JOB_CACHE_KEYS.listPattern),
      deleteCache(JOB_CACHE_KEYS.byCompany(data.companyId)),
    ]);

    return newJob;
  }

  async getJobByIdService(jobId: string): Promise<JobData> {
    const cacheKey = JOB_CACHE_KEYS.byId(jobId);

    const cachedJob = await getCache<JobData>(cacheKey);
    if (cachedJob) {
      return cachedJob;
    }

    const job = await findJobByIdDB(jobId);

    if (!job) {
      logger.error("No job matching provided job ID was found");
      throw new NotFoundError("Job not found");
    }

    await setCache(cacheKey, job, JOB_CACHE_TTL);
    return job;
  }

  async getJobBySlugService(slug: string): Promise<JobData> {
    const cacheKey = JOB_CACHE_KEYS.bySlug(slug);

    const cachedJob = await getCache<JobData>(cacheKey);
    if (cachedJob) {
      return cachedJob;
    }

    const job = await findJobBySlugDB(slug);
    if (!job) {
      logger.error("No job matching provided job slug was found");
      throw new NotFoundError("Job not found");
    }

    await setCache(cacheKey, job, JOB_CACHE_TTL);

    return job;
  }

  async listJobsService(query: ListJobsQuery): Promise<JobData[]> {
    const cacheKey = JOB_CACHE_KEYS.list(query);

    const cachedJobs = await getCache<JobData[]>(cacheKey);

    if (cachedJobs) {
      return cachedJobs;
    }

    const { page, limit, ...filters } = query;
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(50, Math.max(1, limit));
    const skip = (safePage - 1) * safeLimit;

    const jobs = await findJobsDB(filters, skip, safeLimit);

    await setCache(cacheKey, jobs, JOB_LIST_CACHE_TTL);

    return jobs;
  }

  async getJobsByCompanyService(companyId: string): Promise<JobData[]> {
    const cacheKey = JOB_CACHE_KEYS.byCompany(companyId);

    const cachedJobs = await getCache<JobData[]>(cacheKey);
    if (cachedJobs) {
      return cachedJobs;
    }

    await companyServices.getCompanyByIdService(companyId);

    const jobs = await findJobsByCompanyDB(companyId);

    await setCache(cacheKey, jobs, JOB_LIST_CACHE_TTL);
    return jobs;
  }

  async updateJobService(
    jobId: string,
    requesterId: string,
    requesterRole: UserRole,
    data: UpdateJobInput,
  ): Promise<JobData> {
    const job = await this.verifyJobOwnership(
      jobId,
      requesterId,
      requesterRole,
    );

    const effectiveMin =
      data.salaryMin !== undefined ? data.salaryMin : job.salaryMin;

    const effectiveMax =
      data.salaryMax !== undefined ? data.salaryMax : job.salaryMax;

    if (
      effectiveMin !== null &&
      effectiveMax !== null &&
      effectiveMax < effectiveMin
    ) {
      throw new ValidationError(
        "Maximum salary cannot be less than minimum salary",
      );
    }

    const slug =
      data.title && data.title !== job.title
        ? generateSlug(data.title)
        : undefined;

    const updaedJob = await updateJobDB(jobId, {
      ...data,
      ...(slug !== undefined && { slug }),
    });

    await Promise.all([
      deleteCache(JOB_CACHE_KEYS.byId(jobId)),
      deleteCache(JOB_CACHE_KEYS.bySlug(job.slug)),
      deleteCache(JOB_CACHE_KEYS.byCompany(job.companyId)),
      deleteCachedByPattern(JOB_CACHE_KEYS.listPattern),
    ]);

    return updaedJob;
  }

  async deleteJobService(
    jobId: string,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<void> {
    const job = await this.verifyJobOwnership(
      jobId,
      requesterId,
      requesterRole,
    );

    const applicationsCount = await countAllApplicationsDB(jobId);

    if (applicationsCount > 0) {
      throw new ValidationError(
        "Cannot delete a job that already has applications. Mark its status as CLOSED instead.",
      );
    }

    await deleteJobDB(jobId);

    await Promise.all([
      deleteCache(JOB_CACHE_KEYS.byId(jobId)),
      deleteCache(JOB_CACHE_KEYS.bySlug(job.slug)),
      deleteCache(JOB_CACHE_KEYS.byCompany(job.companyId)),
      deleteCachedByPattern(JOB_CACHE_KEYS.listPattern),
    ]);
  }
}

export const jobServices = new JobServices();
