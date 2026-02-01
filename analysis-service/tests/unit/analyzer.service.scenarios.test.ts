/// <reference path="../../src/global.d.ts" />

import { beforeEach, describe, expect, it } from "vitest";
import { AnalyzerService } from "../../src/services/analyzer.service";

describe("AnalyzerService - Real-world Scenarios & Edge Cases", () => {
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

  describe("Edge Cases", () => {
    it("should handle text with only spaces", () => {
      const result = analyzerService.analyze("     ");

      expect(result.score).toBe(50);
      expect(result.details.forbiddenWordsFound).toHaveLength(0);
    });

    it("should handle text with special characters", () => {
      const result = analyzerService.analyze('!@#$%^&*()_+-=[]{}|;:",.<>?/~`');

      expect(result.score).toBe(50);
      expect(result.details.forbiddenWordsFound).toHaveLength(0);
    });

    it("should handle text with unicode characters", () => {
      const result = analyzerService.analyze("日本語 中文 العربية");

      expect(result.score).toBe(50);
      expect(result.details.forbiddenWordsFound).toHaveLength(0);
    });

    it("should handle text with emojis", () => {
      const result = analyzerService.analyze("Hello 👋 World 🌍");

      expect(result.score).toBe(50);
      expect(result.details.forbiddenWordsFound).toHaveLength(0);
    });

    it("should handle very long text", () => {
      const veryLongText = "a".repeat(10000);
      const result = analyzerService.analyze(veryLongText);

      expect(result.score).toBe(70); // 50 + 20
      expect(result.details.lengthBonus).toBe(20);
    });

    it("should handle text with newlines and tabs", () => {
      const result = analyzerService.analyze("Line 1\nLine 2\tTabbed");

      expect(result.score).toBe(50);
      expect(result.details.forbiddenWordsFound).toHaveLength(0);
    });
  });

  describe("Real-world Scenarios", () => {
    it("should analyze a typical short message", () => {
      const result = analyzerService.analyze("Bonjour, comment allez-vous?");

      expect(result.score).toBe(50);
      expect(result.details.lengthBonus).toBe(0);
      expect(result.details.forbiddenWordsFound).toHaveLength(0);
    });

    it("should analyze a typical long message", () => {
      const longMessage =
        "Ceci est un long message de test qui dépasse largement les 100 caractères " +
        "afin de vérifier que le bonus de longueur est correctement appliqué au score final.";

      const result = analyzerService.analyze(longMessage);

      expect(result.score).toBe(70);
      expect(result.details.lengthBonus).toBe(20);
      expect(result.details.forbiddenWordsFound).toHaveLength(0);
    });

    it("should analyze a suspicious message", () => {
      const result = analyzerService.analyze("Ce document est un faux, c'est de la fraude");

      expect(result.score).toBe(30); // 50 - 20 (faux + fraude)
      expect(result.details.forbiddenWordsFound).toHaveLength(2);
      expect(result.details.forbiddenWordsFound).toContain("faux");
      expect(result.details.forbiddenWordsFound).toContain("fraude");
    });

    it("should analyze a very suspicious long message", () => {
      const suspiciousLongMessage =
        "Ceci est un document illégal et faux. C'est de la fraude pure et simple. " +
        "Ce texte est suffisamment long pour obtenir le bonus de longueur malgré les mots interdits.";

      const result = analyzerService.analyze(suspiciousLongMessage);

      expect(result.score).toBe(40); // 50 + 20 - 30
      expect(result.details.lengthBonus).toBe(20);
      expect(result.details.forbiddenWordsFound).toHaveLength(3);
      expect(result.details.totalPenalty).toBe(30);
    });
  });
});
