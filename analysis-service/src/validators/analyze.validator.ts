import { z } from 'zod';

/**
 * Zod schema for analyze request validation
 */
export const analyzeRequestSchema = z.object({
  text: z.string()
    .min(1, 'Text cannot be empty')
    .max(10000, 'Text is too long (maximum 10,000 characters)'),
});

export type TC_ValidatedAnalyzeRequest = z.infer<typeof analyzeRequestSchema>;
