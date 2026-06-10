import bcrypt from "bcryptjs"
import jwt, { type SignOptions } from "jsonwebtoken"
import { users, nextId, persistCollection, UserRecord } from "../../database/store"
import { config } from "../../config/app"
import { AppError } from "../../shared/errors/AppError"
import { AuthErrors } from "../../shared/errors/messages"

export class AuthService {

  async register(username: string, password: string, name: string, phone: string) {
    const existing = users.find((u) => u.username === username)
    if (existing) throw new AppError(AuthErrors.USERNAME_TAKEN, 400)

    const hashed = await bcrypt.hash(password, 10)
    const now = new Date().toISOString()
    const user: UserRecord = {
      id: nextId(), username, password: hashed, role: "user", name, phone,
      email: null, avatar: null, height: null, weight: null, bloodType: null, allergyInfo: null,
      status: "active", passwordChangedAt: null, createdAt: now, updatedAt: now,
    }
    users.push(user)
    persistCollection("users")

    const token = this.generateToken(user)
    return { token, user: this.sanitize(user) }
  }

  async login(username: string, password: string) {
    const user = users.find((u) => u.username === username)
    if (!user) throw new AppError(AuthErrors.INVALID_CREDENTIALS, 401)

    // Task 6: 检查用户状态
    if (user.status === "inactive") {
      throw new AppError(AuthErrors.ACCOUNT_DISABLED, 403)
    }

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) throw new AppError(AuthErrors.INVALID_CREDENTIALS, 401)

    const token = this.generateToken(user)
    return { token, user: this.sanitize(user) }
  }

  getProfile(userId: number) {
    const user = users.find((u) => u.id === userId)
    if (!user) throw AppError.notFound(AuthErrors.USER_NOT_FOUND)
    return this.sanitize(user)
  }

  async changePassword(userId: number, oldPassword: string, newPassword: string) {
    const user = users.find((u) => u.id === userId)
    if (!user) throw AppError.notFound(AuthErrors.USER_NOT_FOUND)

    const valid = await bcrypt.compare(oldPassword, user.password)
    if (!valid) throw new AppError(AuthErrors.OLD_PASSWORD_WRONG, 400)

    user.password = await bcrypt.hash(newPassword, 10)
    user.passwordChangedAt = new Date().toISOString()
    user.updatedAt = new Date().toISOString()
    persistCollection("users")

    return { success: true }
  }

  private generateToken(user: UserRecord): string {
    const signOptions: SignOptions = {
      expiresIn: config.jwt.expiresIn as SignOptions["expiresIn"],
    }

    return jwt.sign({ id: user.id, role: user.role }, config.jwt.secret, {
      ...signOptions,
    })
  }

  private sanitize(u: UserRecord): Omit<UserRecord, "password" | "passwordChangedAt"> {
    const { password, passwordChangedAt, ...rest } = u
    return rest
  }
}

export const authService = new AuthService()
