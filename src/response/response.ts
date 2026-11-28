export type ApiError = {
  field?: Record<string, string[]>
  general?: string[]
};

type SuccessResponse<T> = {
  message: string
  data: T | null
}

type ErrorResponse = {
  message: string
  errors: ApiError
}

export function successResponse<T>( message: string, data: T | null = null ) : SuccessResponse<T> {
  return {
    message,
    data,
  }
}

export function errorResponse( message: string, errors: ApiError ) : ErrorResponse {
  return {
    message,
    errors,
  }
}