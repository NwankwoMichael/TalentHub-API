import type { Request, Response, NextFunction } from "express";

import { authServices } from "../services/auth.services.js";

import { catchAsync } from "../../../shared/utils/catchAsync.js";

export const registerUser = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email, password, role } = req.body;

    const newUser = await authServices.registerUser({
      email,
      password,
      role,
    });

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
      },
    });
  },
);

export const loginUser = catchAsync(
  async (req: Request, res: Response, _next: NextFunction) => {
    const { email, password } = req.body;

    const existingUser = await authServices.loginUser({ email, password });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        userId: existingUser.id,
        userEmail: existingUser.email,
        token: existingUser.accessToken,
      },
    });
  },
);
