/// <reference path="../../src/global.d.ts" />

import { beforeEach, describe, expect, it } from "vitest";
import { AnalyzerService } from "../../src/services/analyzer.service";

describe("AnalyzerService - Forbidden Words Detection", () => {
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

  it("should detect single forbidden word (fraude)", () => {
    const result = analyzerService.analyze("This is a fraude");

    expect(result.score).toBe(40); // 50 - 10
    expect(result.details.forbiddenWordsFound).toContain("fraude");
    expect(result.details.totalPenalty).toBe(10);
  });

  it("should detect single forbidden word (illégal)", () => {
    const result = analyzerService.analyze("This is illégal");

    expect(result.score).toBe(40); // 50 - 10
    expect(result.details.forbiddenWordsFound).toContain("illégal");
    expect(result.details.totalPenalty).toBe(10);
  });

  it("should detect single forbidden word (faux)", () => {
    const result = analyzerService.analyze("This is faux");

    expect(result.score).toBe(40); // 50 - 10
    expect(result.details.forbiddenWordsFound).toContain("faux");
    expect(result.details.totalPenalty).toBe(10);
  });

  it("should detect multiple forbidden words", () => {
    const result = analyzerService.analyze("fraude illégal faux");

    expect(result.score).toBe(20); // 50 - 30
    expect(result.details.forbiddenWordsFound).toHaveLength(3);
    expect(result.details.forbiddenWordsFound).toContain("fraude");
    expect(result.details.forbiddenWordsFound).toContain("illégal");
    expect(result.details.forbiddenWordsFound).toContain("faux");
    expect(result.details.totalPenalty).toBe(30);
  });

  it("should detect forbidden words case-insensitively", () => {
    const result = analyzerService.analyze("FRAUDE Illégal FaUx");

    expect(result.score).toBe(20); // 50 - 30
    expect(result.details.forbiddenWordsFound).toHaveLength(3);
    expect(result.details.totalPenalty).toBe(30);
  });

  it("should detect forbidden words within larger words", () => {
    const result = analyzerService.analyze("fraudeur illégalité fauxpas");

    expect(result.score).toBe(20); // 50 - 30
    expect(result.details.forbiddenWordsFound).toHaveLength(3);
  });

  it("should NOT detect partial matches", () => {
    const result = analyzerService.analyze("fraud illega fau");

    expect(result.score).toBe(50);
    expect(result.details.forbiddenWordsFound).toHaveLength(0);
    expect(result.details.totalPenalty).toBe(0);
  });
});
