// =============================================================================
// Bloom SQLite Database - Persistent storage for API keys and future data
// =============================================================================

import { Database } from "bun:sqlite";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { getBloomHome } from "./config";
import { createLogger } from "./logger";

const log = createLogger("database");

let db: Database | null = null;

/**
 * Get the path to the bloom SQLite database file.
 */
export function getDatabasePath(): string {
  return join(getBloomHome(), "bloom.db");
}

/**
 * Get or create the singleton database connection.
 * Initializes the schema on first connection.
 */
export function getDatabase(): Database {
  if (db) return db;

  const bloomHome = getBloomHome();
  if (!existsSync(bloomHome)) {
    mkdirSync(bloomHome, { recursive: true });
  }

  const dbPath = getDatabasePath();
  db = new Database(dbPath);

  // Enable WAL mode for better concurrent read performance
  db.run("PRAGMA journal_mode = WAL");
  db.run("PRAGMA foreign_keys = ON");

  runMigrations(db);

  log.debug(`Database initialized at ${dbPath}`);
  return db;
}

/**
 * Close the database connection.
 */
export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}

// =============================================================================
// Migrations
// =============================================================================

function runMigrations(database: Database): void {
  database.run(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  const applied = new Set(
    database
      .query("SELECT version FROM schema_migrations")
      .all()
      .map((row) => (row as { version: number }).version)
  );

  const migrations: [number, string][] = [
    [
      1,
      `
      CREATE TABLE api_keys (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        key_hash TEXT NOT NULL UNIQUE,
        key_prefix TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        last_used_at TEXT,
        is_active INTEGER NOT NULL DEFAULT 1
      );
      CREATE INDEX idx_api_keys_key_hash ON api_keys(key_hash);
      CREATE INDEX idx_api_keys_is_active ON api_keys(is_active);
    `,
    ],
  ];

  for (const [version, sql] of migrations) {
    if (!applied.has(version)) {
      database.run("BEGIN");
      try {
        database.run(sql);
        database.run("INSERT INTO schema_migrations (version) VALUES (?)", [version]);
        database.run("COMMIT");
        log.debug(`Applied migration ${version}`);
      } catch (err) {
        database.run("ROLLBACK");
        throw err;
      }
    }
  }
}
