import type {
  AiProvider,
  AiCompletionRequest,
  AiServiceResult,
} from "../types";

/**
 * EXAMPLE / NOT WIRED UP — template for a real HTTP-based AI provider.
 *
 * Renamed with a `.example.ts` suffix so it is never accidentally imported.
 * When implementing a real provider in a later phase:
 *
 *   1. Copy this file to `openaiProvider.ts` (or similar) in this folder.
 *   2. Fill in the vendor's endpoint, auth header, and request/response shape.
 *   3. Read the API key from `process.env` (Netlify Function runtime only —
 *      never from `import.meta.env` / `VITE_*`).
 *   4. Select it in `aiProvider.ts`.
 *
 * This file intentionally does not compile against a real API — it is
 * documentation-as-code, not a runnable provider.
 */
export function createHttpProviderExample(config: {
  apiKey: string;
  endpoint: string;
  model: string;
}): AiProvider {
  return {
    name: "http-example",
    async complete(request: AiCompletionRequest): Promise<AiServiceResult> {
      try {
        const response = await fetch(config.endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${config.apiKey}`,
          },
          body: JSON.stringify({
            model: config.model,
            messages: request.messages,
            max_tokens: request.maxOutputTokens ?? 1000,
            temperature: request.temperature ?? 0.4,
          }),
        });

        if (!response.ok) {
          return {
            ok: false,
            error: {
              type: "provider_error",
              message: `AI provider returned HTTP ${response.status}`,
              statusCode: response.status,
            },
          };
        }

        const json = (await response.json()) as {
          content?: string;
        };

        if (!json.content) {
          return {
            ok: false,
            error: {
              type: "invalid_response",
              message: "AI provider response did not include content",
            },
          };
        }

        return { ok: true, data: { content: json.content } };
      } catch (err) {
        return {
          ok: false,
          error: {
            type: "provider_error",
            message: err instanceof Error ? err.message : "Unknown error",
          },
        };
      }
    },
  };
}
