import type { Handler } from "@netlify/functions";
import { chatRequestSchema, chatResponseSchema } from "../../src/schemas/chat.schema";
import { getAiProvider } from "../../src/services/ai/aiProvider";
import { verifyAuthHeader } from "./_shared/firebaseAdmin";
import { fail, methodNotAllowed, ok, parseJsonBody } from "./_shared/http";

/**
 * POST /.netlify/functions/copilot-chat
 *
 * Input contract:  ChatRequestPayload  (src/schemas/chat.schema.ts)
 * Output contract: ChatResponsePayload (src/schemas/chat.schema.ts)
 *
 * Phase 0: this is the one function wired all the way to the AI service
 * abstraction (src/services/ai), but the active provider is the
 * placeholder — so it proves the request/response/validation pipeline end
 * to end without depending on a real AI vendor yet. Persisting the
 * resulting ChatMessage documents to Firestore is left for a later phase.
 */
export const handler: Handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return methodNotAllowed(["POST"]);
  }

  const authedUser = await verifyAuthHeader(event.headers.authorization);
  if (!authedUser) {
    return fail(401, "Missing or invalid authentication token.");
  }

  const rawBody = parseJsonBody(event.body);
  if (!rawBody) {
    return fail(400, "Request body must be valid JSON.");
  }

  const parsedRequest = chatRequestSchema.safeParse(rawBody);
  if (!parsedRequest.success) {
    return fail(400, "Invalid chat request.", parsedRequest.error.flatten());
  }

  try {
    const provider = getAiProvider();
    const result = await provider.complete({
      messages: [
        {
          role: "system",
          content:
            "You are the Marketing Action Copilot, a helpful marketing strategy assistant.",
        },
        ...parsedRequest.data.history.map((m) => ({
          role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
          content: m.content,
        })),
        { role: "user", content: parsedRequest.data.message },
      ],
    });

    if (!result.ok) {
      return fail(502, "The AI service failed to respond.", result.error);
    }

    const parsedOutput = chatResponseSchema.safeParse({ reply: result.data.content });
    if (!parsedOutput.success) {
      return fail(502, "AI output failed validation.", parsedOutput.error.flatten());
    }

    return ok(parsedOutput.data);
  } catch (err) {
    return fail(500, "Unexpected error handling the chat request.", {
      message: err instanceof Error ? err.message : "Unknown error",
    });
  }
};
