import { Repository } from "typeorm";
import { AppDataSource } from "../config/database";
import { Analysis } from "../models/analysis.model";
import { sampleAnalyses } from "../seed/sample-data";
import { TC_LogIntent } from "../types/logger.types";
import logger from "../utils/logger";

/**
 * Analysis Repository
 * Handles database operations for Analysis entities
 */
export class AnalysisRepository {
  private repository: Repository<Analysis>;

  constructor() {
    this.repository = AppDataSource.getRepository(Analysis);
  }

  /**
   * Create and save a new analysis
   */
  async create(text: string, score: number): Promise<TC_Analysis> {
    try {
      const analysis = this.repository.create({ text, score });
      const saved = await this.repository.save(analysis);

      logger.debug(TC_LogIntent.DATABASE_QUERY, "Analysis created", {
        id: saved.id,
        score: saved.score,
        textLength: text.length,
      });

      return saved;
    } catch (error) {
      logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Failed to create analysis",
        error instanceof Error ? error : "Unknown error",
      );
      throw error;
    }
  }

  /**
   * Create and save a new analysis with custom timestamp (for seeding)
   */
  async createWithTimestamp(text: string, score: number, createdAt: Date): Promise<TC_Analysis> {
    try {
      const analysis = this.repository.create({ text, score, createdAt });
      const saved = await this.repository.save(analysis);

      logger.debug(TC_LogIntent.DATABASE_QUERY, "Analysis created with custom timestamp", {
        id: saved.id,
        score: saved.score,
        textLength: text.length,
        createdAt: saved.createdAt,
      });

      return saved;
    } catch (error) {
      logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Failed to create analysis",
        error instanceof Error ? error : "Unknown error",
        {
          error: error instanceof Error ? error.message : "Unknown error",
        },
      );
      throw error;
    }
  }

  /**
   * Find all analyses with pagination
   */
  async findAll(params: TC_PaginationParams): Promise<TC_PaginatedResult<TC_Analysis>> {
    try {
      const { page, limit } = params;
      const skip = (page - 1) * limit;

      const [data, total] = await this.repository.findAndCount({
        order: { createdAt: "DESC" },
        skip,
        take: limit,
      });

      const totalPages = Math.ceil(total / limit);

      logger.debug(TC_LogIntent.DATABASE_QUERY, "Analyses retrieved", {
        page,
        limit,
        total,
        returned: data.length,
      });

      return {
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      };
    } catch (error) {
      logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Failed to retrieve analyses",
        error instanceof Error ? error : "Unknown error",
        {
          error: error instanceof Error ? error.message : "Unknown error",
        },
      );
      throw error;
    }
  }

  /**
   * Find analysis by ID
   */
  async findById(id: string): Promise<TC_Analysis | null> {
    try {
      return await this.repository.findOneBy({ id });
    } catch (error) {
      logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Failed to find analysis by ID",
        error instanceof Error ? error : "Unknown error",
        {
          id,
          error: error instanceof Error ? error.message : "Unknown error",
        },
      );
      throw error;
    }
  }

  /**
   * Count total analyses
   */
  async count(): Promise<number> {
    try {
      return await this.repository.count();
    } catch (error) {
      logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Failed to count analyses",
        error instanceof Error ? error : "Unknown error",
        {
          error: error instanceof Error ? error.message : "Unknown error",
        },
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
      // Get total and average
      const statsResult = await this.repository
        .createQueryBuilder("analysis")
        .select("COUNT(*)", "total")
        .addSelect("ROUND(AVG(analysis.score))", "avgScore")
        .getRawOne();

      // Get chart data (last 30 days, grouped by date)
      const chartResults = await this.repository
        .createQueryBuilder("analysis")
        .select("DATE(analysis.created_at)", "date")
        .addSelect("ROUND(AVG(analysis.score))", "avgScore")
        .addSelect("COUNT(*)", "count")
        .where("analysis.created_at >= NOW() - INTERVAL '30 days'")
        .groupBy("DATE(analysis.created_at)")
        .orderBy("DATE(analysis.created_at)", "ASC")
        .getRawMany();

      return {
        total: parseInt(statsResult.total) || 0,
        avgScore: parseInt(statsResult.avgScore) || 0,
        chartData: chartResults.map((r) => ({
          date: r.date,
          avgScore: parseInt(r.avgScore) || 0,
          count: parseInt(r.count) || 0,
        })),
      };
    } catch (error) {
      logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Failed to get stats",
        error instanceof Error ? error : "Unknown error",
        {
          error: error instanceof Error ? error.message : "Unknown error",
        },
      );
      throw error;
    }
  }

  /**
   * Update analysis by ID
   */
  async update(id: string, text: string, score: number): Promise<TC_Analysis | null> {
    try {
      await this.repository.update({ id }, { text, score });
      const updated = await this.repository.findOneBy({ id });

      if (updated) {
        logger.debug(TC_LogIntent.DATABASE_QUERY, "Analysis updated", {
          id,
          score,
          textLength: text.length,
        });
      }

      return updated;
    } catch (error) {
      logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Failed to update analysis",
        error instanceof Error ? error : "Unknown error",
        {
          id,
          error: error instanceof Error ? error.message : "Unknown error",
        },
      );
      throw error;
    }
  }

  /**
   * Delete analysis by ID
   */
  async deleteById(id: string): Promise<void> {
    try {
      await this.repository.delete({ id });
      logger.debug(TC_LogIntent.DATABASE_QUERY, "Analysis deleted", { id });
    } catch (error) {
      logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Failed to delete analysis",
        error instanceof Error ? error : "Unknown error",
        {
          id,
          error: error instanceof Error ? error.message : "Unknown error",
        },
      );
      throw error;
    }
  }

  /**
   * Delete all analyses
   */
  async deleteAll(): Promise<void> {
    try {
      await this.repository.clear();
      logger.debug(TC_LogIntent.DATABASE_QUERY, "All analyses deleted");
    } catch (error) {
      logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Failed to delete all analyses",
        error instanceof Error ? error : "Unknown error",
        {
          error: error instanceof Error ? error.message : "Unknown error",
        },
      );
      throw error;
    }
  }

  /**
   * Initial seed - called on first startup
   */
  async initialSeed(): Promise<void> {
    try {
      // Check if data already exists
      const count = await this.repository.count();
      if (count > 0) {
        logger.info(TC_LogIntent.DATABASE_QUERY, "Data already exists, skipping initial seed", { count });
        return;
      }

      const analyses: Analysis[] = [];

      // Use seed data (timestamps already calculated)
      for (const seedItem of sampleAnalyses) {
        const analysis = this.repository.create({
          text: seedItem.text,
          score: seedItem.score,
          createdAt: seedItem.createdAt,
        });

        analyses.push(analysis);
      }

      await this.repository.save(analyses);

      logger.info(TC_LogIntent.DATABASE_QUERY, `Initial seed completed with ${sampleAnalyses.length} analyses`);
    } catch (error) {
      logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Failed to perform initial seed",
        error instanceof Error ? error : "Unknown error",
        {
          error: error instanceof Error ? error.message : "Unknown error",
        },
      );
      throw error;
    }
  }

  /**
   * Reset data - delete all and reseed
   */
  async resetData(): Promise<void> {
    try {
      // Delete all existing data
      await this.repository.clear();

      const analyses: Analysis[] = [];

      // Use seed data (timestamps already calculated)
      for (const seedItem of sampleAnalyses) {
        const analysis = this.repository.create({
          text: seedItem.text,
          score: seedItem.score,
          createdAt: seedItem.createdAt,
        });

        analyses.push(analysis);
      }

      await this.repository.save(analyses);

      logger.info(TC_LogIntent.DATABASE_QUERY, `Reset data with ${sampleAnalyses.length} analyses`);
    } catch (error) {
      logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Failed to reset data",
        error instanceof Error ? error : "Unknown error",
        {
          error: error instanceof Error ? error.message : "Unknown error",
        },
      );
      throw error;
    }
  }
}
