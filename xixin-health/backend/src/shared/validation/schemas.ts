import { z } from "zod"

export const loginSchema = z.object({
  username: z.string().min(1, "用户名不能为空").max(50),
  password: z.string().min(1, "密码不能为空"),
})

export const registerSchema = z.object({
  username: z.string().min(3, "用户名至少3个字符").max(50, "用户名最多50个字符"),
  password: z.string().min(6, "密码至少6个字符").max(128, "密码最多128个字符"),
  name: z.string().min(1, "姓名不能为空").max(50),
  phone: z.string().regex(/^1[3-9]\d{9}$/, "请输入有效的手机号"),
  email: z.string().email("邮箱格式不正确").optional().or(z.literal("")),
})

export const updateProfileSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  email: z.string().email("邮箱格式不正确").optional().or(z.literal("")).nullable(),
  height: z.number().min(50).max(300).nullable().optional(),
  weight: z.number().min(10).max(500).nullable().optional(),
  bloodType: z.string().max(10).nullable().optional(),
  allergyInfo: z.string().max(500).nullable().optional(),
})

const VALID_TIME_SLOTS = ["08:00-10:00", "10:00-12:00", "13:00-15:00", "15:00-17:00"]

export const createAppointmentSchema = z.object({
  packageId: z.number().int().positive("套餐ID无效"),
  appointmentDate: z.string().min(1, "请选择预约日期").refine((val) => {
    const selected = new Date(val)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return selected >= today
  }, "预约日期不能早于今天"),
  timeSlot: z.string().min(1, "请选择时间段").refine(
    (val) => VALID_TIME_SLOTS.includes(val),
    "请选择有效的时间段"
  ),
  hospital: z.string().min(1, "请选择体检机构"),
  address: z.string().min(1, "请填写地址"),
  notes: z.string().max(500).optional().nullable(),
})

export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, "请输入旧密码"),
  newPassword: z.string().min(6, "新密码至少6个字符").max(128, "密码最多128个字符"),
  confirmPassword: z.string().min(1, "请确认新密码"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "两次密码输入不一致",
  path: ["confirmPassword"],
})

// 管理员：创建套餐
export const createPackageSchema = z.object({
  name: z.string().min(1, "套餐名称不能为空").max(100),
  description: z.string().max(500).optional().default(""),
  price: z.number().positive("价格必须大于0").max(100000),
  duration: z.number().int().min(10).max(600).optional().default(60),
  items: z.array(z.string()).optional().default([]),
  category: z.string().min(1, "请选择套餐分类").optional().default("standard"),
})

// 管理员：更新套餐
export const updatePackageSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  price: z.number().positive().max(100000).optional(),
  duration: z.number().int().min(10).max(600).optional(),
  items: z.array(z.string()).optional(),
  category: z.string().min(1).optional(),
})

// 管理员：更新预约状态
export const updateAppointmentStatusSchema = z.object({
  status: z.enum(["pending", "confirmed", "completed", "cancelled"], {
    message: "无效的预约状态",
  }),
})
