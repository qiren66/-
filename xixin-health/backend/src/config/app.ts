import dotenv from "dotenv"
dotenv.config()

const isProduction = process.env.NODE_ENV === "production"
const jwtSecret = process.env.JWT_SECRET || "default_secret"

if (isProduction && jwtSecret === "default_secret") {
  throw new Error("JWT_SECRET must be set in production")
}

if (!isProduction && (jwtSecret.length < 32 || jwtSecret.includes("xixin"))) {
  console.warn("[警告] JWT_SECRET 强度较弱，建议使用至少 32 字符的随机密钥")
}

function parseNumber(value: string | undefined, fallback: number) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export const config = {
  env: process.env.NODE_ENV || "development",
  port: parseNumber(process.env.PORT, 3000),
  corsOrigins: (process.env.CORS_ORIGINS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  jwt: {
    secret: jwtSecret,
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  },
  upload: {
    dir: process.env.UPLOAD_DIR || "./uploads",
    maxFileSize: parseNumber(process.env.MAX_FILE_SIZE, 10485760),
  },
  ai: {
    // 支持 OpenAI 兼容 API（OpenAI / DeepSeek / 通义千问等）
    provider: process.env.AI_PROVIDER || "mock", // "openai" | "deepseek" | "mock"
    apiKey: process.env.AI_API_KEY || "",
    baseUrl: process.env.AI_BASE_URL || "https://api.openai.com/v1",
    model: process.env.AI_MODEL || "gpt-3.5-turbo",         // API 调用的模型标识
    displayName: process.env.AI_DISPLAY_NAME || process.env.AI_MODEL || "AI 引擎", // UI 显示名称
    maxTokens: parseNumber(process.env.AI_MAX_TOKENS, 2000),
    temperature: parseFloat(process.env.AI_TEMPERATURE || "0.3"),
    // 每用户每小时最大 AI 解读次数
    rateLimitPerHour: parseNumber(process.env.AI_RATE_LIMIT_PER_HOUR, 10),
  },
}
