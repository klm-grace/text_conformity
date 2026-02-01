import { Router } from 'express';
import { z } from 'zod';
import { LoggerService } from '../loggerService';
import { LogType, LogIntent } from '../types';

const router = Router();

const LogEntrySchema = z.object({
  type: z.nativeEnum(LogType),
  intent: z.nativeEnum(LogIntent),
  service: z.string(),
  flow: z.string().optional(),
  message: z.string(),
  data: z.record(z.unknown()).optional(),
  error: z.string().optional(),
});

/**
 * POST /log
 * Log a new entry
 */
export function createLogRoutes(logger: LoggerService) {
  router.post('/log', (req, res) => {
    try {
      const validated = LogEntrySchema.parse(req.body);

      logger.log({
        timestamp: new Date().toISOString(),
        ...validated,
      });

      res.status(200).json({ success: true });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Invalid log entry',
      });
    }
  });

  /**
   * GET /health
   * Health check endpoint
   */
  router.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'logger' });
  });

  /**
   * GET /logs/stream
   * SSE endpoint for log streaming
   */
  router.get('/logs/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Send recent logs immediately
    const recentLogs = logger.getRecentLogs(100);
    recentLogs.forEach(log => {
      res.write(`data: ${JSON.stringify(log)}\n\n`);
    });

    // Listen for new logs
    const onNewLog = (log: any) => {
      res.write(`data: ${JSON.stringify(log)}\n\n`);
    };

    logger.on('newLog', onNewLog);

    // Clean up on client disconnect
    req.on('close', () => {
      logger.removeListener('newLog', onNewLog);
    });
  });

  return router;
}
