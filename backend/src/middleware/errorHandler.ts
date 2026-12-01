import { Request, Response, NextFunction } from 'express';

export interface ApiError extends Error {
  statusCode?: number;
  status?: number;
  code?: string;
}

export function errorHandler(
  err: ApiError,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  const candidateStatus = Number(err.statusCode ?? err.status);
  const statusCode = Number.isInteger(candidateStatus) && candidateStatus >= 400 && candidateStatus <= 599
    ? candidateStatus
    : 500;
  const code = err.code || (statusCode >= 500 ? 'INTERNAL_SERVER_ERROR' : 'REQUEST_ERROR');
  const message = statusCode >= 500
    ? 'An unexpected server error occurred. Please try again later.'
    : (err.message || 'The request could not be completed.');

  // Keep implementation details in server logs, never in production API responses.
  console.error(`[API Error] ${req.method} ${req.path} (${code}):`, err.stack || err.message);

  res.status(statusCode).json({
    success: false,
    error: { code, message }
  });
}
