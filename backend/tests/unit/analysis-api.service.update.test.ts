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

describe("AnalysisApiService - Update Operations", () => {
  let service: AnalysisApiService;
  let mockRepository: any;

  beforeEach(() => {
    mockRepository = {
      findById: vi.fn(),
      update: vi.fn(),
    };

    (AnalysisRepository as any).mockImplementation(() => mockRepository);

    service = new AnalysisApiService();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("updateAnalysis()", () => {
    it("should successfully update analysis", async () => {
      const id = "test-id";
      const text = "Updated text";
      const existingAnalysis = {
        id,
        text: "Old text",
        score: 50,
        createdAt: new Date(),
      };
      const updatedAnalysis = {
        id,
        text,
        score: 80,
        createdAt: new Date(),
      };
      const parsedText = [{ text: "Updated text", isForbidden: false }];

      mockRepository.findById.mockResolvedValue(existingAnalysis);
      mockRepository.update.mockResolvedValue(updatedAnalysis);

      (axios.post as any).mockResolvedValue({
        data: {
          success: true,
          data: {
            score: 80,
            parsedText,
            details: { baseScore: 50, lengthBonus: 30, forbiddenWordsFound: [], totalPenalty: 0 },
          },
        },
      });

      const result = await service.updateAnalysis(id, text);

      expect(mockRepository.findById).toHaveBeenCalledWith(id);
      expect(axios.post).toHaveBeenCalled();
      expect(mockRepository.update).toHaveBeenCalledWith(id, text, 80);
      expect(result).toEqual({ ...updatedAnalysis, parsedText });
    });

    it("should throw error if analysis not found", async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(service.updateAnalysis("non-existent", "Text")).rejects.toThrow(
        "Analysis not found",
      );

      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it("should throw error if update returns null", async () => {
      const existingAnalysis = {
        id: "test-id",
        text: "Old",
        score: 50,
        createdAt: new Date(),
      };

      mockRepository.findById.mockResolvedValue(existingAnalysis);
      mockRepository.update.mockResolvedValue(null);

      (axios.post as any).mockResolvedValue({
        data: {
          success: true,
          data: { score: 80, parsedText: [], details: {} },
        },
      });

      await expect(service.updateAnalysis("test-id", "Text")).rejects.toThrow(
        "Failed to update analysis in database",
      );
    });

    it("should handle connection refused error", async () => {
      const existingAnalysis = { id: "test", text: "Old", score: 50, createdAt: new Date() };
      mockRepository.findById.mockResolvedValue(existingAnalysis);

      const error = new Error("Connection refused") as AxiosError;
      error.code = "ECONNREFUSED";
      error.isAxiosError = true;

      (axios.post as any).mockRejectedValue(error);
      (axios.isAxiosError as any).mockReturnValue(true);

      await expect(service.updateAnalysis("test", "Text")).rejects.toThrow(
        "Analysis service is unavailable",
      );
    });

    it("should handle timeout error", async () => {
      const existingAnalysis = { id: "test", text: "Old", score: 50, createdAt: new Date() };
      mockRepository.findById.mockResolvedValue(existingAnalysis);

      const error = new Error("Timeout") as AxiosError;
      error.code = "ETIMEDOUT";
      error.isAxiosError = true;

      (axios.post as any).mockRejectedValue(error);
      (axios.isAxiosError as any).mockReturnValue(true);

      await expect(service.updateAnalysis("test", "Text")).rejects.toThrow(
        "Analysis service request timed out",
      );
    });

    it("should handle abort error", async () => {
      const existingAnalysis = { id: "test", text: "Old", score: 50, createdAt: new Date() };
      mockRepository.findById.mockResolvedValue(existingAnalysis);

      const error = new Error("Aborted") as AxiosError;
      error.code = "ECONNABORTED";
      error.isAxiosError = true;

      (axios.post as any).mockRejectedValue(error);
      (axios.isAxiosError as any).mockReturnValue(true);

      await expect(service.updateAnalysis("test", "Text")).rejects.toThrow(
        "Analysis service request timed out",
      );
    });

    it("should handle non-axios errors", async () => {
      const existingAnalysis = { id: "test", text: "Old", score: 50, createdAt: new Date() };
      mockRepository.findById.mockResolvedValue(existingAnalysis);

      const error = new Error("Unknown error");

      (axios.post as any).mockRejectedValue(error);
      (axios.isAxiosError as any).mockReturnValue(false);

      await expect(service.updateAnalysis("test", "Text")).rejects.toThrow("Unknown error");
    });

    it("should handle unsuccessful response", async () => {
      const existingAnalysis = { id: "test", text: "Old", score: 50, createdAt: new Date() };
      mockRepository.findById.mockResolvedValue(existingAnalysis);

      (axios.post as any).mockResolvedValue({
        data: { success: false },
      });

      await expect(service.updateAnalysis("test", "Text")).rejects.toThrow(
        "Analysis service returned unsuccessful response",
      );
    });

    it("should handle non-Error errors during update", async () => {
      const existingAnalysis = { id: "test", text: "Old", score: 50, createdAt: new Date() };
      mockRepository.findById.mockResolvedValue(existingAnalysis);

      (axios.post as any).mockRejectedValue("String error");
      (axios.isAxiosError as any).mockReturnValue(false);

      await expect(service.updateAnalysis("test", "Text")).rejects.toBe("String error");
    });
  });
});
