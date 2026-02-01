/// <reference path="../../src/global.d.ts" />

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AnalysisApiService } from "../../src/services/analysis-api.service";
import { AnalysisRepository } from "../../src/repositories/analysis.repository";

// Mock env config
vi.mock("../../src/config/env", () => ({
  analysisServiceConfig: {
    url: "http://localhost:5002",
    timeout: 5000,
  },
  databaseConfig: {
    host: "localhost",
    port: 5432,
    username: "test",
    password: "test",
    database: "test",
  },
}));

// Mock database
vi.mock("../../src/config/database", () => ({
  AppDataSource: {
    getRepository: vi.fn(),
  },
}));

// Mock repository
vi.mock("../../src/repositories/analysis.repository");

// Mock logger
vi.mock("../../src/utils/logger", () => ({
  default: {
    info: vi.fn(),
    error: vi.fn(),
  },
}));

describe("AnalysisApiService - Statistics", () => {
  let service: AnalysisApiService;
  let mockRepository: any;

  beforeEach(() => {
    mockRepository = {
      getStats: vi.fn(),
    };

    (AnalysisRepository as any).mockImplementation(() => mockRepository);

    service = new AnalysisApiService();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("getStats()", () => {
    it("should successfully retrieve statistics", async () => {
      const mockStats = {
        total: 100,
        avgScore: 75,
        chartData: [
          { date: "2024-01-01", avgScore: 80, count: 10 },
          { date: "2024-01-02", avgScore: 70, count: 15 },
        ],
      };

      mockRepository.getStats.mockResolvedValue(mockStats);

      const result = await service.getStats();

      expect(mockRepository.getStats).toHaveBeenCalled();
      expect(result).toEqual(mockStats);
    });

    it("should handle stats errors", async () => {
      const error = new Error("Stats query failed");
      mockRepository.getStats.mockRejectedValue(error);

      await expect(service.getStats()).rejects.toThrow("Stats query failed");
    });

    it("should handle non-Error stats errors", async () => {
      mockRepository.getStats.mockRejectedValue("String error");

      await expect(service.getStats()).rejects.toBe("String error");
    });
  });
});
