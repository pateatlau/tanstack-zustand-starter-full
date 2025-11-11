export type AppError = {
  status: number
  code?: string
  message: string
  details?: unknown
}

export function isAppError(e: unknown): e is AppError {
  return typeof e === 'object' && e !== null && 'message' in e && 'status' in e
}
