import { Request, Response, NextFunction } from "express"
import { ZodError } from "zod"
import { fail } from "../shared/utils/response"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ZodSchema = { parse: (data: any) => any }

export function validate(schema: ZodSchema, source: "body" | "query" | "params" = "body") {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = schema.parse(req[source])
      req[source] = parsed
      next()
    } catch (error) {
      if (error instanceof ZodError) {
        const messages = error.issues.map((e) => e.message).join("; ")
        return fail(res, `参数校验失败: ${messages}`)
      }
      return fail(res, "参数校验失败")
    }
  }
}
