import { createStore } from "aio-store/react";

export const useHeightStore = createStore<TC_HeightState>({
  terminalHeight: 200,
});

export const heightStore = {
  adjustHeight(height: number) {
    useHeightStore.set((store) => {
      store.terminalHeight = height;
    });
  },
};
