/// <reference path="../../src/global.d.ts" />

import { beforeEach, describe, expect, it } from "vitest";
import { AnalyzerService } from "../../src/services/analyzer.service";

describe("AnalyzerService - Length Bonus", () => {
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

  it("should apply length bonus when text exceeds threshold", () => {
    const longText = "a".repeat(101);
    const result = analyzerService.analyze(longText);

    expect(result.score).toBe(70); // 50 + 20
    expect(result.details.lengthBonus).toBe(20);
    expect(result.details.forbiddenWordsFound).toHaveLength(0);
  });

  it("should NOT apply length bonus when text equals threshold", () => {
    const text = "a".repeat(100);
    const result = analyzerService.analyze(text);

    expect(result.score).toBe(50);
    expect(result.details.lengthBonus).toBe(0);
  });

  it("should NOT apply length bonus when text is below threshold", () => {
    const text = "a".repeat(99);
    const result = analyzerService.analyze(text);

    expect(result.score).toBe(50);
    expect(result.details.lengthBonus).toBe(0);
  });

  it("should apply length bonus at exactly threshold + 1", () => {
    const text = "a".repeat(101);
    const result = analyzerService.analyze(text);

    expect(result.score).toBe(70);
    expect(result.details.lengthBonus).toBe(20);
  });
});
