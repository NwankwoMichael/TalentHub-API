import { prisma } from "../../../shared/config/prisma.js";
import type { Prisma } from "@prisma/client";
import type { BookmarkQuery } from "../dto/bookmark.dto.js";
import type { BookmarkData, BookmarkWithJob } from "../types/bookmark.types.js";

export async function createBookmarkDB(
  userId: string,
  jobId: string,
): Promise<BookmarkData> {
  return await prisma.bookmark.create({
    data: { userId, jobId },
  });
}

export async function findBookmarkByUserAndJobDB(
  userId: string,
  jobId: string,
): Promise<BookmarkData | null> {
  return await prisma.bookmark.findUnique({
    where: { userId_jobId: { userId, jobId } },
  });
}

export async function findUserBookmarksDB(
  userId: string,
  query: BookmarkQuery,
): Promise<{ bookmarks: BookmarkWithJob[]; total: number }> {
  const { status, location, workType, page, limit } = query;
  const skip = (page - 1) * limit;

  const jobFilter: Prisma.JobWhereInput = {
    ...(status && { status }),
    ...(location && { location }),
    ...(workType && { workType }),
  };

  const where: Prisma.BookmarkWhereInput = {
    userId,
    ...(Object.keys(jobFilter).length > 0 && { job: jobFilter }),
  };

  const [bookmarks, total] = await prisma.$transaction([
    prisma.bookmark.findMany({
      where,
      skip,
      take: limit,
      include: {
        job: {
          select: {
            id: true,
            title: true,
            slug: true,
            salaryMin: true,
            salaryMax: true,
            location: true,
            workType: true,
            experienceLevel: true,
            status: true,
            company: {
              select: {
                id: true,
                name: true,
                slug: true,
                logoUrl: true,
              },
            },
          },
        },
      },
    }),
    prisma.bookmark.count({ where }),
  ]);

  return { bookmarks, total };
}

export async function deleteBookmarkDB(
  userId: string,
  jobId: string,
): Promise<void> {
  await prisma.bookmark.delete({
    where: {
      userId_jobId: {
        userId,
        jobId,
      },
    },
  });
}
