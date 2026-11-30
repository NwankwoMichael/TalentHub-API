import type { BookmarkData, BookmarkWithJob } from "../types/bookmark.types.js";
import { JobStatus, Prisma } from "@prisma/client";

import { jobServices } from "../../job/services/job.services.js";
import { NotFoundError } from "../../../shared/errors/notfoundError.js";
import { BadRequestError } from "../../../shared/errors/badRequestError.js";
import {
  createBookmarkDB,
  deleteBookmarkDB,
  findBookmarkByUserAndJobDB,
  findUserBookmarksDB,
} from "../repositories/bookmark.repositories.js";
import { ConflictError } from "../../../shared/errors/conflictError.js";
import type { BookmarkQuery } from "../dto/bookmark.dto.js";

export class BookmarkServices {
  async addBookmarkService(
    userId: string,
    jobId: string,
  ): Promise<BookmarkData> {
    const job = await jobServices.getJobByIdService(jobId);

    if (job.status !== JobStatus.ACTIVE) {
      throw new BadRequestError("Can't bookmark CLOSED or EXPIRED jobs");
    }

    const alreadyBookmarked = await findBookmarkByUserAndJobDB(userId, jobId);

    if (alreadyBookmarked) {
      throw new ConflictError("Job is already bookmarked");
    }

    try {
      return await createBookmarkDB(userId, jobId);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictError("Job is already bookmarked");
      }
      throw error;
    }
  }

  async getMyBookmarksService(userId: string, query: BookmarkQuery) {
    const { bookmarks, total } = await findUserBookmarksDB(userId, query);

    return {
      bookmarks,
      pagination: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  async removeBookmarkService(userId: string, jobId: string): Promise<void> {
    const bookmark = await findBookmarkByUserAndJobDB(userId, jobId);

    if (!bookmark) {
      throw new NotFoundError("Bookmark not found");
    }

    await deleteBookmarkDB(userId, jobId);
  }

  async isJobBookmarkedService(
    userId: string,
    jobId: string,
  ): Promise<boolean> {
    return Boolean(await findBookmarkByUserAndJobDB(userId, jobId));
  }
}

export const bookmarkServices = new BookmarkServices();
