import { createStore } from "aio-store/react";
import { analysisApi } from "../services/api.analysis";

export const useDataStore = createStore<TC_DataState>({
  stats: {
    total: 0,
    avgScore: 0,
    chartData: [],
  },
  recentHistory: [],
  historyPage: {
    data: [],
    currentPage: 1,
    totalPages: 1,
    total: 0,
  },
  itemsPerPage: 5,
  isInitializingData: false,
  isLoadingStats: false,
  isLoadingRecent: false,
  isLoadingHistory: false,
  isShuffling: false,
});

export const dataStore = {
  setStats(stats: TC_DataState["stats"]) {
    useDataStore.set((store) => {
      store.stats = stats;
      store.isLoadingStats = false;
    });
  },

  setRecentHistory(history: TC_Analysis[]) {
    useDataStore.set((store) => {
      store.recentHistory = history;
      store.isLoadingRecent = false;
    });
  },

  setHistoryPage(data: TC_Analysis[], page: number, totalPages: number, total: number) {
    useDataStore.set((store) => {
      store.historyPage.data = data;
      store.historyPage.currentPage = page;
      store.historyPage.totalPages = totalPages;
      store.historyPage.total = total;
      store.isLoadingHistory = false;
    });
  },

  addRecentAnalysis(analysis: TC_Analysis) {
    useDataStore.set((store) => {
      store.recentHistory = [analysis, ...store.recentHistory.slice(0, 2)];
    });
  },

  setLoadingStats(loading: boolean) {
    useDataStore.set((store) => {
      store.isLoadingStats = loading;
    });
  },

  setLoadingRecent(loading: boolean) {
    useDataStore.set((store) => {
      store.isLoadingRecent = loading;
    });
  },

  setLoadingHistory(loading: boolean) {
    useDataStore.set((store) => {
      store.isLoadingHistory = loading;
    });
  },

  setShuffling(shuffling: boolean) {
    useDataStore.set((store) => {
      store.isShuffling = shuffling;
    });
  },

  setItemsPerPage(itemsPerPage: number) {
    useDataStore.set((store) => {
      store.itemsPerPage = itemsPerPage;
    });
  },

  async loadData() {
    try {
      useDataStore.set((store) => {
        store.isInitializingData = true;
      });

      const itemsPerPage = useDataStore.get("itemsPerPage");
      await Promise.all([analysisApi.getStats(), analysisApi.getHistory({ page: 1, limit: itemsPerPage })]);
    } catch (err) {
      console.error("Error loading data:", err);
    } finally {
      useDataStore.set((store) => {
        store.isInitializingData = false;
      });
    }
  },

  async refreshHistory() {
    const { currentPage } = useDataStore.get("historyPage");
    const itemsPerPage = useDataStore.get("itemsPerPage");
    try {
      await analysisApi.getHistory({ page: currentPage, limit: itemsPerPage });
    } catch (err) {
      console.error("Error refreshing history:", err);
    }
  },
};
