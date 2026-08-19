// ============================================================
// TeamErasStore — 38-0 oyunu için takım/dönem kadrolarına admin
// panelinden eklenen oyuncuları sunucuda saklar.
//
// Format: { "takimId::donem": [ {name, pos, ovr}, ... ] }
// Bu liste, data/teams.js'teki temel kadroya EK olarak eklenir
// (üzerine yazmaz), aynı isim tekrar eklenmez.
// ============================================================

const Persist = require('./persist');

const KEY = 'team_eras';
const FILENAME = 'team-eras-data.json';

let cache = null;

async function init() {
  cache = await Persist.load(KEY, FILENAME, {});
  return cache;
}

function ensureLoaded() {
  if (!cache) cache = {};
  return cache;
}

function persist() {
  Persist.save(KEY, FILENAME, cache);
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

module.exports = { init, getAll, addPlayers, removePlayer, updatePlayer, setEra, clearEra };
