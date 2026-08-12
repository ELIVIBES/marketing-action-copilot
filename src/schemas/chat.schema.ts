import { z } from "zod";

export const chatRoleSchema = z.enum(["user", "assistant", "system"]);

const chatHistoryMessageSchema = z.object({
  role: chatRoleSchema,
  content: z.string().min(1).max(8000),
});

/**
 * Validates the request body sent to the `copilot-chat` Netlify Function.
 */
export const chatRequestSchema = z.object({
  sessionId: z.string().min(1),
  message: z.string().trim().min(1).max(4000),
  history: z.array(chatHistoryMessageSchema).max(50).default([]),
  businessId: z.string().min(1).nullable().optional().transform((v) => v ?? null),
});

export type ChatRequestPayload = z.infer<typeof chatRequestSchema>;

/**
 * Validates the response returned by the `copilot-chat` function before
 * it is shown to the user or persisted as a `ChatMessage`.
 */
export const chatResponseSchema = z.object({
  reply: z.string().trim().min(1).max(8000),
});

export type ChatResponsePayload = z.infer<typeof chatResponseSchema>;
