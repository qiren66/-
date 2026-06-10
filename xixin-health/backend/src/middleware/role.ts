import { Response, NextFunction } from "express"
import { AuthRequest } from "./auth"
import { AppError } from "../shared/errors/AppError"
import { AuthErrors } from "../shared/errors/messages"

export function roleMiddleware(...roles: string[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      return next(AppError.forbidden(AuthErrors.FORBIDDEN))
    }
    next()
  }
}
