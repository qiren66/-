import { users, persistCollection, UserRecord } from "../../database/store"
import { AppError } from "../../shared/errors/AppError"
import { AuthErrors } from "../../shared/errors/messages"

type ProfileUpdate = Partial<Pick<UserRecord, "name" | "email" | "height" | "weight" | "bloodType" | "allergyInfo">>

export class UserService {
  getAllUsers(page = 1, pageSize = 20) {
    const list = users.map(({ password, passwordChangedAt, ...rest }) => rest)
    const total = list.length
    const start = (page - 1) * pageSize
    return { list: list.slice(start, start + pageSize), total, page, pageSize }
  }

  getUserById(id: number) {
    const user = users.find((u) => u.id === id)
    if (!user) throw AppError.notFound(AuthErrors.USER_NOT_FOUND)
    const { password, passwordChangedAt: _pc, ...rest } = user
    return rest
  }

  updateProfile(userId: number, data: ProfileUpdate) {
    const user = users.find((u) => u.id === userId)
    if (!user) throw AppError.notFound(AuthErrors.USER_NOT_FOUND)

    const allowed: (keyof ProfileUpdate)[] = ["name", "email", "height", "weight", "bloodType", "allergyInfo"]
    allowed.forEach((key) => {
      if (data[key] !== undefined) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (user as any)[key] = data[key]
      }
    })
    user.updatedAt = new Date().toISOString()
    persistCollection("users")
    const { password, passwordChangedAt: _pc, ...rest } = user
    return rest
  }

  // 管理员：切换用户状态
  toggleUserStatus(id: number, requesterId: number) {
    const user = users.find((u) => u.id === id)
    if (!user) throw AppError.notFound(AuthErrors.USER_NOT_FOUND)
    if (user.id === requesterId && user.role === "admin") {
      throw new AppError("不能禁用自己的账号", 400)
    }
    user.status = user.status === "active" ? "inactive" : "active"
    user.updatedAt = new Date().toISOString()
    persistCollection("users")
    const { password, passwordChangedAt: _pc, ...rest } = user
    return rest
  }
}

export const userService = new UserService()
