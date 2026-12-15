// ============================================================
// PlayerMerge — Oyuncu havuzunu TEK kaynaktan birleştirir.
// Ana liste (PlayersStore) + 38-0 dönem ekleri (TeamErasStore).
// /api/players, /js/players.js ve admin paneli hep bu listeyi
// görür; sayı ve veri her yerde aynı olur (tek doğruluk kaynağı).
// ============================================================

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const PlayersStore = require('./players-store');
const TeamErasStore = require('./team-eras-store');

const ROOT_DIR = path.join(__dirname, '..');

// TEAMS_ERA verisini (takım id -> isim eşleşmesi için) bir kez oku ve önbelleğe al
let _teamsEraCache = null;
function getTeamsEra() {
  if (_teamsEraCache) return _teamsEraCache;
  try {
    const code = fs.readFileSync(path.join(ROOT_DIR, 'data', 'teams.js'), 'utf-8');
    const sandbox = {};
    vm.createContext(sandbox);
    vm.runInContext(code + '\nthis.__TEAMS_ERA__ = TEAMS_ERA;', sandbox);
    _teamsEraCache = sandbox.__TEAMS_ERA__ || [];
  } catch (e) {
    console.warn('[SAHA] data/teams.js okunamadı:', e.message);
    _teamsEraCache = [];
  }
  return _teamsEraCache;
}

function makeEraPlayer(nextId, name, teamName, pos, ovr) {
  const mevki = pos || 'Orta Saha';
  const guc = (ovr != null && ovr > 0) ? Math.max(55, Math.min(99, parseInt(ovr, 10))) : 75;
  const zorluk = guc >= 90 ? 1 : guc >= 82 ? 2 : 3;
  const deger = Math.max(1, Math.round(Math.pow(guc / 100, 3) * 220));
  return {
    id: nextId, name, uyruk: '', lig: 'Süper Lig', kulup: teamName || 'Bilinmiyor',
    mevki, yas: 25, no: 0, ayak: 'Sağ', zorluk, deger, guc, _from38: true,
  };
}

// Birleşik oyuncu listesi: ana liste + isim çakışması olmayan dönem ekleri.
function getMergedPlayers() {
  const basePlayers = PlayersStore.getAll().slice();

  const seen = {};
  let maxId = 0;
  for (const p of basePlayers) {
    if (p && p.name) seen[String(p.name).toLowerCase().trim()] = true;
    if (p && typeof p.id === 'number' && p.id > maxId) maxId = p.id;
  }

  const teamsEra = getTeamsEra();
  const eraEdits = TeamErasStore.getAll();
  const enriched = basePlayers.slice();

  for (const key of Object.keys(eraEdits)) {
    const parts = key.split('::');
    const teamId = parts[0];
    const team = teamsEra.find((t) => t.id === teamId);
    const teamName = team ? team.name : '';
    const list = eraEdits[key] || [];
    for (const p of list) {
      const name = p && p.name;
      if (!name) continue;
      const k = String(name).toLowerCase().trim();
      if (seen[k]) continue;
      seen[k] = true;
      maxId++;
      enriched.push(makeEraPlayer(maxId, name, teamName, p.pos, p.ovr));
    }
  }

  return enriched;
}

module.exports = { getMergedPlayers };
