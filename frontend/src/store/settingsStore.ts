import { createStore } from "aio-store/react";
import { analysisApi } from "../services/api.analysis";

export const useSettingsStore = createStore<TC_SettingsState>({
  baseScore: 50,
  lengthThreshold: 100,
  lengthBonus: 20,
  forbiddenWords: [],
  forbiddenWordPenalty: 10,
  minScore: 0,
  maxScore: 100,
  isLoading: false,
});

export const settingsStore = {
  async loadSettings() {
    useSettingsStore.set((store) => {
      store.isLoading = true;
    });

    try {
      const response = await analysisApi.getSettings();
      if (response.success) {
        useSettingsStore.set((store) => {
          store.baseScore = response.data.baseScore;
          store.lengthThreshold = response.data.lengthThreshold;
          store.lengthBonus = response.data.lengthBonus;
          store.forbiddenWords = response.data.forbiddenWords;
          store.forbiddenWordPenalty = response.data.forbiddenWordPenalty;
          store.minScore = response.data.minScore;
          store.maxScore = response.data.maxScore;
          store.isLoading = false;
        });
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
      useSettingsStore.set((store) => {
        store.isLoading = false;
      });
    }
  },
};
