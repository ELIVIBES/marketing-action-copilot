import type { Handler } from "@netlify/functions";
import { marketingAuditInputSchema, marketingAuditOutputSchema } from "../../src/schemas/audit.schema";
import { verifyAuthHeader } from "./_shared/firebaseAdmin";
import { fail, methodNotAllowed, ok, parseJsonBody } from "./_shared/http";

/**
 * POST /.netlify/functions/marketing-audit
 *
 * Input contract:  MarketingAuditInputPayload (src/schemas/audit.schema.ts)
 * Output contract: MarketingAuditOutput        (src/schemas/audit.schema.ts)
 *
 * Phase 0: validates the request and auth, then returns a clearly-labeled
 * placeholder result. It does NOT call an AI provider yet and does NOT
 * write to Firestore yet — that lands with the real audit flow in a later
 * phase. The point of this file is to lock in the input/output contract
 * and the auth + validation pipeline so the real implementation only has
 * to fill in the middle.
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

  const parsedInput = marketingAuditInputSchema.safeParse(rawBody);
  if (!parsedInput.success) {
    return fail(400, "Invalid audit input.", parsedInput.error.flatten());
  }

  try {
    // TODO(Phase 1+): call the AI service layer (src/services/ai) with a
    // prompt built from parsedInput.data, then validate its output below.
    const placeholderOutput = {
      summary:
        "[[PLACEHOLDER]] This is a stubbed audit summary. The AI analysis " +
        "pipeline is not implemented in Phase 0.",
      findings: [
        {
          id: "placeholder-finding-1",
          title: "Placeholder finding",
          category: "other" as const,
          severity: "low" as const,
          description:
            "This finding is a placeholder returned by the Phase 0 scaffold.",
        },
      ],
    };

    const parsedOutput = marketingAuditOutputSchema.safeParse(placeholderOutput);
    if (!parsedOutput.success) {
      // Guards against ever shipping untrusted/malformed AI output, even
      // once a real provider is wired in.
      return fail(502, "AI output failed validation.", parsedOutput.error.flatten());
    }

    return ok(parsedOutput.data);
  } catch (err) {
    return fail(500, "Unexpected error generating the marketing audit.", {
      message: err instanceof Error ? err.message : "Unknown error",
    });
  }
};
