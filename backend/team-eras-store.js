// ============================================================
// TeamErasStore — 38-0 oyunu için takım/dönem kadrolarına admin
// panelinden eklenen oyuncuları sunucuda saklar.
//
// Format: { "takimId::donem": [ {name, pos, ovr}, ... ] }
// Bu liste, data/teams.js'teki temel kadroya EK olarak eklenir
// (üzerine yazmaz), aynı isim tekrar eklenmez.
// ============================================================

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'team-eras-data.json');

let cache = null;

function ensureLoaded() {
  if (cache) return cache;
  if (fs.existsSync(DATA_FILE)) {
    try {
      cache = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      return cache;
    } catch (e) {
      console.warn('[TeamErasStore] okunamadı, sıfırdan başlanıyor:', e.message);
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
      console.warn('[TeamErasStore] Diske yazma atlandı:', e.message);
    }
  });
}

function getAll() {
  return ensureLoaded();
}

function addPlayers(teamId, era, players) {
  const data = ensureLoaded();
  const key = teamId + '::' + era;
  if (!Array.isArray(data[key])) data[key] = [];

  const seen = {};
  for (const p of data[key]) {
    if (p && p.name) seen[String(p.name).toLowerCase().trim()] = true;
  }

  let added = 0;
  for (const p of players) {
    const name = String((p && p.name) || '').trim();
    if (!name) continue;
    const key2 = name.toLowerCase();
    if (seen[key2]) continue;
    seen[key2] = true;
    data[key].push({
      name,
      pos: (p && p.pos) || null,
      ovr: (p && p.ovr != null && !isNaN(p.ovr)) ? Number(p.ovr) : null,
    });
    added++;
  }
  persist();
  return { list: data[key], added };
}

function removePlayer(teamId, era, name) {
  const data = ensureLoaded();
  const key = teamId + '::' + era;
  if (!Array.isArray(data[key])) return false;
  const before = data[key].length;
  data[key] = data[key].filter((p) => String(p.name).toLowerCase().trim() !== String(name).toLowerCase().trim());
  persist();
  return data[key].length < before;
}

function clearEra(teamId, era) {
  const data = ensureLoaded();
  const key = teamId + '::' + era;
  delete data[key];
  persist();
  return true;
}

function updatePlayer(teamId, era, oldName, newData) {
  const data = ensureLoaded();
  const key = teamId + '::' + era;
  if (!Array.isArray(data[key])) return false;
  const item = data[key].find((p) => String(p.name).toLowerCase().trim() === String(oldName).toLowerCase().trim());
  if (!item) return false;
  if (newData.name) item.name = String(newData.name).trim();
  if (newData.pos !== undefined) item.pos = newData.pos || null;
  if (newData.ovr !== undefined) item.ovr = (newData.ovr != null && !isNaN(newData.ovr)) ? Number(newData.ovr) : null;
  persist();
  return true;
}

function setEra(teamId, era, players) {
  const data = ensureLoaded();
  const key = teamId + '::' + era;
  const clean = [];
  for (const p of players) {
    const name = String((p && p.name) || (typeof p === 'string' ? p : '')).trim();
    if (!name) continue;
    clean.push({
      name,
      pos: (p && p.pos) || null,
      ovr: (p && p.ovr != null && !isNaN(p.ovr)) ? Number(p.ovr) : null,
    });
  }
  data[key] = clean;
  persist();
  return clean;
}

module.exports = { getAll, addPlayers, removePlayer, updatePlayer, setEra, clearEra };
