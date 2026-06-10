// Re-export shared types and add frontend-specific extensions
export type { User, HealthPackage, Appointment, Order, ResultFlag, ReportItem, HealthReport } from "@shared/types"
import type { User } from "@shared/types"

export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  password: string
  name: string
  phone: string
  email?: string
}

export interface AuthResponse {
  token: string
  user: User
}
