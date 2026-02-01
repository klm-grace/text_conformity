/**
 * Application Constants
 */

export const MAX_TEXT_LENGTH = 10000;
export const PAGE_SIZE = 5;
export const LOCALE = 'fr-FR';

export const SCORE_THRESHOLDS = {
  HIGH: 70,
  MEDIUM: 40,
} as const;

export const ITEMS_PER_PAGE_OPTIONS = [
  { value: 5, label: "5 éléments" },
  { value: 10, label: "10 éléments" },
  { value: 20, label: "20 éléments" },
  { value: 50, label: "50 éléments" },
];
