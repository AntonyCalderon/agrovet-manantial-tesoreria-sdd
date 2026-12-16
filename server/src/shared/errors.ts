export class ApiError extends Error { constructor(public status: number, public code: string, message: string, public details?: Record<string,unknown>) { super(message); } }
export const bad = (message: string) => new ApiError(400,'BAD_REQUEST',message);
export const forbidden = () => new ApiError(403,'FORBIDDEN','Acceso denegado');
export const conflict = (message: string, details?: Record<string,unknown>, code='CONFLICT') => new ApiError(409,code,message,details);
export const invalid = (message: string) => new ApiError(422,'UNPROCESSABLE',message);
