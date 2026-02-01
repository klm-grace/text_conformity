import { dataStore, useDataStore } from "../store/dataStore";
import { apiCore } from "./api.core";

/**
 * Analysis API Service
 * Analysis-specific API methods using api.core
 */
class AnalysisApiService {
  /**
   * Analyze text
   */
  async analyzeText(text: string): Promise<TC_AnalyzeResponse> {
    try {
      const response = await apiCore.client.post<TC_AnalyzeResponse>("/analyze", {
        text,
      });

      // Add to recent history in store
      dataStore.addRecentAnalysis(response.data.data);

      return response.data;
    } catch (error) {
      throw apiCore.transformError(error, "Failed to analyze text");
    }
  }

  /**
   * Get analysis history with pagination
   */
  async getHistory(params: { page: number; limit: number }): Promise<TC_HistoryResponse> {
    try {
      dataStore.setLoadingHistory(true);
      const response = await apiCore.client.get<TC_HistoryResponse>("/history", {
        params,
      });

      // Update history page store
      dataStore.setHistoryPage(
        response.data.data,
        response.data.pagination.page,
        response.data.pagination.totalPages,
        response.data.pagination.total,
      );

      // Update recent history with first 3 items from page 1
      if (params.page === 1) {
        dataStore.setRecentHistory(response.data.data.slice(0, 3));
      }

      return response.data;
    } catch (error) {
      dataStore.setLoadingHistory(false);
      throw apiCore.transformError(error, "Impossible de charger l'historique");
    }
  }

  /**
   * Get statistics (total, avgScore, chartData)
   */
  async getStats(): Promise<TC_StatsData> {
    try {
      dataStore.setLoadingStats(true);
      const response = await apiCore.client.get<TC_StatsResponse>("/stats");

      // Update store
      dataStore.setStats(response.data.data);

      return response.data.data;
    } catch (error) {
      dataStore.setLoadingStats(false);
      throw apiCore.transformError(error, "Impossible de charger les statistiques");
    }
  }

  /**
   * Connect to SSE stream for real-time stats updates
   */
  connectToStatsStream(): EventSource {
    return apiCore.connectToSSE(
      "/stats/stream",
      (data) => {
        if (data.type === "stats-update") {
          dataStore.setStats(data.data);
        }
      },
      () => {
        // Handle error silently
      },
    );
  }

  /**
   * Get settings
   */
  async getSettings(): Promise<TC_SettingsResponse> {
    try {
      const response = await apiCore.client.get<TC_SettingsResponse>("/settings");
      return response.data;
    } catch (error) {
      throw apiCore.transformError(error, "Failed to load settings");
    }
  }

  /**
   * Update analysis by ID
   */
  async updateAnalysis(id: string, text: string): Promise<TC_AnalyzeResponse> {
    try {
      const response = await apiCore.client.put<TC_AnalyzeResponse>(`/analyze/${id}`, {
        text,
      });

      // Update recent history if exists
      dataStore.addRecentAnalysis(response.data.data);

      return response.data;
    } catch (error) {
      throw apiCore.transformError(error, "Impossible de mettre à jour l'analyse");
    }
  }

  /**
   * Delete analysis by ID
   */
  async deleteAnalysis(id: string): Promise<void> {
    try {
      await apiCore.client.delete(`/analyze/${id}`);

      // Get current page info
      const currentPage = useDataStore.get("historyPage.currentPage");
      const currentData = useDataStore.get("historyPage.data");
      const itemsPerPage = useDataStore.get("itemsPerPage");

      // If deleting last item on page and not on page 1, go to previous page
      const pageToFetch = currentData.length === 1 && currentPage > 1 ? currentPage - 1 : currentPage;

      await Promise.all([this.getStats(), this.getHistory({ page: pageToFetch, limit: itemsPerPage })]);
    } catch (error) {
      throw apiCore.transformError(error, "Impossible de supprimer l'analyse");
    }
  }

  /**
   * Delete all analyses
   */
  async deleteAllAnalyses(): Promise<void> {
    try {
      await apiCore.client.delete("/analyze");

      // Reset store to initial state
      useDataStore.reset();
    } catch (error) {
      throw apiCore.transformError(error, "Impossible de supprimer toutes les analyses");
    }
  }

  /**
   * Reset data
   */
  async resetData(): Promise<void> {
    try {
      dataStore.setShuffling(true);
      await apiCore.client.post("/reset");

      // Simulate delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // After reset, refresh all data
      await this.refreshAllData();

      dataStore.setShuffling(false);
    } catch (error) {
      dataStore.setShuffling(false);
      throw apiCore.transformError(error, "Impossible de réinitialiser les données");
    }
  }

  /**
   * Refresh all data (stats and history page 1)
   */
  async refreshAllData(): Promise<void> {
    try {
      const itemsPerPage = useDataStore.get("itemsPerPage");
      await Promise.all([this.getStats(), this.getHistory({ page: 1, limit: itemsPerPage })]);
    } catch (error) {
      throw apiCore.transformError(error, "Impossible de rafraîchir les données");
    }
  }
}

export const analysisApi = new AnalysisApiService();
