import { Router } from "express";
import { AnalysisController } from "../controllers/analysis.controller";

const router = Router();
const controller = new AnalysisController();

/**
 * POST /api/analyze
 * Analyze text and return conformity score
 */
router.post("/analyze", controller.analyzeText);

/**
 * PUT /api/analyze/:id
 * Update analysis by ID (re-analyze text)
 */
router.put("/analyze/:id", controller.updateAnalysis);

/**
 * DELETE /api/analyze/:id
 * Delete analysis by ID
 */
router.delete("/analyze/:id", controller.deleteAnalysis);

/**
 * DELETE /api/analyze
 * Delete all analyses
 */
router.delete("/analyze", controller.deleteAllAnalyses);

/**
 * GET /api/history
 * Retrieve paginated analysis history
 */
router.get("/history", controller.getHistory);

/**
 * GET /api/stats
 * Get statistics (total count, average score, chart data)
 */
router.get("/stats", controller.getStats);

/**
 * GET /api/stats/stream
 * SSE endpoint for real-time updates
 */
router.get("/stats/stream", controller.statsStream);

/**
 * POST /api/reset
 * Reset data - delete all and reseed
 */
router.post("/reset", controller.resetData);

export default router;
