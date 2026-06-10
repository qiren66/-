export class AppError extends Error {
  public statusCode: number
  public code: number

  constructor(message: string, statusCode = 400, code?: number) {
    super(message)
    this.statusCode = statusCode
    this.code = code ?? statusCode
  }

  static notFound(message = "资源不存在") {
    return new AppError(message, 404)
  }

  static unauthorized(message = "未授权访问") {
    return new AppError(message, 401)
  }

  static forbidden(message = "无权访问") {
    return new AppError(message, 403)
  }

  static badRequest(message = "请求参数错误") {
    return new AppError(message, 400)
  }
}
