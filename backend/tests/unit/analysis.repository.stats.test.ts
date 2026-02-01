/// <reference path="../../src/global.d.ts" />

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AnalysisRepository } from "../../src/repositories/analysis.repository";
import { AppDataSource } from "../../src/config/database";

// Mock TypeORM
vi.mock("../../src/config/database", () => ({
  AppDataSource: {
    getRepository: vi.fn(),
  },
}));

// Mock logger
vi.mock("../../src/utils/logger", () => ({
  default: {
    debug: vi.fn(),
    error: vi.fn(),
  },
}));

describe("AnalysisRepository - Statistics", () => {
  let repository: AnalysisRepository;
  let mockTypeOrmRepository: any;
  let mockQueryBuilder: any;

  beforeEach(() => {
    mockQueryBuilder = {
      select: vi.fn().mockReturnThis(),
      addSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      groupBy: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      getRawOne: vi.fn(),
      getRawMany: vi.fn(),
    };

    mockTypeOrmRepository = {
      createQueryBuilder: vi.fn().mockReturnValue(mockQueryBuilder),
    } as any;

    (AppDataSource.getRepository as any).mockReturnValue(mockTypeOrmRepository);

    repository = new AnalysisRepository();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("getStats()", () => {
    it("should return statistics with chart data", async () => {
      const statsResult = { total: "100", avgScore: "75" };
      const chartResults = [
        { date: "2024-01-01", avgScore: "80", count: "10" },
        { date: "2024-01-02", avgScore: "70", count: "15" },
      ];

      mockQueryBuilder.getRawOne.mockResolvedValue(statsResult);
      mockQueryBuilder.getRawMany.mockResolvedValue(chartResults);

      const result = await repository.getStats();

      expect(result.total).toBe(100);
      expect(result.avgScore).toBe(75);
      expect(result.chartData).toHaveLength(2);
      expect(result.chartData[0]).toEqual({
        date: "2024-01-01",
        avgScore: 80,
        count: 10,
      });
    });

    it("should handle empty database", async () => {
      mockQueryBuilder.getRawOne.mockResolvedValue({ total: "0", avgScore: null });
      mockQueryBuilder.getRawMany.mockResolvedValue([]);

      const result = await repository.getStats();

      expect(result.total).toBe(0);
      expect(result.avgScore).toBe(0);
      expect(result.chartData).toEqual([]);
    });

    it("should handle query errors", async () => {
      const error = new Error("Stats query error");
      mockQueryBuilder.getRawOne.mockRejectedValue(error);

      await expect(repository.getStats()).rejects.toThrow("Stats query error");
    });

    it("should handle non-Error query errors", async () => {
      mockQueryBuilder.getRawOne.mockRejectedValue("String error");

      await expect(repository.getStats()).rejects.toBe("String error");
    });

    it("should handle invalid numeric values", async () => {
      const statsResult = { total: "100", avgScore: "75" };
      const chartResults = [
        { date: "2024-01-01", avgScore: "not-a-number", count: "invalid" },
      ];

      mockQueryBuilder.getRawOne.mockResolvedValue(statsResult);
      mockQueryBuilder.getRawMany.mockResolvedValue(chartResults);

      const result = await repository.getStats();

      expect(result.chartData[0].avgScore).toBe(0);
      expect(result.chartData[0].count).toBe(0);
    });
  });
});
