import { generateSlug } from "../../../shared/config/slugs/generateSlug.js";
import { logger } from "../../../shared/lib/logger.js";
import { ForbiddenError } from "../../../shared/errors/forbiddenError.js";
import { NotFoundError } from "../../../shared/errors/notfoundError.js";

import type {
  CreateCompanyInput,
  UpdateCompanyInput,
} from "../dto/company.dto.js";

import {
  createCompanyDB,
  findCompanyById,
  findCompanyBySlug,
  findCompanies,
  findCompaniesByOwner,
  updateCompanyDB,
  deleteCompanyDB,
  countActiveCompanyJobs,
  findCompanyByOwner,
} from "../repositories/company.repositories.js";

import type { CompanyData } from "../types/companyTypes.js";
import type { UserRole } from "@prisma/client";
import { UnauthorizedError } from "../../../shared/errors/unauthorizedError.js";
import {
  buildListCacheKey,
  deleteCache,
  deleteCachedByPattern,
  getCache,
  setCache,
} from "../../../shared/lib/cache.js";

const COMPANY_CACHE_TTL = 300;
const COMPANY_LIST_CACHE_TTL = 120;

const COMPANY_CACHE_KEYS = {
  byId: (companyId: string) => `companies:id:${companyId}`,
  bySlug: (slug: string) => `companies:slug:${slug}`,
  byOwnerId: (ownerId: string) => `companies:ownerId:${ownerId}`,
  list: (page: number, limit: number) =>
    buildListCacheKey("companies", { page, limit }),
  listPattern: "companies:list:*",
};

export class CompanyServices {
  async verifyCompanyOwnership(
    companyId: string,
    requesterId: string,
    requesterRole: string,
  ): Promise<CompanyData> {
    const company = await findCompanyById(companyId);

    if (!company) {
      logger.error("No company matching provided company ID was found");

      throw new NotFoundError("Company not found");
    }

    if (company.ownerId !== requesterId && requesterRole !== "ADMIN") {
      logger.error("Only company owner or ADMIN can commit an update");
      throw new ForbiddenError("Access forbidden");
    }

    return company;
  }

  async createCompanyService(
    ownerId: string,
    data: CreateCompanyInput,
  ): Promise<CompanyData> {
    const slug = generateSlug(data.name);

    const newCompany = await createCompanyDB({ ...data, slug, ownerId });

    await Promise.all([
      deleteCache(COMPANY_CACHE_KEYS.bySlug(newCompany.slug)),
      deleteCache(COMPANY_CACHE_KEYS.byOwnerId(newCompany.ownerId)),
      deleteCachedByPattern(COMPANY_CACHE_KEYS.listPattern),
    ]);

    return newCompany;
  }

  async getCompanyByIdService(companyId: string): Promise<CompanyData> {
    const cacheKey = COMPANY_CACHE_KEYS.byId(companyId);

    const cachedCompany = await getCache<CompanyData>(cacheKey);

    if (cachedCompany) {
      return cachedCompany;
    }

    const company = await findCompanyById(companyId);

    if (!company) {
      logger.error("No company matching provided company ID was found");

      throw new NotFoundError("Company not found");
    }

    await setCache(cacheKey, company, COMPANY_CACHE_TTL);

    return company;
  }

  async getCompanyBySlugService(slug: string): Promise<CompanyData> {
    const cacheKey = COMPANY_CACHE_KEYS.bySlug(slug);

    const cachedCompany = await getCache<CompanyData>(cacheKey);

    if (cachedCompany) {
      return cachedCompany;
    }

    const company = await findCompanyBySlug(slug);

    if (!company) {
      logger.error("No company matching provided company slug was found");

      throw new NotFoundError("Company not found");
    }

    await setCache(cacheKey, company, COMPANY_CACHE_TTL);

    return company;
  }

  async getCompaniesByOwnerService(ownerId: string): Promise<CompanyData[]> {
    const cacheKey = COMPANY_CACHE_KEYS.byOwnerId(ownerId);

    const cachedCompanies = await getCache<CompanyData[]>(cacheKey);
    if (cachedCompanies) {
      return cachedCompanies;
    }

    const companies = await findCompaniesByOwner(ownerId);

    if (!companies) {
      logger.error("No company matching provided ownerID was found");
      throw new NotFoundError(
        `No company matching ownerId:${ownerId} was found`,
      );
    }

    await setCache(cacheKey, companies, COMPANY_LIST_CACHE_TTL);
    return companies;
  }

  async getCompanyByOwnerService(ownerId: string): Promise<CompanyData | null> {
    const company = await findCompanyByOwner(ownerId);

    return company;
  }

  async listCompaniesService(page = 1, limit = 20): Promise<CompanyData[]> {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(50, Math.max(1, limit));

    const cacheKey = COMPANY_CACHE_KEYS.list(safePage, safeLimit);

    const cachedCompanies = await getCache<CompanyData[]>(cacheKey);
    if (cachedCompanies) {
      return cachedCompanies;
    }

    const skip = (safePage - 1) * safeLimit;
    const companiesList = await findCompanies(skip, safeLimit);

    await setCache(cacheKey, companiesList, COMPANY_LIST_CACHE_TTL);

    return companiesList;
  }

  async updateCompanyService(
    companyId: string,
    requesterId: string,
    requesterRole: UserRole,
    data: UpdateCompanyInput,
  ): Promise<CompanyData> {
    const company = await this.verifyCompanyOwnership(
      companyId,
      requesterId,
      requesterRole,
    );

    const slug =
      data.name && data.name !== company.name
        ? generateSlug(data.name)
        : undefined;

    const updatedCompany = await updateCompanyDB(companyId, {
      ...data,
      ...(slug !== undefined && { slug }),
    });

    await Promise.all([
      deleteCache(COMPANY_CACHE_KEYS.byId(companyId)),
      deleteCache(COMPANY_CACHE_KEYS.bySlug(company.slug)),
      deleteCache(COMPANY_CACHE_KEYS.byOwnerId(company.ownerId)),
      deleteCachedByPattern(COMPANY_CACHE_KEYS.listPattern),
    ]);

    return updatedCompany;
  }

  async deleteCompanyService(
    companyId: string,
    requesterId: string,
    requesterRole: string,
  ) {
    const company = await this.verifyCompanyOwnership(
      companyId,
      requesterId,
      requesterRole,
    );

    if (requesterRole !== "ADMIN") {
      const activeJobsCount = await countActiveCompanyJobs(companyId);

      if (activeJobsCount > 0) {
        throw new UnauthorizedError(
          "Cannot delete a company with active job listings. Close all active jobs first.",
        );
      }
    }
    await deleteCompanyDB(companyId);

    await Promise.all([
      deleteCache(COMPANY_CACHE_KEYS.byId(companyId)),
      deleteCache(COMPANY_CACHE_KEYS.bySlug(company.slug)),
      deleteCache(COMPANY_CACHE_KEYS.byOwnerId(company.ownerId)),
      deleteCachedByPattern(COMPANY_CACHE_KEYS.listPattern),
    ]);
  }
}

export const companyServices = new CompanyServices();
