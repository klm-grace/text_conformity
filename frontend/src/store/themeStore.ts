import { createStore } from 'aio-store/react';

const STORAGE_KEY = 'theme-preference';

// Get initial theme from localStorage or default to system
const getInitialMode = (): TC_ThemeMode => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'light' || stored === 'dark' || stored === 'system') {
    return stored;
  }
  return 'system';
};

// Check system preference
const getSystemTheme = (): TC_ResolvedTheme => {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

// Resolve theme based on mode
const resolveTheme = (mode: TC_ThemeMode): TC_ResolvedTheme => {
  if (mode === 'system') {
    return getSystemTheme();
  }
  return mode;
};

const initialMode = getInitialMode();

export const useThemeStore = createStore<TC_ThemeState>({
  mode: initialMode,
  resolvedTheme: resolveTheme(initialMode),
});

export const themeStore = {
  setMode(mode: TC_ThemeMode) {
    useThemeStore.set((store) => {
      store.mode = mode;
      store.resolvedTheme = resolveTheme(mode);
    });

    // Save to localStorage
    localStorage.setItem(STORAGE_KEY, mode);

    // Apply theme to document
    const resolved = resolveTheme(mode);
    document.documentElement.setAttribute('data-theme', resolved);
  },

  init() {
    // Apply initial theme
    const mode = useThemeStore.get('mode');
    const resolved = resolveTheme(mode);
    document.documentElement.setAttribute('data-theme', resolved);

    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      const currentMode = useThemeStore.get('mode');
      if (currentMode === 'system') {
        const newResolved = e.matches ? 'dark' : 'light';
        useThemeStore.set((store) => {
          store.resolvedTheme = newResolved;
        });
        document.documentElement.setAttribute('data-theme', newResolved);
      }
    });
  },
};
