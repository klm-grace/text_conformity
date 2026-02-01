/// <reference path="../../src/global.d.ts" />

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppDataSource } from "../../src/config/database";
import { Analysis } from "../../src/models/analysis.model";
import { AnalysisRepository } from "../../src/repositories/analysis.repository";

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
    info: vi.fn(),
    error: vi.fn(),
  },
}));

describe("AnalysisRepository - Seed Operations", () => {
  let repository: AnalysisRepository;
  let mockTypeOrmRepository: any;

  beforeEach(() => {
    mockTypeOrmRepository = {
      create: vi.fn(),
      save: vi.fn(),
      count: vi.fn(),
      clear: vi.fn(),
    } as any;

    (AppDataSource.getRepository as any).mockReturnValue(mockTypeOrmRepository);

    repository = new AnalysisRepository();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("initialSeed()", () => {
    it("should seed data when database is empty", async () => {
      mockTypeOrmRepository.count.mockResolvedValue(0);
      mockTypeOrmRepository.create.mockImplementation((data: Analysis) => data);
      mockTypeOrmRepository.save.mockResolvedValue([]);

      await repository.initialSeed();

      expect(mockTypeOrmRepository.count).toHaveBeenCalled();
      expect(mockTypeOrmRepository.create).toHaveBeenCalled();
      expect(mockTypeOrmRepository.save).toHaveBeenCalled();
    });

    it("should skip seeding if data already exists", async () => {
      mockTypeOrmRepository.count.mockResolvedValue(10);

      await repository.initialSeed();

      expect(mockTypeOrmRepository.count).toHaveBeenCalled();
      expect(mockTypeOrmRepository.create).not.toHaveBeenCalled();
      expect(mockTypeOrmRepository.save).not.toHaveBeenCalled();
    });

    it("should handle seed errors", async () => {
      const error = new Error("Seed error");
      mockTypeOrmRepository.count.mockResolvedValue(0);
      mockTypeOrmRepository.create.mockImplementation((data: Analysis) => data);
      mockTypeOrmRepository.save.mockRejectedValue(error);

      await expect(repository.initialSeed()).rejects.toThrow("Seed error");
    });

    it("should handle non-Error seed errors", async () => {
      mockTypeOrmRepository.count.mockResolvedValue(0);
      mockTypeOrmRepository.create.mockImplementation((data: Analysis) => data);
      mockTypeOrmRepository.save.mockRejectedValue("String error");

      await expect(repository.initialSeed()).rejects.toBe("String error");
    });
  });

  describe("resetData()", () => {
    it("should clear and reseed data", async () => {
      mockTypeOrmRepository.clear.mockResolvedValue(undefined);
      mockTypeOrmRepository.create.mockImplementation((data: Analysis) => data);
      mockTypeOrmRepository.save.mockResolvedValue([]);

      await repository.resetData();

      expect(mockTypeOrmRepository.clear).toHaveBeenCalled();
      expect(mockTypeOrmRepository.create).toHaveBeenCalled();
      expect(mockTypeOrmRepository.save).toHaveBeenCalled();
    });

    it("should handle reset errors", async () => {
      const error = new Error("Reset error");
      mockTypeOrmRepository.clear.mockRejectedValue(error);

      await expect(repository.resetData()).rejects.toThrow("Reset error");
    });

    it("should handle non-Error reset errors", async () => {
      mockTypeOrmRepository.clear.mockRejectedValue("String error");

      await expect(repository.resetData()).rejects.toBe("String error");
    });
  });
});
