/// <reference path="../../src/global.d.ts" />

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import axios from "axios";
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
    debug: vi.fn(),
    error: vi.fn(),
  },
}));

// Mock axios
vi.mock("axios");

describe("AnalysisApiService - Data Management", () => {
  let service: AnalysisApiService;
  let mockRepository: any;

  beforeEach(() => {
    mockRepository = {
      deleteAll: vi.fn(),
      createWithTimestamp: vi.fn(),
    };

    (AnalysisRepository as any).mockImplementation(() => mockRepository);

    service = new AnalysisApiService();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("deleteAll()", () => {
    it("should successfully delete all analyses", async () => {
      mockRepository.deleteAll.mockResolvedValue(undefined);

      await service.deleteAll();

      expect(mockRepository.deleteAll).toHaveBeenCalled();
    });

    it("should handle delete all errors", async () => {
      const error = new Error("Delete all failed");
      mockRepository.deleteAll.mockRejectedValue(error);

      await expect(service.deleteAll()).rejects.toThrow("Delete all failed");
    });

    it("should handle non-Error delete all errors", async () => {
      mockRepository.deleteAll.mockRejectedValue("String error");

      await expect(service.deleteAll()).rejects.toBe("String error");
    });
  });

  describe("resetData()", () => {
    it("should reset data with sample analyses", async () => {
      mockRepository.deleteAll.mockResolvedValue(undefined);
      mockRepository.createWithTimestamp.mockResolvedValue({
        id: "test-id",
        text: "Sample",
        score: 50,
        createdAt: new Date(),
      });

      await service.resetData();

      expect(mockRepository.deleteAll).toHaveBeenCalled();
      expect(mockRepository.createWithTimestamp).toHaveBeenCalled();
    });

    it("should handle reset errors", async () => {
      const error = new Error("Reset failed");
      mockRepository.deleteAll.mockRejectedValue(error);

      await expect(service.resetData()).rejects.toThrow("Reset failed");
    });

    it("should handle non-Error reset errors", async () => {
      mockRepository.deleteAll.mockRejectedValue("String error");

      await expect(service.resetData()).rejects.toBe("String error");
    });
  });
});
