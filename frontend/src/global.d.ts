/**
 * Global Type Definitions for Frontend
 * All types are prefixed with TC_ to avoid collisions
 */

declare global {
  // Entity Types
  interface TC_ParsedTextSegment {
    text: string;
    isForbidden: boolean;
  }

  interface TC_Analysis {
    id: string;
    text: string;
    score: number;
    createdAt: string;
    parsedText?: TC_ParsedTextSegment[];
  }

  // API Response Types
  interface TC_AnalyzeResponse {
    success: true;
    data: TC_Analysis;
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

  interface TC_ChartDataItem {
    date: string;
    avgScore: number;
    count: number;
  }

  interface TC_StatsData {
    total: number;
    avgScore: number;
    chartData: TC_ChartDataItem[];
  }

  interface TC_StatsResponse {
    success: boolean;
    data: TC_StatsData;
  }

  interface TC_SettingsResponse {
    success: boolean;
    data: Omit<TC_SettingsState, "isLoading">;
  }

  // Logging Types
  interface TC_LogEntry {
    timestamp: string;
    type: string;
    intent: string;
    service: string;
    flow?: string;
    message: string;
    data?: Record<string, unknown>;
    error?: string;
  }

  // UI State Types
  type TC_ScoreLevel = "high" | "medium" | "low";

  type TC_NotificationColors = {
    border: string;
    text: string;
  };

  interface TC_UIState {
    isLoading: boolean;
    error: string | null;
    currentAnalysis: TC_Analysis | null;
  }

  // Component Props
  interface TC_PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
  }

  interface TC_DeleteAnalysisConfirmProps {
    text: string;
    onConfirm: () => void;
  }

  interface TC_DeleteAllAnalysesConfirmProps {
    onConfirm: () => void;
  }

  interface TC_ResetDataConfirmProps {
    onConfirm: () => void;
  }

  // Store State Types
  interface TC_ModalState {
    isOpen: boolean;
    content: unknown;
    externalyStyled?: boolean;
  }

  interface TC_HeightState {
    terminalHeight: number;
  }

  interface TC_NotificationState {
    isVisible: boolean;
    message: string;
    type: "info" | "success" | "warning" | "error";
    delay: number;
  }

  interface TC_SettingsState {
    baseScore: number;
    lengthThreshold: number;
    lengthBonus: number;
    forbiddenWords: string[];
    forbiddenWordPenalty: number;
    minScore: number;
    maxScore: number;
    isLoading: boolean;
  }

  type TC_ThemeMode = "light" | "dark" | "system";
  type TC_ResolvedTheme = "light" | "dark";

  interface TC_ThemeState {
    mode: TC_ThemeMode;
    resolvedTheme: TC_ResolvedTheme;
  }

  interface TC_DataState {
    stats: TC_StatsData;
    recentHistory: TC_Analysis[];
    historyPage: {
      data: TC_Analysis[];
      currentPage: number;
      totalPages: number;
      total: number;
    };
    itemsPerPage: number;
    isInitializingData: boolean;
    isLoadingStats: boolean;
    isLoadingRecent: boolean;
    isLoadingHistory: boolean;
    isShuffling: boolean;
  }

  interface TC_CurrentAnalysisState {
    analysis: TC_Analysis | null;
  }

  interface TC_AnalysisDetailModalProps {
    analysis: TC_Analysis;
  }

  interface TC_HistoryTableRowProps {
    analysis: TC_Analysis;
  }

  interface TC_DropdownProps {
    value: number;
    options: Array<{ value: number; label: string }>;
    onChange: (value: number) => void;
    label?: string;
  }

  interface TC_EditAnalysisModalProps {
    analysis: TC_Analysis;
  }
}

export {};
