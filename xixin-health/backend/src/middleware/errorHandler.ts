import { NextFunction, Request, Response } from "express"
import { AppError } from "../shared/errors/AppError"
import { CommonErrors } from "../shared/errors/messages"
import { fail } from "../shared/utils/response"

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      console.error("Error:", err.message)
    }
    return fail(res, err.message, err.statusCode)
  }

  console.error("Error:", err)
  return fail(res, CommonErrors.SERVER_ERROR, 500)
}
