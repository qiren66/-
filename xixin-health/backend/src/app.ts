import express from "express"
import cors from "cors"
import rateLimit from "express-rate-limit"
import { config } from "./config/app"
import { CommonErrors } from "./shared/errors/messages"
import { errorHandler } from "./middleware/errorHandler"
import authRoutes from "./modules/auth/auth.routes"
import userRoutes from "./modules/user/user.routes"
import appointmentRoutes from "./modules/appointment/appointment.routes"
import orderRoutes from "./modules/order/order.routes"
import reportRoutes from "./modules/report/report.routes"
import analysisRoutes from "./modules/analysis/analysis.routes"
import aiRoutes from "./modules/ai/ai.routes"

export function createApp() {
  const app = express()

  app.disable("x-powered-by")
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff")
    res.setHeader("X-Frame-Options", "DENY")
    res.setHeader("Referrer-Policy", "no-referrer")
    res.setHeader("X-XSS-Protection", "1; mode=block")
    next()
  })
  app.use(cors({
    origin: config.corsOrigins.length > 0 ? config.corsOrigins : false,
    credentials: true,
  }))

  const isTest = config.env === "test"

  // 全局速率限制
  const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15分钟
    max: 200,
    skip: () => isTest,
    standardHeaders: true,
    legacyHeaders: false,
    message: { code: 429, message: "请求过于频繁，请稍后再试", data: null },
  })
  app.use("/api", globalLimiter)

  // 认证接口更严格的速率限制
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    skip: () => isTest,
    standardHeaders: true,
    legacyHeaders: false,
    message: { code: 429, message: "登录尝试过于频繁，请15分钟后再试", data: null },
  })

  app.use(express.json({ limit: "1mb" }))
  app.use(express.urlencoded({ extended: true, limit: "1mb" }))

  app.use("/api/auth", authLimiter, authRoutes)
  app.use("/api/users", userRoutes)
  app.use("/api/appointments", appointmentRoutes)
  app.use("/api/orders", orderRoutes)
  app.use("/api/reports", reportRoutes)
  app.use("/api/analysis", analysisRoutes)
  app.use("/api/ai", aiRoutes)

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() })
  })

  app.use((_req, res) => {
    res.status(404).json({ code: 404, message: CommonErrors.NOT_FOUND, data: null })
  })

  app.use(errorHandler)

  return app
}

export default createApp
