export enum UserRole {
  USER = "user",
  ADMIN = "admin",
}

export enum UserStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
}

export enum AppointmentStatus {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
}

export enum OrderStatus {
  PENDING = "pending",
  PAID = "paid",
  USED = "used",
  COMPLETED = "completed",
  REFUNDED = "refunded",
}

export enum ResultFlag {
  NORMAL = "normal",
  ABNORMAL_HIGH = "abnormal_high",
  ABNORMAL_LOW = "abnormal_low",
}
