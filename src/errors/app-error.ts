import type { ApiError } from "../response/response.type";

export class AppError extends Error {
  constructor(public statusCode: number, public errors: ApiError | null = null) {
    super();

    this.name = "AppError";
  }
}