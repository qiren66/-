import { config } from "./config/app"
import { initDataStore } from "./database/store"
import { createApp } from "./app"

function start() {
  initDataStore()

  const app = createApp()
  const server = app.listen(config.port, () => {
    console.log(`\nXixin Health API is running at http://localhost:${config.port}`)
    console.log("Demo accounts: admin / user1 / user2   password: 123456\n")
  })

  const shutdown = (signal: string) => {
    console.log(`${signal} received, shutting down HTTP server...`)
    server.close(() => process.exit(0))
  }

  process.on("SIGINT", () => shutdown("SIGINT"))
  process.on("SIGTERM", () => shutdown("SIGTERM"))
}

try {
  start()
} catch (error) {
  console.error("Failed to start server:", error)
  process.exit(1)
}
