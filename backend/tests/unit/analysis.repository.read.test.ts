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

describe("AnalysisRepository - Read Operations", () => {
  let repository: AnalysisRepository;
  let mockTypeOrmRepository: any;

  beforeEach(() => {
    mockTypeOrmRepository = {
      create: vi.fn(),
      save: vi.fn(),
      findAndCount: vi.fn(),
      findOneBy: vi.fn(),
      count: vi.fn(),
    } as any;

    (AppDataSource.getRepository as any).mockReturnValue(mockTypeOrmRepository);

    repository = new AnalysisRepository();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("create()", () => {
    it("should create and save analysis", async () => {
      const text = "Test text";
      const score = 75;
      const mockAnalysis: TC_Analysis = {
        id: "test-id",
        text,
        score,
        createdAt: new Date(),
      };

      mockTypeOrmRepository.create.mockReturnValue(mockAnalysis as Analysis);
      mockTypeOrmRepository.save.mockResolvedValue(mockAnalysis as Analysis);

      const result = await repository.create(text, score);

      expect(mockTypeOrmRepository.create).toHaveBeenCalledWith({ text, score });
      expect(mockTypeOrmRepository.save).toHaveBeenCalledWith(mockAnalysis);
      expect(result).toEqual(mockAnalysis);
    });

    it("should handle save errors", async () => {
      const error = new Error("Database error");
      mockTypeOrmRepository.create.mockReturnValue({} as Analysis);
      mockTypeOrmRepository.save.mockRejectedValue(error);

      await expect(repository.create("Test", 50)).rejects.toThrow("Database error");
    });

    it("should handle non-Error save errors", async () => {
      mockTypeOrmRepository.create.mockReturnValue({} as Analysis);
      mockTypeOrmRepository.save.mockRejectedValue("String error");

      await expect(repository.create("Test", 50)).rejects.toBe("String error");
    });
  });

  describe("findAll()", () => {
    it("should return paginated results", async () => {
      const params: TC_PaginationParams = { page: 1, limit: 10 };
      const mockAnalyses: TC_Analysis[] = [
        {
          id: "id-1",
          text: "Text 1",
          score: 70,
          createdAt: new Date(),
        },
        {
          id: "id-2",
          text: "Text 2",
          score: 50,
          createdAt: new Date(),
        },
      ];

      mockTypeOrmRepository.findAndCount.mockResolvedValue([
        mockAnalyses as Analysis[],
        mockAnalyses.length,
      ]);

      const result = await repository.findAll(params);

      expect(mockTypeOrmRepository.findAndCount).toHaveBeenCalledWith({
        order: { createdAt: "DESC" },
        skip: 0,
        take: 10,
      });

      expect(result.data).toEqual(mockAnalyses);
      expect(result.pagination).toEqual({
        page: 1,
        limit: 10,
        total: 2,
        totalPages: 1,
      });
    });

    it("should calculate correct skip value for page 2", async () => {
      const params: TC_PaginationParams = { page: 2, limit: 10 };

      mockTypeOrmRepository.findAndCount.mockResolvedValue([[], 0]);

      await repository.findAll(params);

      expect(mockTypeOrmRepository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 10,
          take: 10,
        }),
      );
    });

    it("should calculate correct total pages", async () => {
      const params: TC_PaginationParams = { page: 1, limit: 10 };

      mockTypeOrmRepository.findAndCount.mockResolvedValue([[], 25]);

      const result = await repository.findAll(params);

      expect(result.pagination.totalPages).toBe(3); // ceil(25/10)
    });

    it("should handle empty results", async () => {
      const params: TC_PaginationParams = { page: 1, limit: 10 };

      mockTypeOrmRepository.findAndCount.mockResolvedValue([[], 0]);

      const result = await repository.findAll(params);

      expect(result.data).toEqual([]);
      expect(result.pagination.total).toBe(0);
      expect(result.pagination.totalPages).toBe(0);
    });

    it("should handle query errors", async () => {
      const error = new Error("Query error");
      mockTypeOrmRepository.findAndCount.mockRejectedValue(error);

      await expect(repository.findAll({ page: 1, limit: 10 })).rejects.toThrow(
        "Query error",
      );
    });

    it("should handle non-Error query errors", async () => {
      mockTypeOrmRepository.findAndCount.mockRejectedValue("String error");

      await expect(repository.findAll({ page: 1, limit: 10 })).rejects.toBe("String error");
    });
  });

  describe("findById()", () => {
    it("should find analysis by ID", async () => {
      const id = "test-id";
      const mockAnalysis: TC_Analysis = {
        id,
        text: "Test",
        score: 50,
        createdAt: new Date(),
      };

      mockTypeOrmRepository.findOneBy.mockResolvedValue(mockAnalysis as Analysis);

      const result = await repository.findById(id);

      expect(mockTypeOrmRepository.findOneBy).toHaveBeenCalledWith({ id });
      expect(result).toEqual(mockAnalysis);
    });

    it("should return null if not found", async () => {
      mockTypeOrmRepository.findOneBy.mockResolvedValue(null);

      const result = await repository.findById("non-existent-id");

      expect(result).toBeNull();
    });

    it("should handle query errors", async () => {
      const error = new Error("Query error");
      mockTypeOrmRepository.findOneBy.mockRejectedValue(error);

      await expect(repository.findById("test-id")).rejects.toThrow("Query error");
    });

    it("should handle non-Error query errors", async () => {
      mockTypeOrmRepository.findOneBy.mockRejectedValue("String error");

      await expect(repository.findById("test-id")).rejects.toBe("String error");
    });
  });

  describe("count()", () => {
    it("should return total count", async () => {
      mockTypeOrmRepository.count.mockResolvedValue(42);

      const result = await repository.count();

      expect(result).toBe(42);
      expect(mockTypeOrmRepository.count).toHaveBeenCalled();
    });

    it("should return 0 for empty table", async () => {
      mockTypeOrmRepository.count.mockResolvedValue(0);

      const result = await repository.count();

      expect(result).toBe(0);
    });

    it("should handle count errors", async () => {
      const error = new Error("Count error");
      mockTypeOrmRepository.count.mockRejectedValue(error);

      await expect(repository.count()).rejects.toThrow("Count error");
    });

    it("should handle non-Error count errors", async () => {
      mockTypeOrmRepository.count.mockRejectedValue("String error");

      await expect(repository.count()).rejects.toBe("String error");
    });
  });
});
