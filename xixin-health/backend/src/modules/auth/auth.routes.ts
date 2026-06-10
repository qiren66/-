import { Router, Request, Response } from "express"
import { authController } from "./auth.controller"
import { authMiddleware, AuthRequest } from "../../middleware/auth"
import { asyncHandler } from "../../middleware/asyncHandler"
import { validate } from "../../middleware/validate"
import { loginSchema, registerSchema, changePasswordSchema } from "../../shared/validation/schemas"

const router = Router()

router.post("/register", validate(registerSchema), asyncHandler((req: Request, res: Response) => authController.register(req, res)))
router.post("/login", validate(loginSchema), asyncHandler((req: Request, res: Response) => authController.login(req, res)))
router.get("/profile", authMiddleware, asyncHandler((req: AuthRequest, res: Response) => authController.profile(req, res)))
router.put("/password", authMiddleware, validate(changePasswordSchema), asyncHandler((req: AuthRequest, res: Response) => authController.changePassword(req, res)))

export default router
