import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"
import type { Server } from "node:http"
import { createApp } from "../src/app"

let server: Server
let baseUrl: string

async function request(path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  })
  const body = await response.json()
  return { response, body }
}

async function login(username: string, password: string) {
  const { response, body } = await request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  })

  assert.equal(response.status, 200)
  assert.equal(body.code, 200)
  assert.equal(typeof body.data.token, "string")
  return body.data.token as string
}

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` }
}

before(async () => {
  const app = createApp()
  server = app.listen(0)
  await new Promise<void>((resolve) => server.once("listening", resolve))
  const address = server.address()
  assert(address && typeof address === "object")
  baseUrl = `http://127.0.0.1:${address.port}`
})

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error)
      else resolve()
    })
  })
})

describe("Health Check", () => {
  it("returns a health check response", async () => {
    const { response, body } = await request("/api/health")
    assert.equal(response.status, 200)
    assert.equal(body.status, "ok")
    assert.equal(typeof body.time, "string")
  })
})

describe("Auth", () => {
  it("logs in with a seeded user and hides the password field", async () => {
    const { response, body } = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username: "user1", password: "123456" }),
    })
    assert.equal(response.status, 200)
    assert.equal(body.code, 200)
    assert.equal(body.message, "登录成功")
    assert.equal(body.data.user.username, "user1")
    assert.equal(body.data.user.password, undefined)
    assert.equal(typeof body.data.token, "string")
  })

  it("rejects login with wrong password", async () => {
    const { response, body } = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username: "user1", password: "wrong" }),
    })
    assert.equal(response.status, 401)
    assert.equal(body.code, 401)
  })

  it("rejects login with empty fields", async () => {
    const { response } = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username: "", password: "" }),
    })
    assert.equal(response.status, 400)
  })

  it("registers a new user", async () => {
    const uniqueName = `testuser_${Date.now()}`
    const { response, body } = await request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        username: uniqueName,
        password: "123456",
        name: "测试用户",
        phone: "13900001111",
      }),
    })
    assert.equal(response.status, 200)
    assert.equal(body.code, 200)
    assert.equal(body.data.user.username, uniqueName)
    assert.equal(typeof body.data.token, "string")
  })

  it("rejects duplicate username", async () => {
    const { response } = await request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        username: "user1",
        password: "123456",
        name: "重复",
        phone: "13900002222",
      }),
    })
    assert.equal(response.status, 400)
  })

  it("rejects registration with short password", async () => {
    const { response } = await request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        username: "shortpw",
        password: "12",
        name: "短密码",
        phone: "13900003333",
      }),
    })
    assert.equal(response.status, 400)
  })

  it("rejects registration with invalid phone", async () => {
    const { response } = await request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        username: "badphone",
        password: "123456",
        name: "无效手机",
        phone: "123",
      }),
    })
    assert.equal(response.status, 400)
  })

  it("returns profile for authenticated user", async () => {
    const token = await login("user1", "123456")
    const { response, body } = await request("/api/auth/profile", {
      headers: authHeaders(token),
    })
    assert.equal(response.status, 200)
    assert.equal(body.data.username, "user1")
    assert.equal(body.data.password, undefined)
  })

  it("rejects protected endpoints without a token", async () => {
    const { response, body } = await request("/api/auth/profile")
    assert.equal(response.status, 401)
    assert.equal(body.code, 401)
  })
})

describe("Users", () => {
  it("rejects normal users from admin-only user management", async () => {
    const token = await login("user1", "123456")
    const { response, body } = await request("/api/users", {
      headers: authHeaders(token),
    })
    assert.equal(response.status, 403)
    assert.equal(body.code, 403)
  })

  it("allows admins to listing users without exposing passwords", async () => {
    const token = await login("admin", "123456")
    const { response, body } = await request("/api/users", {
      headers: authHeaders(token),
    })
    assert.equal(response.status, 200)
    assert.equal(body.code, 200)
    assert(Array.isArray(body.data.list))
    assert(body.data.list.length >= 3)
    assert.equal(body.data.list[0].password, undefined)
  })

  it("updates user profile", async () => {
    const token = await login("user1", "123456")
    const { response, body } = await request("/api/users/profile", {
      method: "PUT",
      headers: authHeaders(token),
      body: JSON.stringify({ name: "张三丰", height: 175 }),
    })
    assert.equal(response.status, 200)
    assert.equal(body.data.name, "张三丰")
    assert.equal(body.data.height, 175)
  })
})

describe("Appointments", () => {
  it("returns packages list", async () => {
    const token = await login("user1", "123456")
    const { response, body } = await request("/api/appointments/packages", {
      headers: authHeaders(token),
    })
    assert.equal(response.status, 200)
    assert(Array.isArray(body.data))
    assert(body.data.length >= 4)
  })

  it("returns user appointments", async () => {
    const token = await login("user1", "123456")
    const { response, body } = await request("/api/appointments", {
      headers: authHeaders(token),
    })
    assert.equal(response.status, 200)
    assert(Array.isArray(body.data))
  })

  it("creates a new appointment", async () => {
    const token = await login("user1", "123456")
    const { response, body } = await request("/api/appointments", {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify({
        packageId: 1,
        appointmentDate: "2026-08-01",
        timeSlot: "08:00-10:00",
        hospital: "测试医院",
        address: "测试地址",
      }),
    })
    assert.equal(response.status, 200)
    assert.equal(body.data.packageName, "基础体检套餐")
    assert.equal(body.data.status, "pending")
  })

  it("cancels an appointment", async () => {
    const token = await login("user1", "123456")
    // First create an appointment, then cancel it
    const { body: created } = await request("/api/appointments", {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify({
        packageId: 2,
        appointmentDate: "2026-09-01",
        timeSlot: "10:00-12:00",
        hospital: "测试医院",
        address: "测试地址",
      }),
    })
    const aptId = created.data.id
    const { response, body } = await request(`/api/appointments/${aptId}/cancel`, {
      method: "PATCH",
      headers: authHeaders(token),
    })
    assert.equal(response.status, 200)
    assert.equal(body.data.status, "cancelled")
  })
})

describe("Orders", () => {
  it("returns user orders", async () => {
    const token = await login("user1", "123456")
    const { response, body } = await request("/api/orders", {
      headers: authHeaders(token),
    })
    assert.equal(response.status, 200)
    assert(Array.isArray(body.data))
  })
})

describe("Reports", () => {
  it("returns user reports", async () => {
    const token = await login("user1", "123456")
    const { response, body } = await request("/api/reports", {
      headers: authHeaders(token),
    })
    assert.equal(response.status, 200)
    assert(Array.isArray(body.data))
  })

  it("returns report detail", async () => {
    const token = await login("user1", "123456")
    const { response, body } = await request("/api/reports/1", {
      headers: authHeaders(token),
    })
    assert.equal(response.status, 200)
    assert.equal(body.data.reportNo, "XIXIN20250001")
    assert(Array.isArray(body.data.items))
  })

  it("returns 404 for non-existent report", async () => {
    const token = await login("user1", "123456")
    const { response } = await request("/api/reports/9999", {
      headers: authHeaders(token),
    })
    assert.equal(response.status, 404)
  })

  it("returns compare data", async () => {
    const token = await login("user1", "123456")
    const { response, body } = await request("/api/reports/compare", {
      headers: authHeaders(token),
    })
    assert.equal(response.status, 200)
    assert(Array.isArray(body.data.years))
    assert(Array.isArray(body.data.indicators))
  })
})

describe("Analysis", () => {
  it("returns dashboard stats", async () => {
    const token = await login("user1", "123456")
    const { response, body } = await request("/api/analysis/dashboard", {
      headers: authHeaders(token),
    })
    assert.equal(response.status, 200)
    assert.equal(typeof body.data.healthScore, "number")
    assert.equal(typeof body.data.pendingAppointments, "number")
  })

  it("returns radar data", async () => {
    const token = await login("user1", "123456")
    const { response, body } = await request("/api/analysis/radar", {
      headers: authHeaders(token),
    })
    assert.equal(response.status, 200)
    assert(Array.isArray(body.data))
  })

  it("returns abnormal analysis", async () => {
    const token = await login("user1", "123456")
    const { response, body } = await request("/api/analysis/abnormal", {
      headers: authHeaders(token),
    })
    assert.equal(response.status, 200)
    assert(Array.isArray(body.data))
  })
})

describe("404 Handling", () => {
  it("returns a structured 404 for unknown API routes", async () => {
    const { response, body } = await request("/api/not-found")
    assert.equal(response.status, 404)
    assert.deepEqual(body, { code: 404, message: "API not found", data: null })
  })
})
