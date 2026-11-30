import type { Bookmark, Prisma } from "@prisma/client";

export type BookmarkData = Bookmark;

export type BookmarkWithJob = Prisma.BookmarkGetPayload<{
  include: {
    job: {
      select: {
        id: true;
        title: true;
        slug: true;
        salaryMin: true;
        salaryMax: true;
        location: true;
        workType: true;
        experienceLevel: true;
        status: true;
        company: {
          select: {
            id: true;
            name: true;
            slug: true;
            logoUrl: true;
          };
        };
      };
    };
  };
}>;
