/// <reference path="../../src/global.d.ts" />

import { beforeEach, describe, expect, it } from "vitest";
import { AnalyzerService } from "../../src/services/analyzer.service";

describe("AnalyzerService - Configuration", () => {
  let analyzerService: AnalyzerService;

  const testConfig: TC_AnalysisConfig = {
    baseScore: 50,
    lengthThreshold: 100,
    lengthBonus: 20,
    forbiddenWords: ["fraude", "illégal", "faux"],
    forbiddenWordPenalty: 10,
    minScore: 0,
    maxScore: 100,
  };

  beforeEach(() => {
    analyzerService = new AnalyzerService(testConfig);
  });

  it("should use default configuration when none provided", () => {
    const defaultAnalyzer = new AnalyzerService();
    const config = defaultAnalyzer.getConfig();

    expect(config).toBeDefined();
    expect(config.baseScore).toBeDefined();
    expect(config.lengthThreshold).toBeDefined();
    expect(config.forbiddenWords).toBeDefined();
  });

  it("should return a copy of the configuration", () => {
    const config = analyzerService.getConfig();

    expect(config).toEqual(testConfig);
    expect(config).not.toBe(testConfig); // Should be a copy, not the same reference
  });

  it("should use custom configuration", () => {
    const customConfig: TC_AnalysisConfig = {
      baseScore: 80,
      lengthThreshold: 50,
      lengthBonus: 10,
      forbiddenWords: ["test"],
      forbiddenWordPenalty: 5,
      minScore: 10,
      maxScore: 90,
    };

    const customAnalyzer = new AnalyzerService(customConfig);
    const result = customAnalyzer.analyze("test");

    expect(result.score).toBe(75); // 80 - 5
    expect(result.details.baseScore).toBe(80);
    expect(result.details.totalPenalty).toBe(5);
  });

  it("should apply custom min score clamping", () => {
    const customAnalyzer = new AnalyzerService({
      ...testConfig,
      minScore: 25,
    });

    const result = customAnalyzer.analyze("fraude illégal faux fraude illégal");

    expect(result.score).toBe(25); // Clamped from 0 to 25
  });

  it("should apply custom max score clamping", () => {
    const customAnalyzer = new AnalyzerService({
      ...testConfig,
      baseScore: 80,
      lengthBonus: 30,
      maxScore: 95,
    });

    const result = customAnalyzer.analyze("a".repeat(101));

    expect(result.score).toBe(95); // Clamped from 110 to 95
  });
});
