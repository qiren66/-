import { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import { config } from "../config/app"
import { AppError } from "../shared/errors/AppError"
import { AuthErrors } from "../shared/errors/messages"
import { users } from "../database/store"

export interface AuthRequest extends Request {
  userId?: number
  userRole?: string
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(AppError.unauthorized(AuthErrors.UNAUTHORIZED))
  }

  const token = authHeader.split(" ")[1]
  try {
    const decoded = jwt.verify(token, config.jwt.secret) as {
      id: number
      role: string
      iat: number
    }

    // 实时校验：检查用户是否存在、状态是否正常、角色是否匹配
    const user = users.find((u) => u.id === decoded.id)
    if (!user) {
      return next(AppError.unauthorized(AuthErrors.TOKEN_INVALID))
    }
    if (user.status !== "active") {
      return next(AppError.unauthorized(AuthErrors.ACCOUNT_DISABLED))
    }
    if (user.role !== decoded.role) {
      return next(AppError.unauthorized(AuthErrors.TOKEN_INVALID))
    }

    // 密码修改后签发的 Token 应失效
    if (user.passwordChangedAt) {
      const changedAt = new Date(user.passwordChangedAt).getTime() / 1000
      if (decoded.iat && decoded.iat < changedAt) {
        return next(AppError.unauthorized(AuthErrors.TOKEN_EXPIRED))
      }
    }

    req.userId = decoded.id
    req.userRole = decoded.role
    next()
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return next(AppError.unauthorized(AuthErrors.TOKEN_EXPIRED))
    }
    next(AppError.unauthorized(AuthErrors.TOKEN_INVALID))
  }
}
