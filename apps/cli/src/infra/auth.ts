// =============================================================================
// Authentication Middleware - API key validation for the bloom server
// =============================================================================

import { type ApiKey, listApiKeys, validateApiKey } from "./api-keys";

// =============================================================================
// Types
// =============================================================================

export interface AuthResult {
  authenticated: boolean;
  apiKey?: ApiKey;
}

// =============================================================================
// Middleware
// =============================================================================

/**
 * Check if any API keys exist. If none exist, auth is not enforced
 * (backwards compatibility for local-only usage).
 */
export function isAuthEnabled(): boolean {
  const keys = listApiKeys(true);
  return keys.length > 0;
}

/**
 * Extract an API key from the request.
 * Supports:
 *   - Authorization: Bearer <key>
 *   - X-API-Key: <key>
 *   - ?api_key=<key> query parameter
 */
function extractKeyFromRequest(req: Request): string | null {
  // Check Authorization header
  const authHeader = req.headers.get("Authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }

  // Check X-API-Key header
  const apiKeyHeader = req.headers.get("X-API-Key");
  if (apiKeyHeader) {
    return apiKeyHeader;
  }

  // Check query parameter (useful for SSE connections)
  const url = new URL(req.url);
  const queryKey = url.searchParams.get("api_key");
  if (queryKey) {
    return queryKey;
  }

  return null;
}

/**
 * Authenticate a request using API key.
 *
 * When no API keys exist in the database, all requests are allowed
 * (local-only mode). Once at least one key is created, all API
 * requests require a valid key.
 */
export async function authenticateRequest(req: Request): Promise<AuthResult> {
  // If no keys exist, allow all requests (local-only mode)
  if (!isAuthEnabled()) {
    return { authenticated: true };
  }

  const rawKey = extractKeyFromRequest(req);
  if (!rawKey) {
    return { authenticated: false };
  }

  const apiKey = await validateApiKey(rawKey);
  if (!apiKey) {
    return { authenticated: false };
  }

  return { authenticated: true, apiKey };
}

/**
 * Create a 401 Unauthorized response.
 */
export function unauthorizedResponse(): Response {
  return Response.json(
    { error: "Unauthorized. Provide a valid API key via Authorization: Bearer <key> or X-API-Key header." },
    {
      status: 401,
      headers: { "WWW-Authenticate": "Bearer" },
    }
  );
}
