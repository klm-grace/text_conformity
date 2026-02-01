import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { AnalyzerService } from '../services/analyzer.service';
import { analyzeRequestSchema } from '../validators/analyze.validator';
import logger from '../utils/logger';
import { TC_LogIntent } from '../types/logger.types';

const router = Router();
const analyzerService = new AnalyzerService();

/**
 * POST /analyze
 * Analyze text and return conformity score
 */
router.post('/analyze', async (req: Request, res: Response): Promise<void> => {
  const startTime = Date.now();

  try {
    logger.info(TC_LogIntent.REQUEST_START, 'Received analyze request', {
      ip: req.ip,
      contentLength: req.body?.text?.length
    });

    // Validate request body
    const validatedData = analyzeRequestSchema.parse(req.body);

    // Perform analysis
    const result = analyzerService.analyze(validatedData.text);

    const duration = Date.now() - startTime;
    logger.info(TC_LogIntent.REQUEST_END, 'Analysis request successful', {
      score: result.score,
      duration: `${duration}ms`
    });

    const response: TC_AnalyzeResponse = {
      success: true,
      data: result,
    };

    res.status(200).json(response);
  } catch (error) {
    const duration = Date.now() - startTime;

    if (error instanceof z.ZodError) {
      logger.warning(TC_LogIntent.VALIDATION, 'Validation error', {
        errors: error.errors,
        duration: `${duration}ms`
      });

      const response: TC_ErrorResponse = {
        success: false,
        error: 'Validation error',
        details: error.errors,
      };

      res.status(400).json(response);
    } else {
      logger.error(TC_LogIntent.ERROR_HANDLER, 'Analysis error', error instanceof Error ? error : 'Unknown error', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        duration: `${duration}ms`
      });

      const response: TC_ErrorResponse = {
        success: false,
        error: 'Internal server error',
      };

      res.status(500).json(response);
    }
  }
});

export default router;
