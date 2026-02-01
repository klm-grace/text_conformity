import { Request, Response } from 'express';
import { z } from 'zod';
import { AnalysisApiService } from '../services/analysis-api.service';
import { analyzeTextSchema, historyQuerySchema } from '../validators/analysis.validator';
import logger from '../utils/logger';
import { TC_LogIntent } from '../types/logger.types';

/**
 * Analysis Controller
 * Handles HTTP requests for text analysis operations
 */
export class AnalysisController {
  private service: AnalysisApiService;
  private sseClients: Set<Response> = new Set();

  constructor() {
    this.service = new AnalysisApiService();
  }

  /**
   * Handle controller errors and send appropriate HTTP response
   */
  private handleError(
    error: unknown,
    res: Response,
    requestId: string,
    duration: number,
    operation: string,
  ): void {
    if (error instanceof z.ZodError) {
      logger.warning(TC_LogIntent.VALIDATION, `Validation error in ${operation}`, {
        requestId,
        errors: error.errors,
        duration: `${duration}ms`,
      });

      res.status(400).json({
        success: false,
        error: 'Validation error',
        details: error.errors,
      });
    } else if (error instanceof Error) {
      logger.error(TC_LogIntent.ERROR_HANDLER, `Error in ${operation}`, error, {
        requestId,
        duration: `${duration}ms`,
      });

      res.status(500).json({
        success: false,
        error: error.message,
      });
    } else {
      logger.error(TC_LogIntent.ERROR_HANDLER, `Unknown error in ${operation}`, 'Unknown error', {
        requestId,
        duration: `${duration}ms`,
      });

      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  /**
   * POST /api/analyze
   * Analyze text and return conformity score
   */
  analyzeText = async (req: Request, res: Response): Promise<void> => {
    const startTime = Date.now();
    const requestId = Math.random().toString(36).substring(7);

    try {
      logger.info(TC_LogIntent.REQUEST_START, 'Received analyze request', {
        requestId,
        ip: req.ip,
        userAgent: req.get('user-agent'),
      });

      // Validate request body
      const validatedData = analyzeTextSchema.parse(req.body);

      // Perform analysis
      const analysis = await this.service.analyzeText(validatedData.text);

      const duration = Date.now() - startTime;
      logger.info(TC_LogIntent.REQUEST_END, 'Analyze request completed successfully', {
        requestId,
        analysisId: analysis.id,
        score: analysis.score,
        duration: `${duration}ms`,
      });

      const response: TC_AnalyzeResponse = {
        success: true,
        data: analysis,
      };

      res.status(201).json(response);

      // Broadcast stats update
      await this.broadcastStatsUpdate(analysis.id);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.handleError(error, res, requestId, duration, 'analyze request');
    }
  };

  /**
   * GET /api/history
   * Retrieve paginated analysis history
   */
  getHistory = async (req: Request, res: Response): Promise<void> => {
    const startTime = Date.now();
    const requestId = Math.random().toString(36).substring(7);

    try {
      logger.info(TC_LogIntent.REQUEST_START, 'Received history request', {
        requestId,
        query: req.query,
        ip: req.ip,
      });

      // Validate query parameters
      const validatedQuery = historyQuerySchema.parse(req.query);

      // Retrieve history
      const result = await this.service.getHistory(validatedQuery);

      const duration = Date.now() - startTime;
      logger.info(TC_LogIntent.REQUEST_END, 'History request completed successfully', {
        requestId,
        page: result.pagination.page,
        returned: result.data.length,
        total: result.pagination.total,
        duration: `${duration}ms`,
      });

      const response: TC_HistoryResponse = {
        success: true,
        data: result.data,
        pagination: result.pagination,
      };

      res.status(200).json(response);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.handleError(error, res, requestId, duration, 'history request');
    }
  };

  /**
   * GET /api/stats
   * Get statistics (total analyses, average score)
   */
  getStats = async (req: Request, res: Response): Promise<void> => {
    const startTime = Date.now();
    const requestId = Math.random().toString(36).substring(7);

    try {
      logger.info(TC_LogIntent.REQUEST_START, 'Received stats request', { requestId });

      const stats = await this.service.getStats();

      const duration = Date.now() - startTime;
      logger.info(TC_LogIntent.REQUEST_END, 'Stats request completed', {
        requestId,
        stats,
        duration: `${duration}ms`,
      });

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      const duration = Date.now() - startTime;
      this.handleError(error, res, requestId, duration, 'stats request');
    }
  };


  /**
   * GET /api/stats/stream
   * SSE endpoint for real-time stats updates
   */
  statsStream = (req: Request, res: Response): void => {
    const requestId = Math.random().toString(36).substring(7);

    logger.info(TC_LogIntent.REQUEST_START, 'Client connected to stats stream', {
      requestId,
      ip: req.ip,
    });

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    // Add client to set
    this.sseClients.add(res);

    // Send initial connection event
    res.write('data: {"type":"connected"}\n\n');

    // Remove client on close
    req.on('close', () => {
      logger.info(TC_LogIntent.REQUEST_END, 'Client disconnected from stats stream', { requestId });
      this.sseClients.delete(res);
    });
  };

  /**
   * Broadcast stats update to all SSE clients
   */
  private async broadcastStatsUpdate(analysisId?: string): Promise<void> {
    if (this.sseClients.size === 0) return;

    try {
      const stats = await this.service.getStats();

      const event = {
        type: 'stats-update',
        data: stats,
      };

      const message = `data: ${JSON.stringify(event)}\n\n`;

      this.sseClients.forEach((client) => {
        try {
          client.write(message);
        } catch (error) {
          logger.error(TC_LogIntent.ERROR_HANDLER, 'Error sending SSE message', error instanceof Error ? error : 'Unknown error');
          this.sseClients.delete(client);
        }
      });

      logger.info(TC_LogIntent.SERVICE_RESPONSE, 'Broadcasted stats update to SSE clients', {
        clientCount: this.sseClients.size,
        ...(analysisId && { analysisId }),
      });
    } catch (error) {
      logger.error(TC_LogIntent.ERROR_HANDLER, 'Error broadcasting update', error instanceof Error ? error : 'Unknown error');
    }
  }

  /**
   * PUT /api/history/:id
   * Update analysis by ID
   */
  updateAnalysis = async (req: Request, res: Response): Promise<void> => {
    const startTime = Date.now();
    const requestId = Math.random().toString(36).substring(7);

    try {
      const { id } = req.params;

      logger.info(TC_LogIntent.REQUEST_START, 'Received update analysis request', { requestId, id });

      // Validate request body
      const validatedData = analyzeTextSchema.parse(req.body);

      // Update analysis
      const analysis = await this.service.updateAnalysis(id, validatedData.text);

      const duration = Date.now() - startTime;
      logger.info(TC_LogIntent.REQUEST_END, 'Update analysis request completed successfully', {
        requestId,
        id,
        score: analysis.score,
        duration: `${duration}ms`,
      });

      const response: TC_AnalyzeResponse = {
        success: true,
        data: analysis,
      };

      res.status(200).json(response);

      // Broadcast stats update
      await this.broadcastStatsUpdate(analysis.id);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.handleError(error, res, requestId, duration, 'update analysis request');
    }
  };

  /**
   * DELETE /api/history/:id
   * Delete analysis by ID
   */
  deleteAnalysis = async (req: Request, res: Response): Promise<void> => {
    const startTime = Date.now();
    const requestId = Math.random().toString(36).substring(7);

    try {
      const { id } = req.params;

      logger.info(TC_LogIntent.REQUEST_START, 'Received delete analysis request', { requestId, id });

      await this.service.deleteById(id);

      const duration = Date.now() - startTime;
      logger.info(TC_LogIntent.REQUEST_END, 'Delete analysis request completed', {
        requestId,
        id,
        duration: `${duration}ms`,
      });

      res.status(200).json({
        success: true,
        message: 'Analysis deleted successfully',
      });

      // Broadcast stats update after deletion
      await this.broadcastStatsUpdate();
    } catch (error) {
      const duration = Date.now() - startTime;
      this.handleError(error, res, requestId, duration, 'delete analysis request');
    }
  };

  /**
   * DELETE /api/history
   * Delete all analyses
   */
  deleteAllAnalyses = async (req: Request, res: Response): Promise<void> => {
    const startTime = Date.now();
    const requestId = Math.random().toString(36).substring(7);

    try {
      logger.info(TC_LogIntent.REQUEST_START, 'Received delete all analyses request', { requestId });

      await this.service.deleteAll();

      const duration = Date.now() - startTime;
      logger.info(TC_LogIntent.REQUEST_END, 'Delete all analyses request completed', {
        requestId,
        duration: `${duration}ms`,
      });

      res.status(200).json({
        success: true,
        message: 'All analyses deleted successfully',
      });

      // Broadcast stats update after deletion
      await this.broadcastStatsUpdate();
    } catch (error) {
      const duration = Date.now() - startTime;
      this.handleError(error, res, requestId, duration, 'delete all analyses request');
    }
  };

  /**
   * POST /api/reset
   * Reset data - delete and reseed
   */
  resetData = async (req: Request, res: Response): Promise<void> => {
    const startTime = Date.now();
    const requestId = Math.random().toString(36).substring(7);

    try {
      logger.info(TC_LogIntent.REQUEST_START, 'Received reset data request', { requestId });

      await this.service.resetData();

      const duration = Date.now() - startTime;
      logger.info(TC_LogIntent.REQUEST_END, 'Reset data request completed', {
        requestId,
        duration: `${duration}ms`,
      });

      res.status(200).json({
        success: true,
        message: 'Données réinitialisées avec succès',
      });
    } catch (error) {
      const duration = Date.now() - startTime;
      this.handleError(error, res, requestId, duration, 'reset data request');
    }
  };
}
