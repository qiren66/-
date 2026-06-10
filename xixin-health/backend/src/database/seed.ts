import type { UserRecord, PackageRecord, AppointmentRecord, OrderRecord, ReportRecord } from "./types"

// ============ 预置种子数据 ============

export const defaultPackages: PackageRecord[] = [
  { id: 1, name: "基础体检套餐", description: "包含常规体格检查、血常规、尿常规、肝功能、肾功能等基础项目", price: 299, duration: 60, items: ["体格检查","血常规","尿常规","肝功能","肾功能","心电图"], category: "basic", status: "active", image: null },
  { id: 2, name: "标准体检套餐", description: "基础套餐基础上增加血脂、血糖、胸部X光等检查", price: 599, duration: 90, items: ["体格检查","血常规","尿常规","肝功能","肾功能","血脂四项","空腹血糖","心电图","胸部X光"], category: "standard", status: "active", image: null },
  { id: 3, name: "全面体检套餐", description: "包含全面系统检查，增加肿瘤标志物、甲状腺功能、腹部B超等项目", price: 1299, duration: 150, items: ["体格检查","血常规","尿常规","肝功能","肾功能","血脂四项","空腹血糖","心电图","胸部X光","肿瘤标志物","甲状腺功能","腹部B超","骨密度"], category: "comprehensive", status: "active", image: null },
  { id: 4, name: "高端尊享套餐", description: "全方位深度体检，包含CT、MRI、胃肠镜等高端设备检查", price: 2999, duration: 240, items: ["体格检查","血常规","尿常规","肝功能","肾功能","血脂四项","空腹血糖","心电图","胸部CT","头颅MRI","肿瘤标志物全套","甲状腺功能","腹部B超","骨密度","胃肠镜","心脏彩超"], category: "premium", status: "active", image: null },
]

export const defaultUsers: UserRecord[] = [
  { id: 1, username: "admin", password: "$2a$10$hEmq7G7/F5Tf5xD6iPCAvO89K5Z/patPL8gReEa54EZ0u6jk5XXU6", role: "admin", name: "管理员", phone: "13800000000", email: "admin@xixin.com", avatar: null, height: null, weight: null, bloodType: null, allergyInfo: null, status: "active", passwordChangedAt: null, createdAt: "2025-01-01T00:00:00Z", updatedAt: "2025-01-01T00:00:00Z" },
  { id: 2, username: "user1", password: "$2a$10$hEmq7G7/F5Tf5xD6iPCAvO89K5Z/patPL8gReEa54EZ0u6jk5XXU6", role: "user", name: "张三", phone: "13800000001", email: "zhangsan@example.com", avatar: null, height: 172, weight: 68, bloodType: "A", allergyInfo: "青霉素过敏", status: "active", passwordChangedAt: null, createdAt: "2025-01-15T00:00:00Z", updatedAt: "2025-01-15T00:00:00Z" },
  { id: 3, username: "user2", password: "$2a$10$hEmq7G7/F5Tf5xD6iPCAvO89K5Z/patPL8gReEa54EZ0u6jk5XXU6", role: "user", name: "李四", phone: "13800000002", email: null, avatar: null, height: 165, weight: 55, bloodType: "B", allergyInfo: null, status: "active", passwordChangedAt: null, createdAt: "2025-02-20T00:00:00Z", updatedAt: "2025-02-20T00:00:00Z" },
]

export const defaultReports: ReportRecord[] = [
  {
    id: 1, userId: 2, appointmentId: 1, reportNo: "XIXIN20250001", reportDate: "2025-06-15", hospital: "熙心健康体检中心（朝阳店）",
    summary: "整体健康状态良好，部分指标需关注（总胆固醇偏高、血压偏高）。建议低脂饮食，适量运动。", overallScore: 82, pdfPath: null,
    items: [
      { id: 1, reportId: 1, itemName: "白细胞计数", itemCategory: "血常规", value: "7.2", unit: "10^9/L", referenceRangeMin: 3.5, referenceRangeMax: 9.5, resultFlag: "normal", advice: null },
      { id: 2, reportId: 1, itemName: "血红蛋白", itemCategory: "血常规", value: "142", unit: "g/L", referenceRangeMin: 130, referenceRangeMax: 175, resultFlag: "normal", advice: null },
      { id: 3, reportId: 1, itemName: "总胆固醇", itemCategory: "血脂", value: "6.2", unit: "mmol/L", referenceRangeMin: 2.8, referenceRangeMax: 5.2, resultFlag: "abnormal_high", advice: "建议低脂饮食，减少动物内脏和高胆固醇食物摄入" },
      { id: 4, reportId: 1, itemName: "甘油三酯", itemCategory: "血脂", value: "1.8", unit: "mmol/L", referenceRangeMin: 0.56, referenceRangeMax: 1.7, resultFlag: "abnormal_high", advice: "建议控制碳水化合物摄入，增加有氧运动" },
      { id: 5, reportId: 1, itemName: "收缩压", itemCategory: "心血管", value: "138", unit: "mmHg", referenceRangeMin: 90, referenceRangeMax: 120, resultFlag: "abnormal_high", advice: "建议减少钠盐摄入，定期监测血压" },
      { id: 6, reportId: 1, itemName: "舒张压", itemCategory: "心血管", value: "85", unit: "mmHg", referenceRangeMin: 60, referenceRangeMax: 80, resultFlag: "abnormal_high", advice: "建议规律运动，控制体重" },
      { id: 7, reportId: 1, itemName: "空腹血糖", itemCategory: "血糖", value: "5.4", unit: "mmol/L", referenceRangeMin: 3.9, referenceRangeMax: 6.1, resultFlag: "normal", advice: null },
      { id: 8, reportId: 1, itemName: "谷丙转氨酶", itemCategory: "肝功能", value: "28", unit: "U/L", referenceRangeMin: 0, referenceRangeMax: 40, resultFlag: "normal", advice: null },
      { id: 9, reportId: 1, itemName: "肌酐", itemCategory: "肾功能", value: "85", unit: "μmol/L", referenceRangeMin: 44, referenceRangeMax: 133, resultFlag: "normal", advice: null },
    ],
    createdAt: "2025-06-15T10:00:00Z",
  },
  {
    id: 2, userId: 2, appointmentId: null, reportNo: "XIXIN20260001", reportDate: "2026-03-20", hospital: "熙心健康体检中心（朝阳店）",
    summary: "健康状态有所改善，总胆固醇仍偏高但较去年下降。整体评分提升。坚持运动效果明显。", overallScore: 88, pdfPath: null,
    items: [
      { id: 10, reportId: 2, itemName: "白细胞计数", itemCategory: "血常规", value: "6.8", unit: "10^9/L", referenceRangeMin: 3.5, referenceRangeMax: 9.5, resultFlag: "normal", advice: null },
      { id: 11, reportId: 2, itemName: "血红蛋白", itemCategory: "血常规", value: "138", unit: "g/L", referenceRangeMin: 130, referenceRangeMax: 175, resultFlag: "normal", advice: null },
      { id: 12, reportId: 2, itemName: "总胆固醇", itemCategory: "血脂", value: "5.6", unit: "mmol/L", referenceRangeMin: 2.8, referenceRangeMax: 5.2, resultFlag: "abnormal_high", advice: "持续控制饮食，总胆固醇较去年下降0.6，效果良好" },
      { id: 13, reportId: 2, itemName: "甘油三酯", itemCategory: "血脂", value: "1.4", unit: "mmol/L", referenceRangeMin: 0.56, referenceRangeMax: 1.7, resultFlag: "normal", advice: null },
      { id: 14, reportId: 2, itemName: "收缩压", itemCategory: "心血管", value: "125", unit: "mmHg", referenceRangeMin: 90, referenceRangeMax: 120, resultFlag: "abnormal_high", advice: "较去年明显改善，继续保持" },
      { id: 15, reportId: 2, itemName: "舒张压", itemCategory: "心血管", value: "78", unit: "mmHg", referenceRangeMin: 60, referenceRangeMax: 80, resultFlag: "normal", advice: null },
      { id: 16, reportId: 2, itemName: "空腹血糖", itemCategory: "血糖", value: "5.2", unit: "mmol/L", referenceRangeMin: 3.9, referenceRangeMax: 6.1, resultFlag: "normal", advice: null },
      { id: 17, reportId: 2, itemName: "谷丙转氨酶", itemCategory: "肝功能", value: "22", unit: "U/L", referenceRangeMin: 0, referenceRangeMax: 40, resultFlag: "normal", advice: null },
      { id: 18, reportId: 2, itemName: "肌酐", itemCategory: "肾功能", value: "80", unit: "μmol/L", referenceRangeMin: 44, referenceRangeMax: 133, resultFlag: "normal", advice: null },
    ],
    createdAt: "2026-03-20T10:00:00Z",
  },
]

export const defaultAppointments: AppointmentRecord[] = [
  { id: 1, userId: 2, packageId: 3, packageName: "全面体检套餐", appointmentDate: "2025-06-15", timeSlot: "08:00-10:00", status: "completed", hospital: "熙心健康体检中心（朝阳店）", address: "北京市朝阳区建国路88号", notes: null, createdAt: "2025-06-10T00:00:00Z", updatedAt: "2025-06-10T00:00:00Z" },
  { id: 2, userId: 2, packageId: 2, packageName: "标准体检套餐", appointmentDate: "2026-07-01", timeSlot: "10:00-12:00", status: "pending", hospital: "熙心健康体检中心（朝阳店）", address: "北京市朝阳区建国路88号", notes: null, createdAt: "2026-06-01T00:00:00Z", updatedAt: "2026-06-01T00:00:00Z" },
]

export const defaultOrders: OrderRecord[] = [
  { id: 1, orderNo: "XIXIN202506100001", userId: 2, appointmentId: 1, packageName: "全面体检套餐", amount: 1299, status: "completed", paymentMethod: "微信支付", paidAt: "2025-06-10T10:30:00Z", createdAt: "2025-06-10T00:00:00Z" },
  { id: 2, orderNo: "XIXIN202606010002", userId: 2, appointmentId: 2, packageName: "标准体检套餐", amount: 599, status: "pending", paymentMethod: null, paidAt: null, createdAt: "2026-06-01T00:00:00Z" },
]
