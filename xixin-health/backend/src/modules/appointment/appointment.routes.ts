import { Router, Response } from "express"
import { appointmentController } from "./appointment.controller"
import { authMiddleware, AuthRequest } from "../../middleware/auth"
import { roleMiddleware } from "../../middleware/role"
import { asyncHandler } from "../../middleware/asyncHandler"
import { validate } from "../../middleware/validate"
import { createAppointmentSchema, createPackageSchema, updatePackageSchema, updateAppointmentStatusSchema } from "../../shared/validation/schemas"

const router = Router()

// 用户路由
router.get("/packages", authMiddleware, asyncHandler((req: AuthRequest, res: Response) => appointmentController.getPackages(req, res)))
router.get("/", authMiddleware, asyncHandler((req: AuthRequest, res: Response) => appointmentController.getUserAppointments(req, res)))
router.post("/", authMiddleware, validate(createAppointmentSchema), asyncHandler((req: AuthRequest, res: Response) => appointmentController.create(req, res)))
router.patch("/:id/cancel", authMiddleware, asyncHandler((req: AuthRequest, res: Response) => appointmentController.cancel(req, res)))

// 管理员路由
router.get("/admin/all", authMiddleware, roleMiddleware("admin"), asyncHandler((req: AuthRequest, res: Response) => appointmentController.getAllAppointments(req, res)))
router.patch("/admin/:id/status", authMiddleware, roleMiddleware("admin"), validate(updateAppointmentStatusSchema), asyncHandler((req: AuthRequest, res: Response) => appointmentController.updateStatus(req, res)))
router.get("/packages/all", authMiddleware, roleMiddleware("admin"), asyncHandler((req: AuthRequest, res: Response) => appointmentController.getAllPackages(req, res)))
router.post("/packages", authMiddleware, roleMiddleware("admin"), validate(createPackageSchema), asyncHandler((req: AuthRequest, res: Response) => appointmentController.createPackage(req, res)))
router.put("/packages/:id", authMiddleware, roleMiddleware("admin"), validate(updatePackageSchema), asyncHandler((req: AuthRequest, res: Response) => appointmentController.updatePackage(req, res)))
router.patch("/packages/:id/toggle", authMiddleware, roleMiddleware("admin"), asyncHandler((req: AuthRequest, res: Response) => appointmentController.togglePackageStatus(req, res)))

export default router
