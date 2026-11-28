import type { ApiError } from "../response/response";

export class AppError extends Error {
  constructor(
    public statusCode: number, 
    public errors: ApiError = {}
  ) {
    super();

    this.name = "AppError";
  }
}