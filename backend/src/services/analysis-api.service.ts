import axios, { AxiosError } from "axios";
import { analysisServiceConfig } from "../config/env";
import { AnalysisRepository } from "../repositories/analysis.repository";
import { sampleAnalyses } from "../seed/sample-data";
import { TC_LogIntent } from "../types/logger.types";
import logger from "../utils/logger";

/**
 * Analysis API Service
 * Business logic for text analysis operations
 */
export class AnalysisApiService {
  private repository: AnalysisRepository;
  private analysisServiceUrl: string;
  private timeout: number;

  constructor() {
    this.repository = new AnalysisRepository();
    this.analysisServiceUrl = analysisServiceConfig.url;
    this.timeout = analysisServiceConfig.timeout;

    logger.info(TC_LogIntent.STARTUP, "AnalysisApiService initialized", {
      analysisServiceUrl: this.analysisServiceUrl,
      timeout: this.timeout,
    });
  }

  /**
   * Handle errors from analysis service axios calls
   */
  private handleAnalysisServiceError(error: unknown, startTime: number): never {
    const duration = Date.now() - startTime;

    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;

      if (axiosError.code === "ECONNREFUSED") {
        logger.error(
          TC_LogIntent.ERROR_HANDLER,
          "Analysis service connection refused",
          axiosError,
          {
            url: this.analysisServiceUrl,
            duration: `${duration}ms`,
          },
          "backend => analysis",
        );
        throw new Error("Analysis service is unavailable");
      }

      if (axiosError.code === "ETIMEDOUT" || axiosError.code === "ECONNABORTED") {
        logger.error(
          TC_LogIntent.ERROR_HANDLER,
          "Analysis service timeout",
          axiosError,
          {
            timeout: this.timeout,
            duration: `${duration}ms`,
          },
          "backend => analysis",
        );
        throw new Error("Analysis service request timed out");
      }

      if (axiosError.response) {
        logger.error(
          TC_LogIntent.ERROR_HANDLER,
          "Analysis service returned error",
          axiosError,
          {
            status: axiosError.response.status,
            data: axiosError.response.data,
            duration: `${duration}ms`,
          },
          "analysis => backend",
        );
        throw new Error("Analysis service returned an error");
      }

      logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Analysis service request failed",
        axiosError,
        {
          duration: `${duration}ms`,
        },
        "backend => analysis",
      );
      throw new Error("Failed to communicate with analysis service");
    }

    logger.error(
      TC_LogIntent.ERROR_HANDLER,
      "Unexpected error during analysis",
      error instanceof Error ? error : "Unknown error",
      {
        duration: `${duration}ms`,
      },
    );
    throw error;
  }

  /**
   * Analyze text by calling analysis microservice and storing result
   */
  async analyzeText(text: string): Promise<TC_Analysis> {
    const startTime = Date.now();

    try {
      logger.info(
        TC_LogIntent.SERVICE_CALL,
        "Calling analysis microservice",
        {
          textLength: text.length,
        },
        "backend => analysis",
      );

      // Call analysis microservice
      const response = await axios.post<TC_AnalysisServiceResponse>(
        `${this.analysisServiceUrl}/analyze`,
        { text },
        {
          timeout: this.timeout,
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      const duration = Date.now() - startTime;

      if (!response.data.success) {
        throw new Error("Analysis service returned unsuccessful response");
      }

      const { score, parsedText } = response.data.data;

      logger.info(
        TC_LogIntent.SERVICE_RESPONSE,
        "Analysis service responded successfully",
        {
          score,
          duration: `${duration}ms`,
        },
        "analysis => backend",
      );

      // Store result in database
      const analysis = await this.repository.create(text, score);

      logger.info(TC_LogIntent.DATABASE_QUERY, "Analysis stored in database", {
        id: analysis.id,
        score: analysis.score,
      });

      // Attach parsedText from analysis service (not persisted in DB)
      return {
        ...analysis,
        parsedText,
      };
    } catch (error) {
      this.handleAnalysisServiceError(error, startTime);
    }
  }

  /**
   * Update analysis by ID - re-analyze text and update database
   */
  async updateAnalysis(id: string, text: string): Promise<TC_Analysis> {
    const startTime = Date.now();

    try {
      // Check if analysis exists
      const existing = await this.repository.findById(id);
      if (!existing) {
        throw new Error("Analysis not found");
      }

      logger.info(
        TC_LogIntent.SERVICE_CALL,
        "Re-analyzing text for update",
        {
          id,
          textLength: text.length,
        },
        "backend => analysis",
      );

      // Call analysis microservice
      const response = await axios.post<TC_AnalysisServiceResponse>(
        `${this.analysisServiceUrl}/analyze`,
        { text },
        {
          timeout: this.timeout,
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      const duration = Date.now() - startTime;

      if (!response.data.success) {
        throw new Error("Analysis service returned unsuccessful response");
      }

      const { score, parsedText } = response.data.data;

      logger.info(
        TC_LogIntent.SERVICE_RESPONSE,
        "Re-analysis completed successfully",
        {
          score,
          duration: `${duration}ms`,
        },
        "analysis => backend",
      );

      // Update in database
      const updated = await this.repository.update(id, text, score);

      if (!updated) {
        throw new Error("Failed to update analysis in database");
      }

      logger.info(TC_LogIntent.DATABASE_QUERY, "Analysis updated in database", {
        id: updated.id,
        score: updated.score,
      });

      // Attach parsedText from analysis service (not persisted in DB)
      return {
        ...updated,
        parsedText,
      };
    } catch (error) {
      this.handleAnalysisServiceError(error, startTime);
    }
  }

  /**
   * Get paginated analysis history
   */
  async getHistory(params: TC_PaginationParams): Promise<TC_PaginatedResult<TC_Analysis>> {
    try {
      logger.info(TC_LogIntent.DATABASE_QUERY, "Retrieving analysis history", {
        page: params.page,
        limit: params.limit,
      });

      const result = await this.repository.findAll(params);

      logger.info(TC_LogIntent.DATABASE_QUERY, "History retrieved successfully", {
        page: result.pagination.page,
        returned: result.data.length,
        total: result.pagination.total,
      });

      return result;
    } catch (error) {
      logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Failed to retrieve history",
        error instanceof Error ? error : "Unknown error",
      );
      throw error;
    }
  }

  /**
   * Get statistics (total count, average score, chart data)
   */
  async getStats(): Promise<{
    total: number;
    avgScore: number;
    chartData: Array<{ date: string; avgScore: number; count: number }>;
  }> {
    try {
      logger.info(TC_LogIntent.DATABASE_QUERY, "Retrieving stats");

      const stats = await this.repository.getStats();

      logger.info(TC_LogIntent.DATABASE_QUERY, "Stats retrieved successfully", {
        total: stats.total,
        avgScore: stats.avgScore,
        chartDataCount: stats.chartData.length,
      });

      return stats;
    } catch (error) {
      logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Failed to retrieve stats",
        error instanceof Error ? error : "Unknown error",
      );
      throw error;
    }
  }

  /**
   * Delete analysis by ID
   */
  async deleteById(id: string): Promise<void> {
    try {
      logger.info(TC_LogIntent.DATABASE_QUERY, "Deleting analysis", { id });

      await this.repository.deleteById(id);

      logger.info(TC_LogIntent.DATABASE_QUERY, "Analysis deleted successfully", { id });
    } catch (error) {
      logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Failed to delete analysis",
        error instanceof Error ? error : "Unknown error",
        { id },
      );
      throw error;
    }
  }

  /**
   * Delete all analyses
   */
  async deleteAll(): Promise<void> {
    try {
      logger.info(TC_LogIntent.DATABASE_QUERY, "Deleting all analyses");

      await this.repository.deleteAll();

      logger.info(TC_LogIntent.DATABASE_QUERY, "All analyses deleted successfully");
    } catch (error) {
      logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Failed to delete all analyses",
        error instanceof Error ? error : "Unknown error",
      );
      throw error;
    }
  }

  /**
   * Reset data - reseed with pre-calculated scores
   */
  async resetData(): Promise<void> {
    try {
      logger.info(TC_LogIntent.DATABASE_QUERY, "Resetting data with pre-calculated accurate scores");

      // Delete all existing data
      await this.repository.deleteAll();

      let savedCount = 0;

      // Use pre-shuffled sample data with accurate scores and timestamps
      for (const sample of sampleAnalyses) {
        // Save with accurate pre-calculated score and timestamp
        await this.repository.createWithTimestamp(sample.text, sample.score, sample.createdAt);
        savedCount++;

        if (savedCount % 10 === 0) {
          logger.debug(TC_LogIntent.DATABASE_QUERY, `Seeded ${savedCount}/${sampleAnalyses.length} analyses`);
        }
      }

      logger.info(
        TC_LogIntent.DATABASE_QUERY,
        `Data reset successfully with ${savedCount} analyses using accurate scores`,
      );
    } catch (error) {
      logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Failed to reset data",
        error instanceof Error ? error : "Unknown error",
      );
      throw error;
    }
  }
}
