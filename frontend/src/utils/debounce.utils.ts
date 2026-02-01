/**
 * Debounce utility (leading edge throttle)
 * - First call executes IMMEDIATELY
 * - Subsequent calls within delay period are IGNORED
 * - After delay expires, next call executes immediately again
 *
 * Perfect for preventing spam clicks on buttons
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number = 2000,
): (...args: Parameters<T>) => void {
  let canExecute = true;

  return function throttled(...args: Parameters<T>) {
    if (!canExecute) return;

    // Execute immediately
    func(...args);

    // Block further calls for delay period
    canExecute = false;
    setTimeout(() => {
      canExecute = true;
    }, delay);
  };
}
