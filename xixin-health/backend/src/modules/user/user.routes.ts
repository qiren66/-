import { Router, Response } from "express"
import { userController } from "./user.controller"
import { authMiddleware, AuthRequest } from "../../middleware/auth"
import { roleMiddleware } from "../../middleware/role"
import { asyncHandler } from "../../middleware/asyncHandler"
import { validate } from "../../middleware/validate"
import { updateProfileSchema } from "../../shared/validation/schemas"

const router = Router()

// 用户路由
router.put("/profile", authMiddleware, validate(updateProfileSchema), asyncHandler((req: AuthRequest, res: Response) => userController.updateProfile(req, res)))

// 管理员路由
router.get("/", authMiddleware, roleMiddleware("admin"), asyncHandler((req: AuthRequest, res: Response) => userController.getAll(req, res)))
router.get("/:id", authMiddleware, roleMiddleware("admin"), asyncHandler((req: AuthRequest, res: Response) => userController.getById(req, res)))
router.patch("/:id/toggle-status", authMiddleware, roleMiddleware("admin"), asyncHandler((req: AuthRequest, res: Response) => userController.toggleStatus(req, res)))

export default router
