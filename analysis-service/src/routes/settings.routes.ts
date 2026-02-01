import { Router, Request, Response } from 'express';
import { analysisConfig } from '../config/env';

const router = Router();

/**
 * GET /settings
 * Get analysis configuration settings
 */
router.get('/settings', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: analysisConfig,
  });
});

export default router;
