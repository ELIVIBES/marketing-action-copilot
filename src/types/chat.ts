import type { BaseEntity, DocId } from "./common";

/**
 * Firestore collection: `chatSessions/{sessionId}`
 * Groups a conversation between the user and the marketing copilot,
 * optionally scoped to a business/recommendation/action plan context.
 */
export interface ChatSession extends BaseEntity {
  businessId: DocId | null;
  title: string;
  context: ChatSessionContext;
}

export type ChatSessionContext =
  | { type: "general" }
  | { type: "audit"; auditId: DocId }
  | { type: "recommendation"; recommendationId: DocId }
  | { type: "action_plan"; actionPlanId: DocId };

/**
 * Firestore collection: `chatMessages/{messageId}`
 * Individual turn in a `ChatSession`. Kept as its own collection (rather
 * than a subcollection array on the session) so messages can be queried,
 * paginated, and streamed independently.
 */
export interface ChatMessage extends BaseEntity {
  sessionId: DocId;
  role: ChatRole;
  content: string;
}

export type ChatRole = "user" | "assistant" | "system";
