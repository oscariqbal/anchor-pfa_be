import { AppError } from "../../errors/app-error"
import { successResponse, errorResponse } from "../../response/response";
import { mapZodErrors } from "../../errors/validation-error";
import { Request, Response } from "express";
import { registerSchema, loginSchema } from "./auth.schema";
import * as authService from "./auth.service"
import { env } from "../../config/env"

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: env.COOKIE_SAME_SITE,
}

// Register
export async function register(req: Request, res: Response) {
  const body = registerSchema.safeParse(req.body);

  if (!body.success) {
    return res.status(400).json(
      errorResponse("Request validation failed", {field: mapZodErrors(body.error)})
    );
  }

  try {
    await authService.register(body.data);

    return res.status(201).json(
      successResponse("Register success",)
    )
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(
        errorResponse("Register account failed", error.errors)
      )
    }

    return res.status(500).json(
      errorResponse("Internal server error", {})
    )
  }
}

// Login
export async function login(req: Request, res: Response) {
  const body = loginSchema.safeParse(req.body);

  if (!body.success) {
    return res.status(400).json(
      errorResponse("Request validation failed", {field: mapZodErrors(body.error)}
      )
    )
  }

  try {
    const response = await authService.login(body.data);

    res.cookie("token", response.token, {
      ...cookieOptions,
      maxAge: 60*60*1000,
    });

    return res.status(200).json(
      successResponse("Login success")
    )
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(
        errorResponse("Login failed", error.errors)
      )
    }

    return res.status(500).json(
      errorResponse("Internal server error", {})
    )
  }
}

// Logout
export async function logout(req: Request, res: Response) {
  try {
    res.clearCookie("token", cookieOptions);

    return res.status(200).json(
      successResponse("Logout success",)
    )
  } catch (error) {
    return res.status(500).json(
      errorResponse("Internal server error", {})
    )
  }
}

// Get current user
export async function getCurrentUser(req: Request, res: Response) {
  try {
    const response = await authService.getCurrentUser(req.user.id);

    return res.status(200).json(
      successResponse("Get current user success", response)
    )
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(
        errorResponse("Get current user failed", error.errors)
      )
    }

    return res.status(500).json(
      errorResponse("Internal server error", {})
    )
  }
}