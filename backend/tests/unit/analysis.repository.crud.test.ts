/// <reference path="../../src/global.d.ts" />

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Analysis } from "../../src/models/analysis.model";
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

describe("AnalysisRepository - CRUD Operations", () => {
  let repository: AnalysisRepository;
  let mockTypeOrmRepository: any;

  beforeEach(() => {
    mockTypeOrmRepository = {
      create: vi.fn(),
      save: vi.fn(),
      update: vi.fn(),
      findOneBy: vi.fn(),
      delete: vi.fn(),
      clear: vi.fn(),
    } as any;

    (AppDataSource.getRepository as any).mockReturnValue(mockTypeOrmRepository);

    repository = new AnalysisRepository();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("createWithTimestamp()", () => {
    it("should create analysis with custom timestamp", async () => {
      const text = "Test text";
      const score = 75;
      const createdAt = new Date("2024-01-01");
      const mockAnalysis: TC_Analysis = {
        id: "test-id",
        text,
        score,
        createdAt,
      };

      mockTypeOrmRepository.create.mockReturnValue(mockAnalysis as Analysis);
      mockTypeOrmRepository.save.mockResolvedValue(mockAnalysis as Analysis);

      const result = await repository.createWithTimestamp(text, score, createdAt);

      expect(mockTypeOrmRepository.create).toHaveBeenCalledWith({ text, score, createdAt });
      expect(mockTypeOrmRepository.save).toHaveBeenCalledWith(mockAnalysis);
      expect(result).toEqual(mockAnalysis);
    });

    it("should handle errors", async () => {
      const error = new Error("Create error");
      mockTypeOrmRepository.create.mockReturnValue({} as Analysis);
      mockTypeOrmRepository.save.mockRejectedValue(error);

      await expect(
        repository.createWithTimestamp("Test", 50, new Date()),
      ).rejects.toThrow("Create error");
    });

    it("should handle non-Error errors", async () => {
      mockTypeOrmRepository.create.mockReturnValue({} as Analysis);
      mockTypeOrmRepository.save.mockRejectedValue("String error");

      await expect(repository.createWithTimestamp("Test", 50, new Date())).rejects.toBe(
        "String error",
      );
    });
  });

  describe("update()", () => {
    it("should update analysis by ID", async () => {
      const id = "test-id";
      const text = "Updated text";
      const score = 80;
      const mockAnalysis: TC_Analysis = {
        id,
        text,
        score,
        createdAt: new Date(),
      };

      mockTypeOrmRepository.update.mockResolvedValue({ affected: 1 });
      mockTypeOrmRepository.findOneBy.mockResolvedValue(mockAnalysis as Analysis);

      const result = await repository.update(id, text, score);

      expect(mockTypeOrmRepository.update).toHaveBeenCalledWith({ id }, { text, score });
      expect(mockTypeOrmRepository.findOneBy).toHaveBeenCalledWith({ id });
      expect(result).toEqual(mockAnalysis);
    });

    it("should return null if analysis not found after update", async () => {
      mockTypeOrmRepository.update.mockResolvedValue({ affected: 0 });
      mockTypeOrmRepository.findOneBy.mockResolvedValue(null);

      const result = await repository.update("non-existent", "Text", 50);

      expect(result).toBeNull();
    });

    it("should handle update errors", async () => {
      const error = new Error("Update error");
      mockTypeOrmRepository.update.mockRejectedValue(error);

      await expect(repository.update("test-id", "Text", 50)).rejects.toThrow("Update error");
    });

    it("should handle non-Error update errors", async () => {
      mockTypeOrmRepository.update.mockRejectedValue("String error");

      await expect(repository.update("test-id", "Text", 50)).rejects.toBe("String error");
    });
  });

  describe("deleteById()", () => {
    it("should delete analysis by ID", async () => {
      const id = "test-id";
      mockTypeOrmRepository.delete.mockResolvedValue({ affected: 1 });

      await repository.deleteById(id);

      expect(mockTypeOrmRepository.delete).toHaveBeenCalledWith({ id });
    });

    it("should handle delete errors", async () => {
      const error = new Error("Delete error");
      mockTypeOrmRepository.delete.mockRejectedValue(error);

      await expect(repository.deleteById("test-id")).rejects.toThrow("Delete error");
    });

    it("should handle non-Error delete errors", async () => {
      mockTypeOrmRepository.delete.mockRejectedValue("String error");

      await expect(repository.deleteById("test-id")).rejects.toBe("String error");
    });
  });

  describe("deleteAll()", () => {
    it("should delete all analyses", async () => {
      mockTypeOrmRepository.clear.mockResolvedValue(undefined);

      await repository.deleteAll();

      expect(mockTypeOrmRepository.clear).toHaveBeenCalled();
    });

    it("should handle delete all errors", async () => {
      const error = new Error("Delete all error");
      mockTypeOrmRepository.clear.mockRejectedValue(error);

      await expect(repository.deleteAll()).rejects.toThrow("Delete all error");
    });

    it("should handle non-Error delete all errors", async () => {
      mockTypeOrmRepository.clear.mockRejectedValue("String error");

      await expect(repository.deleteAll()).rejects.toBe("String error");
    });
  });
});
