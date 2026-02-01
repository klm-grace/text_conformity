import { NextFunction, Request, Response } from "express";
import { TC_LogIntent } from "../types/logger.types";
import logger from "../utils/logger";

/**
 * Request logging middleware
 */
export function loggingMiddleware(req: Request, res: Response, next: NextFunction) {
  const requestStart = Date.now();

  logger.info(TC_LogIntent.REQUEST_START, `${req.method} ${req.path}`, {
    method: req.method,
    path: req.path,
    ip: req.ip,
  });

  res.on("finish", () => {
    const duration = Date.now() - requestStart;
    logger.info(TC_LogIntent.REQUEST_END, `${req.method} ${req.path} completed`, {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get("user-agent"),
    });
  });

  next();
}
