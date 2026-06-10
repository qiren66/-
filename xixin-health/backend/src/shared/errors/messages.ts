// 统一管理的错误信息常量

export const AuthErrors = {
  INVALID_CREDENTIALS: "用户名或密码错误",
  USERNAME_TAKEN: "用户名已被使用",
  USER_NOT_FOUND: "用户不存在",
  UNAUTHORIZED: "请先登录",
  TOKEN_EXPIRED: "登录已过期，请重新登录",
  TOKEN_INVALID: "无效的登录凭证，请重新登录",
  FORBIDDEN: "无权执行此操作",
  ACCOUNT_DISABLED: "账号已被禁用，请联系管理员",
  OLD_PASSWORD_WRONG: "旧密码不正确",
} as const

export const AppointmentErrors = {
  PACKAGE_NOT_FOUND: "套餐不存在",
  APPOINTMENT_NOT_FOUND: "预约不存在",
  CANCEL_NOT_ALLOWED: "只能取消待确认的预约",
} as const

export const OrderErrors = {
  ORDER_NOT_FOUND: "订单不存在",
  PAY_NOT_ALLOWED: "只能支付待付款的订单",
  CANCEL_NOT_ALLOWED: "只能取消待付款的订单",
} as const

export const ReportErrors = {
  REPORT_NOT_FOUND: "报告不存在",
} as const

export const CommonErrors = {
  SERVER_ERROR: "服务器内部错误",
  NOT_FOUND: "API not found",
  VALIDATION_FAILED: "参数校验失败",
  RATE_LIMIT: "请求过于频繁，请稍后再试",
} as const
