/**
 * Score and Date Utility Functions
 */

import { LOCALE } from '../constants';

/**
 * Format date to French locale with full time
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString(LOCALE, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Format date to short French format with time
 */
export function formatDateShort(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString(LOCALE, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
