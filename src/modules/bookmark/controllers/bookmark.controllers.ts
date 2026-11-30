import type { Request, Response, NextFunction } from "express";
import { bookmarkServices } from "../services/bookmark.services.js";
import {
  type BookmarkJobParam,
  type BookmarkQuery,
} from "../dto/bookmark.dto.js";
import { catchAsync } from "../../../shared/utils/catchAsync.js";

export const addBookmark = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { jobId } = req.params as BookmarkJobParam;
    const { id: userId } = req.currentUser!;

    const bookmark = await bookmarkServices.addBookmarkService(userId, jobId);

    res.status(201).json({
      status: "success",
      data: { bookmark },
    });
  },
);

export const getMyBookMarks = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id: userId } = req.currentUser!;
    const filters = res.locals.query as BookmarkQuery;

    const result = await bookmarkServices.getMyBookmarksService(
      userId,
      filters,
    );

    res.status(200).json({
      status: "success",
      filters,
      data: result,
    });
  },
);

export const removeBookmark = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { jobId } = req.params as BookmarkJobParam;
    const { id: userId } = req.currentUser!;

    await bookmarkServices.removeBookmarkService(userId, jobId);

    res.status(200).json({
      status: "success",
      message: "Bookmark removed successfully",
    });
  },
);
