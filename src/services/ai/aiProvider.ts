import type { AiProvider } from "./types";
import { createPlaceholderProvider } from "./providers/placeholderProvider";

/**
 * Single point of control for which AI vendor backs the application.
 *
 * Server-side only (Netlify Functions). Swapping providers later means
 * changing the implementation returned here — nothing else in the
 * codebase should need to change, because everything else depends on the
 * `AiProvider` interface in `types.ts`.
 *
 * Phase 0: always returns the placeholder provider. A later phase wires
 * this to a real vendor using `AI_PROVIDER` / `AI_API_KEY` (see
 * .env.example) and a concrete provider module such as
 * `providers/openaiProvider.ts`.
 */
let cachedProvider: AiProvider | null = null;

export function getAiProvider(): AiProvider {
  if (cachedProvider) return cachedProvider;

  const providerName = process.env.AI_PROVIDER ?? "placeholder";

  switch (providerName) {
    case "placeholder":
    default:
      cachedProvider = createPlaceholderProvider();
      break;
  }

  return cachedProvider;
}
