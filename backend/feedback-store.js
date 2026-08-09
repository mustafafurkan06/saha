// ============================================================
// FeedbackStore — Kullanıcı geri bildirimlerini sunucuda saklar.
// ============================================================

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'feedback-data.json');

let cache = null;

function ensureLoaded() {
  if (cache) return cache;
  if (fs.existsSync(DATA_FILE)) {
    try {
      cache = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      return cache;
    } catch (e) {
      console.warn('[FeedbackStore] feedback-data.json okunamadı, sıfırdan başlanıyor:', e.message);
    }
  }
  cache = [];
  return cache;
}

let saveScheduled = false;
function persist() {
  if (saveScheduled) return;
  saveScheduled = true;
  setImmediate(() => {
    saveScheduled = false;
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(DATA_FILE, JSON.stringify(cache), 'utf-8');
    } catch (e) {
      console.warn('[FeedbackStore] Diske yazma atlandı:', e.message);
    }
  });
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

module.exports = { getAll, add, updateStatus, remove };
