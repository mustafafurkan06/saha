// ============================================================
// TeamRenamesStore — 38-0 oyununda admin panelinden yapılan
// takım adı değişikliklerini sunucuda saklar.
// Format: { "takimId": "Yeni Ad" }
// ============================================================

const Persist = require('./persist');

const KEY = 'team_renames';
const FILENAME = 'team-renames-data.json';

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

module.exports = { init, getAll, setName, clearName };
