import { NextFunction, Request, Response } from "express";
import { TC_LogIntent } from "../types/logger.types";
import logger from "../utils/logger";

/**
 * 404 Not Found handler
 */
export function notFoundHandler(req: Request, res: Response) {
  logger.warning(TC_LogIntent.ERROR_HANDLER, "Route not found", {
    method: req.method,
    path: req.path,
  });

  res.status(404).json({
    success: false,
    error: "Route not found",
  });
}

/**
 * Global error handler
 *
 * We do not pollute this with service-specific error handling for performance reasons.
 * Too many conditions and checks would degrade performance when handling errors.
 * Service-specific errors (axios, database, validation) are handled in their respective
 * services for faster results and better context.
 *
 * This handler only catches unexpected/unhandled errors.
 */
export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  logger.error(TC_LogIntent.ERROR_HANDLER, "Unhandled error", err, {
    path: req.path,
    method: req.method,
  });

  res.status(500).json({
    success: false,
    error: "Internal server error",
  });
}
