/**
 * Error Handling Utilities
 */

export function getErrorMessage(error: unknown, defaultMessage: string = 'Une erreur est survenue'): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return defaultMessage;
}
