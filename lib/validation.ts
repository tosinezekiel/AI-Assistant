import { z } from 'zod';

export const chatPromptSchema = z.object({
  prompt: z
    .string()
    .min(1, 'Prompt cannot be empty')
    .max(4000, 'Prompt exceeds maximum length of 4000 characters')
    .trim(),
  chatId: z.string().min(1, 'Chat ID is required'),
});

export type ChatPromptInput = z.infer<typeof chatPromptSchema>;
