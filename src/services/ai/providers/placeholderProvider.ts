import type {
  AiProvider,
  AiCompletionRequest,
  AiServiceResult,
} from "../types";

/**
 * PLACEHOLDER PROVIDER — Phase 0 only.
 *
 * This provider does not call any real AI vendor. It exists so the rest of
 * the application (Netlify Functions, service layer, future UI) can be
 * wired end-to-end against the `AiProvider` interface before a real vendor
 * integration (OpenAI, Anthropic, etc.) is added in a later phase.
 *
 * It is intentionally obvious that this is not production behavior:
 * responses are static and clearly labeled. Do not remove this label when
 * replacing the provider — replace the whole file instead.
 */
export function createPlaceholderProvider(): AiProvider {
  return {
    name: "placeholder",
    async complete(_request: AiCompletionRequest): Promise<AiServiceResult> {
      return {
        ok: true,
        data: {
          content:
            "[[PLACEHOLDER PROVIDER RESPONSE — no AI vendor is connected yet. " +
            "Replace src/services/ai/aiProvider.ts's selected provider in a later phase.]]",
        },
      };
    },
  };
}
