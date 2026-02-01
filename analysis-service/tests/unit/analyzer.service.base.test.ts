/// <reference path="../../src/global.d.ts" />

import { beforeEach, describe, expect, it } from "vitest";
import { AnalyzerService } from "../../src/services/analyzer.service";

describe("AnalyzerService - Base Score", () => {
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

  it("should return base score for simple text without bonuses or penalties", () => {
    const result = analyzerService.analyze("Simple text");

    expect(result.score).toBe(50);
    expect(result.details.baseScore).toBe(50);
    expect(result.details.lengthBonus).toBe(0);
    expect(result.details.forbiddenWordsFound).toHaveLength(0);
    expect(result.details.totalPenalty).toBe(0);
  });

  it("should return base score for empty text", () => {
    const result = analyzerService.analyze("");

    expect(result.score).toBe(50);
    expect(result.details.lengthBonus).toBe(0);
  });

  it("should return base score for single character", () => {
    const result = analyzerService.analyze("a");

    expect(result.score).toBe(50);
    expect(result.details.lengthBonus).toBe(0);
  });
});
