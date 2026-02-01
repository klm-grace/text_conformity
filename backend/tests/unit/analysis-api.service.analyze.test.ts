/// <reference path="../../src/global.d.ts" />

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import axios, { AxiosError } from "axios";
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

// Mock axios
vi.mock("axios");

describe("AnalysisApiService - Analyze Text", () => {
  let service: AnalysisApiService;
  let mockRepository: any;

  beforeEach(() => {
    mockRepository = {
      create: vi.fn(),
    };

    (AnalysisRepository as any).mockImplementation(() => mockRepository);

    service = new AnalysisApiService();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("analyzeText()", () => {
    it("should successfully analyze text and store result", async () => {
      const text = "Sample text";
      const score = 75;
      const parsedText = [{ text: "Sample text", isForbidden: false }];
      const mockAnalysis: TC_Analysis = {
        id: "test-id",
        text,
        score,
        createdAt: new Date(),
      };

      (axios.post as any).mockResolvedValue({
        data: {
          success: true,
          data: {
            score,
            parsedText,
            details: { baseScore: 50, lengthBonus: 25, forbiddenWordsFound: [], totalPenalty: 0 },
          },
        },
      });

      mockRepository.create.mockResolvedValue(mockAnalysis);

      const result = await service.analyzeText(text);

      expect(axios.post).toHaveBeenCalled();
      expect(mockRepository.create).toHaveBeenCalledWith(text, score);
      expect(result).toEqual({ ...mockAnalysis, parsedText });
    });

    it("should handle connection refused error", async () => {
      const error = new Error("Connection refused") as AxiosError;
      error.code = "ECONNREFUSED";
      error.isAxiosError = true;

      (axios.post as any).mockRejectedValue(error);
      (axios.isAxiosError as any).mockReturnValue(true);

      await expect(service.analyzeText("Test")).rejects.toThrow(
        "Analysis service is unavailable",
      );
    });

    it("should handle timeout error", async () => {
      const error = new Error("Timeout") as AxiosError;
      error.code = "ETIMEDOUT";
      error.isAxiosError = true;

      (axios.post as any).mockRejectedValue(error);
      (axios.isAxiosError as any).mockReturnValue(true);

      await expect(service.analyzeText("Test")).rejects.toThrow(
        "Analysis service request timed out",
      );
    });

    it("should handle abort error", async () => {
      const error = new Error("Aborted") as AxiosError;
      error.code = "ECONNABORTED";
      error.isAxiosError = true;

      (axios.post as any).mockRejectedValue(error);
      (axios.isAxiosError as any).mockReturnValue(true);

      await expect(service.analyzeText("Test")).rejects.toThrow(
        "Analysis service request timed out",
      );
    });

    it("should handle HTTP error responses", async () => {
      const error: any = new Error("Request failed");
      error.isAxiosError = true;
      error.response = {
        status: 500,
        data: { error: "Internal server error" },
      };

      (axios.post as any).mockRejectedValue(error);
      (axios.isAxiosError as any).mockReturnValue(true);

      await expect(service.analyzeText("Test")).rejects.toThrow(
        "Analysis service returned an error",
      );
    });

    it("should handle network errors", async () => {
      const error: any = new Error("Network error");
      error.isAxiosError = true;

      (axios.post as any).mockRejectedValue(error);
      (axios.isAxiosError as any).mockReturnValue(true);

      await expect(service.analyzeText("Test")).rejects.toThrow(
        "Failed to communicate with analysis service",
      );
    });

    it("should handle unsuccessful response", async () => {
      (axios.post as any).mockResolvedValue({
        data: { success: false },
      });
      (axios.isAxiosError as any).mockReturnValue(false);

      await expect(service.analyzeText("Test")).rejects.toThrow(
        "Analysis service returned unsuccessful response",
      );
    });

    it("should handle non-axios errors", async () => {
      const error = new Error("Unknown error");

      (axios.post as any).mockRejectedValue(error);
      (axios.isAxiosError as any).mockReturnValue(false);

      await expect(service.analyzeText("Test")).rejects.toThrow("Unknown error");
    });

    it("should handle non-Error errors during analysis", async () => {
      (axios.post as any).mockRejectedValue("String error");
      (axios.isAxiosError as any).mockReturnValue(false);

      await expect(service.analyzeText("Test")).rejects.toBe("String error");
    });
  });
});
