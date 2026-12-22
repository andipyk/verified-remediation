import type { z } from "zod"

export class ApiError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`Request failed with status ${status}`)
    this.name = "ApiError"
    this.status = status
  }
}

/** Fetch JSON and validate it. Data that breaks the contract is an error. */
export async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(new URL(path, window.location.origin), init)
  if (!response.ok) throw new ApiError(response.status)
  return schema.parse(await response.json())
}

/** Retry lost connections and server errors, never a 4xx or a bad payload. */
export function isRetryable(error: Error): boolean {
  if (error instanceof ApiError) return error.status >= 500
  return error instanceof TypeError
}
