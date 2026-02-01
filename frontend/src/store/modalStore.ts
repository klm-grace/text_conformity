import { createStore } from "aio-store/react";

export const useModalStore = createStore<TC_ModalState>({
  isOpen: false,
  content: null,
  externalyStyled: false,
});

export const modal = {
  setContent(content: unknown) {
    useModalStore.set((store) => {
      store.content = content;
    });
    return this;
  },

  open(externalyStyled: boolean = false) {
    useModalStore.set((store) => {
      store.isOpen = true;
      store.externalyStyled = externalyStyled;
    });
  },

  close(clean: boolean = true) {
    useModalStore.set((store) => {
      store.isOpen = false;
      if (clean) {
        store.content = null;
      }
    });
  },
};
