import { Response } from "express"

export function success(res: Response, data: unknown = null, message = "success", code = 200) {
  res.status(code).json({ code, message, data })
}

export function fail(res: Response, message = "error", code = 400, data: unknown = null) {
  res.status(code).json({ code, message, data })
}

export function paginated(res: Response, data: unknown, total: number, page: number, pageSize: number) {
  res.json({
    code: 200,
    message: "success",
    data,
    meta: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
  })
}
