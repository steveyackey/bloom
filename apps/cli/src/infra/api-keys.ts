// =============================================================================
// API Key Management - CRUD operations for API keys
// =============================================================================

import { randomUUIDv7 } from "bun";
import { getDatabase } from "./database";
import { createLogger } from "./logger";

const log = createLogger("api-keys");

// =============================================================================
// Types
// =============================================================================

export interface ApiKey {
  id: string;
  name: string;
  keyPrefix: string;
  createdAt: string;
  lastUsedAt: string | null;
  isActive: boolean;
}

interface ApiKeyRow {
  id: string;
  name: string;
  key_hash: string;
  key_prefix: string;
  created_at: string;
  last_used_at: string | null;
  is_active: number;
}

export interface CreateApiKeyResult {
  key: ApiKey;
  /** The raw API key - only returned at creation time, never stored */
  rawKey: string;
}

// =============================================================================
// Key Generation & Hashing
// =============================================================================

/**
 * Generate a cryptographically secure API key.
 * Format: bloom_<32 random hex chars> (e.g., bloom_a1b2c3d4e5f6...)
 */
function generateRawKey(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `bloom_${hex}`;
}

/**
 * Hash an API key using SHA-256 for secure storage.
 */
async function hashKey(rawKey: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(rawKey);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Extract a display prefix from a raw key.
 * Shows first 12 chars (bloom_XXXXXX...).
 */
function extractPrefix(rawKey: string): string {
  return `${rawKey.slice(0, 12)}...`;
}

// =============================================================================
// CRUD Operations
// =============================================================================

function rowToApiKey(row: ApiKeyRow): ApiKey {
  return {
    id: row.id,
    name: row.name,
    keyPrefix: row.key_prefix,
    createdAt: row.created_at,
    lastUsedAt: row.last_used_at,
    isActive: row.is_active === 1,
  };
}

/**
 * Create a new API key with the given name.
 * Returns the key details and the raw key (shown only once).
 */
export async function createApiKey(name: string): Promise<CreateApiKeyResult> {
  const db = getDatabase();
  const id = randomUUIDv7();
  const rawKey = generateRawKey();
  const keyHash = await hashKey(rawKey);
  const keyPrefix = extractPrefix(rawKey);

  db.run("INSERT INTO api_keys (id, name, key_hash, key_prefix) VALUES (?, ?, ?, ?)", [id, name, keyHash, keyPrefix]);

  log.info(`API key created: ${name} (${keyPrefix})`);

  const row = db.query("SELECT * FROM api_keys WHERE id = ?").get(id) as ApiKeyRow;
  return {
    key: rowToApiKey(row),
    rawKey,
  };
}

/**
 * List all API keys (active and inactive).
 */
export function listApiKeys(activeOnly = false): ApiKey[] {
  const db = getDatabase();
  const query = activeOnly
    ? "SELECT * FROM api_keys WHERE is_active = 1 ORDER BY created_at DESC"
    : "SELECT * FROM api_keys ORDER BY created_at DESC";
  const rows = db.query(query).all() as ApiKeyRow[];
  return rows.map(rowToApiKey);
}

/**
 * Revoke an API key by ID.
 */
export function revokeApiKey(id: string): boolean {
  const db = getDatabase();
  const result = db.run("UPDATE api_keys SET is_active = 0 WHERE id = ? AND is_active = 1", [id]);
  if (result.changes > 0) {
    log.info(`API key revoked: ${id}`);
    return true;
  }
  return false;
}

/**
 * Delete an API key permanently by ID.
 */
export function deleteApiKey(id: string): boolean {
  const db = getDatabase();
  const result = db.run("DELETE FROM api_keys WHERE id = ?", [id]);
  if (result.changes > 0) {
    log.info(`API key deleted: ${id}`);
    return true;
  }
  return false;
}

/**
 * Validate a raw API key. Returns the associated key record if valid, null otherwise.
 * Also updates last_used_at timestamp on successful validation.
 */
export async function validateApiKey(rawKey: string): Promise<ApiKey | null> {
  if (!rawKey || !rawKey.startsWith("bloom_")) {
    return null;
  }

  const db = getDatabase();
  const keyHash = await hashKey(rawKey);

  const row = db.query("SELECT * FROM api_keys WHERE key_hash = ? AND is_active = 1").get(keyHash) as
    | ApiKeyRow
    | undefined;

  if (!row) {
    return null;
  }

  // Update last_used_at
  db.run("UPDATE api_keys SET last_used_at = datetime('now') WHERE id = ?", [row.id]);

  return rowToApiKey(row);
}

/**
 * Get a single API key by ID.
 */
export function getApiKey(id: string): ApiKey | null {
  const db = getDatabase();
  const row = db.query("SELECT * FROM api_keys WHERE id = ?").get(id) as ApiKeyRow | undefined;
  return row ? rowToApiKey(row) : null;
}
