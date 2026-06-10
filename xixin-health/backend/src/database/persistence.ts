import * as fs from "fs"
import * as path from "path"

export const DATA_DIR = path.resolve(__dirname, "../../data")

// 确保 data 目录存在
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

export function loadJSON<T>(filename: string, defaultData: T): T {
  const filepath = path.join(DATA_DIR, filename)
  if (!fs.existsSync(filepath)) {
    saveJSON(filename, defaultData)
    return defaultData
  }

  try {
    return JSON.parse(fs.readFileSync(filepath, "utf-8"))
  } catch (error) {
    throw new Error(`Failed to read data file ${filepath}: ${(error as Error).message}`)
  }
}

export function saveJSON(filename: string, data: unknown) {
  const filepath = path.join(DATA_DIR, filename)
  const tempPath = `${filepath}.tmp`
  try {
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), "utf-8")
    fs.renameSync(tempPath, filepath)
  } catch (error) {
    console.error(`Failed to save ${filename}:`, (error as Error).message)
    try { if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath) } catch { /* ignore */ }
  }
}
