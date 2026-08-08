// ============================================================
// SquadCache — SQLite tabanlı, TTL (süre dolumu) destekli önbellek
// ============================================================
// Katmanlar:
//   1. In-memory Map    -> aynı process içinde anlık erişim
//   2. SQLite (api-cache.db) -> sunucu yeniden başlasa da kalıcı
// ============================================================

const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, 'api-cache.db');
const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS cache (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  )
`);

const memory = new Map();

const TTL = {
  SQUAD: 24 * 60 * 60 * 1000,        // 24 saat
  PLAYER: 7 * 24 * 60 * 60 * 1000,    // 7 gün
  PLAYER_SEARCH: 7 * 24 * 60 * 60 * 1000, // 7 gün
  TEAM: 30 * 24 * 60 * 60 * 1000,     // 30 gün
};

function set(key, value, ttlMs = TTL.SQUAD) {
  const expiresAt = Date.now() + ttlMs;
  const serialized = JSON.stringify(value);

  memory.set(key, { value, expiresAt });

  db.prepare(
    'INSERT INTO cache (key, value, expires_at) VALUES (?, ?, ?) ' +
    'ON CONFLICT(key) DO UPDATE SET value = excluded.value, expires_at = excluded.expires_at'
  ).run(key, serialized, expiresAt);

  return value;
}

function get(key) {
  const now = Date.now();

  // 1. in-memory'de var mı ve süresi dolmamış mı?
  const mem = memory.get(key);
  if (mem) {
    if (mem.expiresAt > now) return mem.value;
    memory.delete(key);
  }

  // 2. SQLite'a bak
  const row = db.prepare('SELECT value, expires_at FROM cache WHERE key = ?').get(key);
  if (!row) return null;

  if (row.expires_at <= now) {
    db.prepare('DELETE FROM cache WHERE key = ?').run(key);
    return null;
  }

  const value = JSON.parse(row.value);
  memory.set(key, { value, expiresAt: row.expires_at });
  return value;
}

function clearExpired() {
  const now = Date.now();
  const result = db.prepare('DELETE FROM cache WHERE expires_at <= ?').run(now);
  for (const [key, entry] of memory.entries()) {
    if (entry.expiresAt <= now) memory.delete(key);
  }
  return result.changes;
}

function clearAll() {
  memory.clear();
  const result = db.prepare('DELETE FROM cache').run();
  return result.changes;
}

function stats() {
  const now = Date.now();
  const total = db.prepare('SELECT COUNT(*) AS c FROM cache').get().c;
  const active = db.prepare('SELECT COUNT(*) AS c FROM cache WHERE expires_at > ?').get(now).c;
  return { total, active, expired: total - active };
}

module.exports = { set, get, clearExpired, clearAll, stats, TTL };
