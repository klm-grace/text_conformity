import { createStore } from "aio-store/react";

export const useCurrentAnalysisStore = createStore<TC_CurrentAnalysisState>({
  analysis: null,
});

export const currentAnalysisStore = {
  setAnalysis(analysis: TC_Analysis | null) {
    useCurrentAnalysisStore.set((store) => {
      store.analysis = analysis;
    });
  },
};
