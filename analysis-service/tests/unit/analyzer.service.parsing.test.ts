/// <reference path="../../src/global.d.ts" />

import { beforeEach, describe, expect, it } from "vitest";
import { AnalyzerService } from "../../src/services/analyzer.service";

describe("AnalyzerService - Parsed Text for Highlighting", () => {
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

  it("should return unparsed text when no forbidden words found", () => {
    const result = analyzerService.analyze("Simple clean text");

    expect(result.parsedText).toHaveLength(1);
    expect(result.parsedText[0]).toEqual({
      text: "Simple clean text",
      isForbidden: false,
    });
  });

  it("should mark forbidden word segments", () => {
    const result = analyzerService.analyze("This is fraude text");

    expect(result.parsedText.length).toBeGreaterThan(1);
    const fraudeSegment = result.parsedText.find((seg) => seg.text.toLowerCase() === "fraude");
    expect(fraudeSegment).toBeDefined();
    expect(fraudeSegment?.isForbidden).toBe(true);
  });

  it("should handle multiple forbidden words in text", () => {
    const result = analyzerService.analyze("fraude and illégal and faux");

    const forbiddenSegments = result.parsedText.filter((seg) => seg.isForbidden);
    expect(forbiddenSegments.length).toBeGreaterThanOrEqual(3);
  });

  it("should handle forbidden words with different cases", () => {
    const result = analyzerService.analyze("FRAUDE is bad");

    const forbiddenSegments = result.parsedText.filter((seg) => seg.isForbidden);
    expect(forbiddenSegments.length).toBeGreaterThan(0);
  });

  it("should handle forbidden words embedded in larger words", () => {
    const result = analyzerService.analyze("fraudeur is suspicious");

    const forbiddenSegments = result.parsedText.filter((seg) => seg.isForbidden);
    expect(forbiddenSegments.length).toBeGreaterThan(0);
  });

  it("should preserve text order in segments", () => {
    const text = "Start fraude middle faux end";
    const result = analyzerService.analyze(text);

    const reconstructed = result.parsedText.map((seg) => seg.text).join("");
    expect(reconstructed).toBe(text);
  });
});
