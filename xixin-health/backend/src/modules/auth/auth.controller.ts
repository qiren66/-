import { Request, Response } from "express"
import { authService } from "./auth.service"
import { success } from "../../shared/utils/response"
import { AuthRequest } from "../../middleware/auth"

export class AuthController {

  async register(req: Request, res: Response) {
    const { username, password, name, phone } = req.body
    const data = await authService.register(username, password, name, phone)
    success(res, data, "注册成功")
  }

  async login(req: Request, res: Response) {
    const { username, password } = req.body
    const data = await authService.login(username, password)
    success(res, data, "登录成功")
  }

  async profile(req: AuthRequest, res: Response) {
    const userId = req.userId!
    const user = authService.getProfile(userId)
    success(res, user)
  }

  async changePassword(req: AuthRequest, res: Response) {
    const { oldPassword, newPassword } = req.body
    await authService.changePassword(req.userId!, oldPassword, newPassword)
    success(res, null, "密码修改成功")
  }
}

export const authController = new AuthController()
