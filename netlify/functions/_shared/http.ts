import type { HandlerResponse } from "@netlify/functions";

/**
 * Consistent JSON response shape across all functions:
 *   success: { ok: true, data: T }
 *   failure: { ok: false, error: { message: string, details?: unknown } }
 */
export function jsonResponse(
  statusCode: number,
  body: Record<string, unknown>
): HandlerResponse {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export function ok(data: unknown, statusCode = 200): HandlerResponse {
  return jsonResponse(statusCode, { ok: true, data });
}

export function fail(
  statusCode: number,
  message: string,
  details?: unknown
): HandlerResponse {
  return jsonResponse(statusCode, { ok: false, error: { message, details } });
}

export function methodNotAllowed(allowed: string[]): HandlerResponse {
  return {
    statusCode: 405,
    headers: { Allow: allowed.join(", "), "Content-Type": "application/json" },
    body: JSON.stringify({
      ok: false,
      error: { message: `Method not allowed. Use ${allowed.join(" or ")}.` },
    }),
  };
}

export function parseJsonBody<T = unknown>(body: string | null): T | null {
  if (!body) return null;
  try {
    return JSON.parse(body) as T;
  } catch {
    return null;
  }
}
