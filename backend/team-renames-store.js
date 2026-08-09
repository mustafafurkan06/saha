// ============================================================
// TeamRenamesStore — 38-0 oyununda admin panelinden yapılan
// takım adı değişikliklerini sunucuda saklar.
// Format: { "takimId": "Yeni Ad" }
// ============================================================

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'team-renames-data.json');

let cache = null;

function ensureLoaded() {
  if (cache) return cache;
  if (fs.existsSync(DATA_FILE)) {
    try {
      cache = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      return cache;
    } catch (e) {
      console.warn('[TeamRenamesStore] okunamadı, sıfırdan başlanıyor:', e.message);
    }
  }
  cache = {};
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
      console.warn('[TeamRenamesStore] Diske yazma atlandı:', e.message);
    }
  });
}

function getAll() {
  return ensureLoaded();
}

function setName(teamId, name) {
  const data = ensureLoaded();
  data[teamId] = name;
  persist();
  return data;
}

function clearName(teamId) {
  const data = ensureLoaded();
  delete data[teamId];
  persist();
  return data;
}

module.exports = { getAll, setName, clearName };
