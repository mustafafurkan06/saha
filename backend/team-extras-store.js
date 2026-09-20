// ============================================================
// TeamExtrasStore — Admin panelinden eklenen YENİ takımları
// sunucuda kalıcı olarak saklar.
//
// Format: [ { id, name, eras: { "2020ler": ["Oyuncu1", ...] } } ]
// Bu takımlar data/teams.js'teki temel listeye EK olarak eklenir.
// ============================================================

const Persist = require('./persist');

const KEY = 'team_extras';
const FILENAME = 'team-extras-data.json';

let cache = null;

async function init() {
  cache = await Persist.load(KEY, FILENAME, []);
  if (!Array.isArray(cache)) cache = [];
  return cache;
}

function ensureLoaded() {
  if (!Array.isArray(cache)) cache = [];
  return cache;
}

function persist() {
  Persist.save(KEY, FILENAME, cache);
}

function getAll() {
  return ensureLoaded();
}

function addTeam(team) {
  const data = ensureLoaded();
  if (!team || !team.id || !team.name) throw new Error('id ve name zorunlu');
  const exists = data.some((t) => t.id === team.id);
  if (exists) throw new Error('Bu ID zaten mevcut: ' + team.id);
  data.push({
    id: String(team.id).trim().toLowerCase(),
    name: String(team.name).trim(),
    eras: team.eras || {},
  });
  persist();
  return data;
}

function removeTeam(teamId) {
  const data = ensureLoaded();
  const before = data.length;
  cache = data.filter((t) => t.id !== teamId);
  persist();
  return cache.length < before;
}

function updateTeam(teamId, updates) {
  const data = ensureLoaded();
  const team = data.find((t) => t.id === teamId);
  if (!team) return false;
  if (updates.name) team.name = String(updates.name).trim();
  if (updates.eras) team.eras = updates.eras;
  persist();
  return true;
}

module.exports = { init, getAll, addTeam, removeTeam, updateTeam };
