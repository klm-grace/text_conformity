import axios from "axios";
import { Router } from "express";
import { analysisServiceConfig } from "../config/env";
import { TC_LogIntent } from "../types/logger.types";
import logger from "../utils/logger";

const router = Router();

/**
 * GET /api/settings
 * Fetch settings from analysis service
 */
router.get("/settings", async (req, res) => {
  try {
    const response = await axios.get(`${analysisServiceConfig.url}/settings`, {
      timeout: analysisServiceConfig.timeout,
    });
    res.json(response.data);
  } catch (error) {
    logger.error(TC_LogIntent.ERROR_HANDLER, "Failed to fetch settings from analysis service", error instanceof Error ? error : "Unknown error");
    res.status(500).json({
      success: false,
      error: "Failed to fetch settings",
    });
  }
});

export default router;
