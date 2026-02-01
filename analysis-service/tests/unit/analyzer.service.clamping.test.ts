/// <reference path="../../src/global.d.ts" />

import { beforeEach, describe, expect, it } from "vitest";
import { AnalyzerService } from "../../src/services/analyzer.service";

describe("AnalyzerService - Score Clamping", () => {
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

  it("should clamp score to minimum (0)", () => {
    const customAnalyzer = new AnalyzerService({
      ...testConfig,
      baseScore: 20,
      forbiddenWordPenalty: 10,
    });

    const result = customAnalyzer.analyze("fraude illégal faux");

    expect(result.score).toBe(0); // 20 - 30, clamped to 0
    expect(result.details.totalPenalty).toBe(30); // 3 words * 10
  });

  it("should clamp score to maximum (100)", () => {
    const customAnalyzer = new AnalyzerService({
      ...testConfig,
      baseScore: 90,
      lengthBonus: 50,
    });

    const result = customAnalyzer.analyze("a".repeat(101));

    expect(result.score).toBe(100); // Clamped from 140
    expect(result.details.lengthBonus).toBe(50);
  });

  it("should NOT clamp score when within bounds", () => {
    const result = analyzerService.analyze("a".repeat(101));

    expect(result.score).toBe(70);
    expect(result.details.lengthBonus).toBe(20);
  });

  it("should apply both length bonus and forbidden word penalty", () => {
    const longTextWithForbidden = "a".repeat(101) + " fraude";
    const result = analyzerService.analyze(longTextWithForbidden);

    expect(result.score).toBe(60); // 50 + 20 - 10
    expect(result.details.lengthBonus).toBe(20);
    expect(result.details.forbiddenWordsFound).toHaveLength(1);
    expect(result.details.totalPenalty).toBe(10);
  });

  it("should apply length bonus and multiple forbidden words", () => {
    const longTextWithMultipleForbidden = "a".repeat(101) + " fraude illégal faux";
    const result = analyzerService.analyze(longTextWithMultipleForbidden);

    expect(result.score).toBe(40); // 50 + 20 - 30
    expect(result.details.lengthBonus).toBe(20);
    expect(result.details.forbiddenWordsFound).toHaveLength(3);
    expect(result.details.totalPenalty).toBe(30);
  });

  it("should clamp to 0 with many forbidden words", () => {
    const customAnalyzer = new AnalyzerService({
      ...testConfig,
      baseScore: 20,
    });

    const text = "fraude illégal faux fraude illégal faux fraude illégal";
    const result = customAnalyzer.analyze(text);

    expect(result.score).toBe(0); // 20 - 30, clamped to 0
    expect(result.details.totalPenalty).toBe(30); // 3 unique words * 10
  });
});
