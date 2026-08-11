import type { Handler } from "@netlify/functions";
import { z } from "zod";
import { actionPlanOutputSchema } from "../../src/schemas/actionPlan.schema";
import { verifyAuthHeader } from "./_shared/firebaseAdmin";
import { fail, methodNotAllowed, ok, parseJsonBody } from "./_shared/http";

/**
 * POST /.netlify/functions/generate-action-plan
 *
 * Input contract:  { recommendationId: string }
 * Output contract: ActionPlanOutput (src/schemas/actionPlan.schema.ts)
 *
 * Phase 0: validates the request and auth, then returns a clearly-labeled
 * placeholder plan. Real implementation (fetching the recommendation from
 * Firestore, calling the AI service layer, persisting the result) lands in
 * a later phase.
 */
const requestSchema = z.object({
  recommendationId: z.string().min(1),
});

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

  const parsedRequest = requestSchema.safeParse(rawBody);
  if (!parsedRequest.success) {
    return fail(400, "Invalid request.", parsedRequest.error.flatten());
  }

  try {
    // TODO(Phase 1+): load the Recommendation doc, call the AI service
    // layer to draft goal + ordered tasks, then validate below.
    const placeholderOutput = {
      recommendationId: parsedRequest.data.recommendationId,
      title: "[[PLACEHOLDER]] Action plan",
      goal: "This is a stubbed action plan goal from the Phase 0 scaffold.",
      tasks: [
        { title: "Placeholder task one", description: null, order: 0 },
        { title: "Placeholder task two", description: null, order: 1 },
      ],
    };

    const parsedOutput = actionPlanOutputSchema.safeParse(placeholderOutput);
    if (!parsedOutput.success) {
      return fail(502, "AI output failed validation.", parsedOutput.error.flatten());
    }

    return ok(parsedOutput.data);
  } catch (err) {
    return fail(500, "Unexpected error generating the action plan.", {
      message: err instanceof Error ? err.message : "Unknown error",
    });
  }
};
