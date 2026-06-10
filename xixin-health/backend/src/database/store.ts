import { loadJSON, saveJSON, DATA_DIR } from "./persistence"
import {
  defaultPackages, defaultUsers, defaultReports,
  defaultAppointments, defaultOrders,
} from "./seed"
import type {
  UserRecord, PackageRecord, AppointmentRecord,
  OrderRecord, ReportRecord, CollectionName,
} from "./types"

// Re-export types for external modules
export type {
  UserRecord, PackageRecord, AppointmentRecord,
  OrderRecord, ReportRecord, ReportItemRecord, CollectionName,
} from "./types"

// ============ 全局数据存储 ============

export const users = loadJSON<UserRecord[]>("users.json", defaultUsers)
export const packages = loadJSON<PackageRecord[]>("packages.json", defaultPackages)
export const appointments = loadJSON<AppointmentRecord[]>("appointments.json", defaultAppointments)
export const orders = loadJSON<OrderRecord[]>("orders.json", defaultOrders)
export const reports = loadJSON<ReportRecord[]>("reports.json", defaultReports)

// ============ 持久化函数 ============

const collectionFiles: Record<CollectionName, string> = {
  users: "users.json",
  packages: "packages.json",
  appointments: "appointments.json",
  orders: "orders.json",
  reports: "reports.json",
}

const collectionData: Record<CollectionName, unknown> = {
  users, packages, appointments, orders, reports,
}

export function persistCollection(name: CollectionName) {
  const file = collectionFiles[name]
  if (file) {
    saveJSON(file, collectionData[name])
  }
}

export function persistData() {
  (Object.keys(collectionFiles) as CollectionName[]).forEach(persistCollection)
}

// ============ 计数器 ============

function getMaxId(): number {
  const allIds = [
    ...users.map((u) => u.id),
    ...packages.map((p) => p.id),
    ...appointments.map((a) => a.id),
    ...orders.map((o) => o.id),
    ...reports.map((r) => r.id),
    ...reports.flatMap((r) => r.items.map((i) => i.id)),
  ]
  return allIds.length > 0 ? Math.max(...allIds) : 0
}

let _counter = getMaxId() + 1

export function nextId(): number {
  return _counter++
}

export function initDataStore() {
  console.log(`数据存储已就绪 (${DATA_DIR})`)
  console.log(`  - ${users.length} 个用户`)
  console.log(`  - ${packages.length} 个套餐`)
  console.log(`  - ${appointments.length} 条预约`)
  console.log(`  - ${orders.length} 条订单`)
  console.log(`  - ${reports.length} 份报告`)
}
