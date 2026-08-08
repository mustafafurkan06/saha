// ============================================================
// SquadCache — JSON dosyası tabanlı, TTL (süre dolumu) destekli önbellek
// ============================================================
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'api-cache.json');

const memory = new Map();

const TTL = {
  SQUAD: 24 * 60 * 60 * 1000,
  PLAYER: 7 * 24 * 60 * 60 * 1000,
  PLAYER_SEARCH: 7 * 24 * 60 * 60 * 1000,
  TEAM: 30 * 24 * 60 * 60 * 1000,
};

function loadFromDisk() {
  try {
    if (!fs.existsSync(DB_PATH)) return;
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    for (const [key, entry] of Object.entries(parsed)) {
      memory.set(key, entry);
    }
  } catch (e) {
    console.warn('[SquadCache] Disk\'ten okuma atlandı:', e.message);
  }
}

let saveScheduled = false;
function scheduleSave() {
  if (saveScheduled) return;
  saveScheduled = true;
  setImmediate(() => {
    saveScheduled = false;
    try {
      const obj = Object.fromEntries(memory.entries());
      fs.writeFileSync(DB_PATH, JSON.stringify(obj), 'utf-8');
    } catch (e) {
      console.warn('[SquadCache] Diske yazma atlandı:', e.message);
    }
  });
}

loadFromDisk();

function set(key, value, ttlMs = TTL.SQUAD) {
  const expiresAt = Date.now() + ttlMs;
  memory.set(key, { value, expiresAt });
  scheduleSave();
  return value;
}

function get(key) {
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry) return null;

  if (entry.expiresAt <= now) {
    memory.delete(key);
    scheduleSave();
    return null;
  }

  return entry.value;
}

function clearExpired() {
  const now = Date.now();
  let removed = 0;
  for (const [key, entry] of memory.entries()) {
    if (entry.expiresAt <= now) {
      memory.delete(key);
      removed++;
    }
  }
  if (removed) scheduleSave();
  return removed;
}

function clearAll() {
  const removed = memory.size;
  memory.clear();
  scheduleSave();
  return removed;
}

function stats() {
  const now = Date.now();
  let active = 0;
  for (const entry of memory.values()) {
    if (entry.expiresAt > now) active++;
  }
  const total = memory.size;
  return { total, active, expired: total - active };
}

module.exports = { set, get, clearExpired, clearAll, stats, TTL };
