import { z } from 'zod';
import { paginationConfig } from '../config/env';

/**
 * Zod schema for analyze text request
 */
export const analyzeTextSchema = z.object({
  text: z.string()
    .min(1, 'Text cannot be empty')
    .max(10000, 'Text is too long (maximum 10,000 characters)'),
});

/**
 * Zod schema for history query parameters
 */
export const historyQuerySchema = z.object({
  page: z.coerce
    .number()
    .int('Page must be an integer')
    .min(1, 'Page must be at least 1')
    .default(1),
  limit: z.coerce
    .number()
    .int('Limit must be an integer')
    .min(1, 'Limit must be at least 1')
    .max(paginationConfig.maxPageSize, `Limit cannot exceed ${paginationConfig.maxPageSize}`)
    .default(paginationConfig.defaultPageSize),
});

export type TC_ValidatedAnalyzeRequest = z.infer<typeof analyzeTextSchema>;
export type TC_ValidatedHistoryQuery = z.infer<typeof historyQuerySchema>;
