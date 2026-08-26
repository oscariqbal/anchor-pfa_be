export type ApiError = {
  field?: Record<string, string[]>
  general?: string[]
};

export type ApiResponse<T> = {
  message: string
  data: T | null
  errors: ApiError | null
};