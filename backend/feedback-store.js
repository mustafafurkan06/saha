// ============================================================
// FeedbackStore — Kullanıcı geri bildirimlerini sunucuda saklar.
// ============================================================

const Persist = require('./persist');

const KEY = 'feedback';
const FILENAME = 'feedback-data.json';

let cache = null;

async function init() {
  cache = await Persist.load(KEY, FILENAME, []);
  return cache;
}

function ensureLoaded() {
  if (!cache) cache = [];
  return cache;
}

function persist() {
  Persist.save(KEY, FILENAME, cache);
}

function getAll() {
  return ensureLoaded();
}

function add(entry) {
  const data = ensureLoaded();
  const record = {
    id: Date.now(),
    type: entry.type || 'other',
    game: entry.game || 'Genel',
    message: String(entry.message || '').slice(0, 2000),
    date: new Date().toISOString(),
    status: 'yeni',
  };
  data.push(record);
  persist();
  return record;
}

function updateStatus(id, status) {
  const data = ensureLoaded();
  const item = data.find((f) => String(f.id) === String(id));
  if (!item) return null;
  item.status = status;
  persist();
  return item;
}

function remove(id) {
  const data = ensureLoaded();
  const idx = data.findIndex((f) => String(f.id) === String(id));
  if (idx === -1) return false;
  data.splice(idx, 1);
  persist();
  return true;
}

module.exports = { init, getAll, add, updateStatus, remove };
