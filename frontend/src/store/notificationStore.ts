import { createStore } from 'aio-store/react';

export const useNotificationStore = createStore<TC_NotificationState>({
  isVisible: false,
  message: '',
  type: 'info',
  delay: 0,
});

export const notification = {
  delay(ms: number) {
    useNotificationStore.set((store) => {
      store.delay = ms;
    });
    return this;
  },

  info(message: string) {
    this.show(message, 'info');
  },

  success(message: string) {
    this.show(message, 'success');
  },

  warning(message: string) {
    this.show(message, 'warning');
  },

  error(message: string) {
    this.show(message, 'error');
  },

  show(message: string, type: TC_NotificationState['type']) {
    const delayMs = useNotificationStore.get().delay;

    const showNotification = () => {
      useNotificationStore.set((store) => {
        store.isVisible = true;
        store.message = message;
        store.type = type;
        store.delay = 0; // Reset delay after use
      });

      // Auto-close after 3 seconds
      setTimeout(() => {
        this.hide();
      }, 3000);
    };

    // Apply delay if set, otherwise show immediately
    if (delayMs > 0) {
      setTimeout(showNotification, delayMs);
    } else {
      showNotification();
    }
  },

  hide() {
    useNotificationStore.set((store) => {
      store.isVisible = false;
    });
  },
};
