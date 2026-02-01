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

describe("AnalysisApiService - Delete Operations", () => {
  let service: AnalysisApiService;
  let mockRepository: any;

  beforeEach(() => {
    mockRepository = {
      deleteById: vi.fn(),
    };

    (AnalysisRepository as any).mockImplementation(() => mockRepository);

    service = new AnalysisApiService();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("deleteById()", () => {
    it("should successfully delete analysis by ID", async () => {
      const id = "test-id";
      mockRepository.deleteById.mockResolvedValue(undefined);

      await service.deleteById(id);

      expect(mockRepository.deleteById).toHaveBeenCalledWith(id);
    });

    it("should handle delete errors", async () => {
      const error = new Error("Delete failed");
      mockRepository.deleteById.mockRejectedValue(error);

      await expect(service.deleteById("test-id")).rejects.toThrow("Delete failed");
    });

    it("should handle non-Error delete errors", async () => {
      mockRepository.deleteById.mockRejectedValue("String error");

      await expect(service.deleteById("test-id")).rejects.toBe("String error");
    });
  });
});
