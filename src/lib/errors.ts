export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const badRequest = (message: string, code = "VALIDATION_ERROR") =>
  new AppError(400, code, message);
export const unauthorized = (message = "Debe iniciar sesión") =>
  new AppError(401, "UNAUTHORIZED", message);
export const forbidden = (message = "No tiene permiso para esta operación") =>
  new AppError(403, "FORBIDDEN", message);
export const notFound = (message = "Recurso no encontrado") =>
  new AppError(404, "NOT_FOUND", message);
export const conflict = (message: string, code = "BUSINESS_RULE") =>
  new AppError(409, code, message);
