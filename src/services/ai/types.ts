/**
 * Provider-agnostic AI service contract.
 *
 * Nothing in the application should import a specific AI vendor's SDK
 * directly (e.g. `openai`, `@anthropic-ai/sdk`). Instead, code depends on
 * this interface, and a concrete provider implementation is selected once,
 * in `aiProvider.ts`. This keeps a future provider swap (or a multi-provider
 * fallback strategy) to a single file.
 *
 * This file (and everything under services/ai) is intended to run ONLY in
 * Netlify Functions (server-side). It must never be imported from browser
 * code, because implementations hold private API keys.
 */

export interface AiMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AiCompletionRequest {
  messages: AiMessage[];
  /** Soft cap on response length; providers may clamp further. */
  maxOutputTokens?: number;
  /** 0-1, lower = more deterministic. Useful for structured JSON output. */
  temperature?: number;
  /**
   * When true, the provider should be instructed (via prompting and/or a
   * native JSON mode, if available) to return a single JSON object and
   * nothing else. Callers are still responsible for parsing and validating
   * the result against a Zod schema — this flag is a hint, not a guarantee.
   */
  jsonMode?: boolean;
}

export interface AiCompletionResponse {
  content: string;
  /** Present when the provider reports usage; useful for logging/limits. */
  usage?: {
    inputTokens: number;
    outputTokens: number;
  };
}

export type AiServiceError =
  | { type: "config_error"; message: string }
  | { type: "provider_error"; message: string; statusCode?: number }
  | { type: "invalid_response"; message: string };

export type AiServiceResult =
  | { ok: true; data: AiCompletionResponse }
  | { ok: false; error: AiServiceError };

/**
 * The interface every AI provider implementation must satisfy.
 */
export interface AiProvider {
  readonly name: string;
  complete(request: AiCompletionRequest): Promise<AiServiceResult>;
}
