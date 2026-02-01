/**
 * Global Type Definitions for Backend API
 * All types are prefixed with TC_ to avoid collisions
 */

declare global {
  // Configuration Types
  interface TC_ServerConfig {
    nodeEnv: string;
    port: number;
    logLevel: string;
  }

  interface TC_DatabaseConfig {
    host: string;
    port: number;
    database: string;
    username: string;
    password: string;
    synchronize: boolean;
    logging: boolean;
  }

  interface TC_AnalysisServiceConfig {
    url: string;
    timeout: number;
  }

  interface TC_PaginationConfig {
    defaultPageSize: number;
    maxPageSize: number;
  }

  // Entity Types
  interface TC_Analysis {
    id: string;
    text: string;
    score: number;
    createdAt: Date;
    parsedText?: TC_ParsedTextSegment[];
  }

  // Request/Response Types
  interface TC_AnalyzeRequest {
    text: string;
  }

  interface TC_AnalyzeResponse {
    success: true;
    data: TC_Analysis;
  }

  interface TC_HistoryQueryParams {
    page?: number;
    limit?: number;
  }

  interface TC_PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  }

  interface TC_HistoryResponse {
    success: true;
    data: TC_Analysis[];
    pagination: TC_PaginationMeta;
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
    database: {
      connected: boolean;
    };
  }

  // Service Types
  interface TC_ParsedTextSegment {
    text: string;
    isForbidden: boolean;
  }

  interface TC_AnalysisServiceResult {
    score: number;
    details: {
      baseScore: number;
      lengthBonus: number;
      forbiddenWordsFound: string[];
      totalPenalty: number;
    };
    parsedText: TC_ParsedTextSegment[];
  }

  interface TC_AnalysisServiceResponse {
    success: boolean;
    data: TC_AnalysisServiceResult;
  }

  // Repository Types
  interface TC_PaginationParams {
    page: number;
    limit: number;
  }

  interface TC_PaginatedResult<T> {
    data: T[];
    pagination: TC_PaginationMeta;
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
