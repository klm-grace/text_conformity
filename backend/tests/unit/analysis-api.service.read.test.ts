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

describe("AnalysisApiService - Read Operations", () => {
  let service: AnalysisApiService;
  let mockRepository: any;

  beforeEach(() => {
    mockRepository = {
      findAll: vi.fn(),
    };

    (AnalysisRepository as any).mockImplementation(() => mockRepository);

    service = new AnalysisApiService();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("getHistory()", () => {
    it("should successfully retrieve paginated history", async () => {
      const params: TC_PaginationParams = { page: 1, limit: 10 };
      const mockResult: TC_PaginatedResult<TC_Analysis> = {
        data: [
          {
            id: "1",
            text: "Sample 1",
            score: 70,
            createdAt: new Date(),
          },
          {
            id: "2",
            text: "Sample 2",
            score: 50,
            createdAt: new Date(),
          },
        ],
        pagination: {
          page: 1,
          limit: 10,
          total: 42,
          totalPages: 5,
        },
      };

      mockRepository.findAll.mockResolvedValue(mockResult);

      const result = await service.getHistory(params);

      expect(mockRepository.findAll).toHaveBeenCalledWith(params);
      expect(result).toEqual(mockResult);
      expect(result.data).toHaveLength(2);
      expect(result.pagination.total).toBe(42);
    });

    it("should handle empty history", async () => {
      const params: TC_PaginationParams = { page: 1, limit: 10 };
      const emptyResult: TC_PaginatedResult<TC_Analysis> = {
        data: [],
        pagination: {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
        },
      };

      mockRepository.findAll.mockResolvedValue(emptyResult);

      const result = await service.getHistory(params);

      expect(result.data).toHaveLength(0);
      expect(result.pagination.total).toBe(0);
    });

    it("should handle repository errors", async () => {
      const params: TC_PaginationParams = { page: 1, limit: 10 };
      const error = new Error("Database connection error");
      mockRepository.findAll.mockRejectedValue(error);

      await expect(service.getHistory(params)).rejects.toThrow("Database connection error");
    });

    it("should handle non-Error errors", async () => {
      const params: TC_PaginationParams = { page: 1, limit: 10 };
      mockRepository.findAll.mockRejectedValue("String error");

      await expect(service.getHistory(params)).rejects.toBe("String error");
    });
  });
});
