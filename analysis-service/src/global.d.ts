/**
 * Global Type Definitions for Analysis Service
 * All types are prefixed with TC_ to avoid collisions
 */

declare global {
  // Configuration Types
  interface TC_AnalysisConfig {
    baseScore: number;
    lengthThreshold: number;
    lengthBonus: number;
    forbiddenWords: string[];
    forbiddenWordPenalty: number;
    minScore: number;
    maxScore: number;
  }

  interface TC_ServerConfig {
    nodeEnv: string;
    port: number;
    logLevel: string;
  }

  // Analysis Types
  interface TC_AnalysisDetails {
    baseScore: number;
    lengthBonus: number;
    forbiddenWordsFound: string[];
    totalPenalty: number;
  }

  interface TC_AnalysisResult {
    score: number;
    details: TC_AnalysisDetails;
    parsedText: TC_ParsedTextSegment[];
  }

  interface TC_ParsedTextSegment {
    text: string;
    isForbidden: boolean;
  }

  // Request/Response Types
  interface TC_AnalyzeRequest {
    text: string;
  }

  interface TC_AnalyzeResponse {
    success: boolean;
    data: TC_AnalysisResult;
  }

  interface TC_ErrorResponse {
    success: false;
    error: string;
    details?: unknown;
  }

  interface TC_HealthResponse {
    status: string;
    service: string;
    timestamp: string;
    uptime: number;
  }

  // Logger Types - imported from types/logger.types.ts for runtime use
  // See src/types/logger.types.ts for enum definitions
  interface TC_LogEntry {
    type: import('./types/logger.types').TC_LogType;
    intent: import('./types/logger.types').TC_LogIntent;
    service: string;
    flow?: string;
    message: string;
    data?: Record<string, unknown>;
    error?: string;
  }
}

export {};
