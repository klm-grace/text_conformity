import { analysisConfig } from '../config/env';
import logger from '../utils/logger';
import { TC_LogIntent } from '../types/logger.types';

/**
 * AnalyzerService
 *
 * Implements text conformity analysis algorithm:
 * - Base score: configurable (default 50)
 * - Length bonus: added if text.length > threshold
 * - Forbidden words: penalty applied per occurrence
 * - Score is clamped between min and max
 */
export class AnalyzerService {
  private config: TC_AnalysisConfig;

  constructor(config?: TC_AnalysisConfig) {
    this.config = config || analysisConfig;
    logger.info(TC_LogIntent.STARTUP, 'AnalyzerService initialized', {
      baseScore: this.config.baseScore,
      lengthThreshold: this.config.lengthThreshold,
      forbiddenWords: this.config.forbiddenWords.length,
    });
  }

  /**
   * Analyze text and return conformity score
   */
  public analyze(text: string): TC_AnalysisResult {
    logger.debug(TC_LogIntent.SERVICE_CALL, 'Starting text analysis', { textLength: text.length });

    let score = this.config.baseScore;
    let lengthBonusApplied = 0;
    const forbiddenWordsFound: string[] = [];

    // Apply length bonus
    if (text.length > this.config.lengthThreshold) {
      score += this.config.lengthBonus;
      lengthBonusApplied = this.config.lengthBonus;
      logger.debug(TC_LogIntent.SERVICE_CALL, 'Length bonus applied', {
        textLength: text.length,
        threshold: this.config.lengthThreshold,
        bonus: lengthBonusApplied
      });
    }

    // Check for forbidden words (case-insensitive)
    const lowerText = text.toLowerCase();
    for (const word of this.config.forbiddenWords) {
      if (lowerText.includes(word.toLowerCase())) {
        forbiddenWordsFound.push(word);
        score -= this.config.forbiddenWordPenalty;
      }
    }

    if (forbiddenWordsFound.length > 0) {
      logger.debug(TC_LogIntent.SERVICE_CALL, 'Forbidden words found', {
        words: forbiddenWordsFound,
        penalty: forbiddenWordsFound.length * this.config.forbiddenWordPenalty
      });
    }

    const totalPenalty = forbiddenWordsFound.length * this.config.forbiddenWordPenalty;

    // Clamp score between min and max
    const originalScore = score;
    score = Math.max(this.config.minScore, Math.min(this.config.maxScore, score));

    if (score !== originalScore) {
      logger.debug(TC_LogIntent.SERVICE_CALL, 'Score clamped', {
        original: originalScore,
        clamped: score,
        min: this.config.minScore,
        max: this.config.maxScore
      });
    }

    // Parse text to mark forbidden words
    const parsedText = this.parseTextForHighlighting(text, forbiddenWordsFound);

    const result: TC_AnalysisResult = {
      score,
      details: {
        baseScore: this.config.baseScore,
        lengthBonus: lengthBonusApplied,
        forbiddenWordsFound,
        totalPenalty,
      },
      parsedText,
    };

    logger.info(TC_LogIntent.STARTUP, 'Analysis completed', {
      finalScore: score,
      forbiddenWordsCount: forbiddenWordsFound.length
    });

    return result;
  }

  /**
   * Parse text into segments, marking forbidden words
   */
  private parseTextForHighlighting(text: string, forbiddenWords: string[]): TC_ParsedTextSegment[] {
    if (forbiddenWords.length === 0) {
      return [{ text, isForbidden: false }];
    }

    const segments: TC_ParsedTextSegment[] = [];
    let currentIndex = 0;
    const lowerText = text.toLowerCase();

    // Find all occurrences of forbidden words
    const matches: Array<{ start: number; end: number; word: string }> = [];

    for (const word of forbiddenWords) {
      const lowerWord = word.toLowerCase();
      let searchIndex = 0;

      while (searchIndex < lowerText.length) {
        const foundIndex = lowerText.indexOf(lowerWord, searchIndex);
        if (foundIndex === -1) break;

        matches.push({
          start: foundIndex,
          end: foundIndex + word.length,
          word: text.substring(foundIndex, foundIndex + word.length),
        });

        searchIndex = foundIndex + 1;
      }
    }

    // Sort matches by start position
    matches.sort((a, b) => a.start - b.start);

    // Remove overlapping matches (keep first occurrence)
    const nonOverlapping: typeof matches = [];
    for (const match of matches) {
      const lastMatch = nonOverlapping[nonOverlapping.length - 1];
      if (!lastMatch || match.start >= lastMatch.end) {
        nonOverlapping.push(match);
      }
    }

    // Build segments
    for (const match of nonOverlapping) {
      // Add text before forbidden word
      if (currentIndex < match.start) {
        segments.push({
          text: text.substring(currentIndex, match.start),
          isForbidden: false,
        });
      }

      // Add forbidden word
      segments.push({
        text: match.word,
        isForbidden: true,
      });

      currentIndex = match.end;
    }

    // Add remaining text
    if (currentIndex < text.length) {
      segments.push({
        text: text.substring(currentIndex),
        isForbidden: false,
      });
    }

    return segments;
  }

  /**
   * Get current configuration
   */
  public getConfig(): TC_AnalysisConfig {
    return { ...this.config };
  }
}
