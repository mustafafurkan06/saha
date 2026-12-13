// ============================================================
// local-football.js — YEREL futbol veri motoru (dış API bağımlılığı yok).
//
// Kaynaklar (hepsi repoda, çevrimdışı çalışır):
//   1. data/squads/*.json   → önemli Avrupa ligleri kadroları (elle derlendi)
//   2. data/teams.js        → TEAMS_ERA (Süper Lig dönem kadroları, güncel: 2020-2026)
//   3. players-seed.json    → oyun havuzu (450+ oyuncu, guc/deger/zorluk alanlarıyla)
//
// Dış servisler (API-Football hesabı askıda, football-data.org403) yerine
// bu modül uçları besler; şema kadro.html'in beklediği formattadır.
// ============================================================

const fs = require('fs');
const path = require('path');
const TEAMS_ERA = require('../data/teams.js');

const SEASON = '2026-27';
const CURRENT_ERA = '2020-2026';
const DATA_DIR = path.join(__dirname, '..', 'data', 'squads');
const SEED_PATH = path.join(__dirname, 'data', 'players-seed.json');

const LIG_COUNTRY = {
  'Süper Lig': 'Türkiye',
  'Premier League': 'İngiltere',
  'La Liga': 'İspanya',
  'Serie A': 'İtalya',
  'Bundesliga': 'Almanya',
  'Ligue 1': 'Fransa'
};

// ---------- yükleme (bir kez) ----------
let big5 = null;      // { id: {name, lig, players[]} }
let seedByClub = null; // { kulupSlug: {name, lig, players[]} }
let eraTeams = null;   // { id: {name, players[]} }
let playerIndex = null; // arama için düz liste

function slug(s) {
  return String(s || '')
    .replace(/ı/g, 'i').replace(/İ/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
    .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function deriveStats(guc) {
  // kadro.html'in gösterdiği deger/zorluk için makul türevler (yaklaşıktır)
  const deger = Math.max(1, Math.round(Math.pow(Math.max(0, guc - 55), 1.35) / 2));
  const zorluk = Math.min(5, Math.max(1, Math.round((guc - 62) / 6)));
  return { deger, zorluk };
}

function ensureLoaded() {
  if (big5) return;

  big5 = {};
  try {
    const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.json'));
    files.forEach((f) => {
      const data = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf-8'));
      Object.keys(data).forEach((id) => { big5[id] = data[id]; });
    });
  } catch (e) {
    console.warn('[local-football] big5 yüklenemedi:', e.message);
  }

  seedByClub = {};
  try {
    const seed = JSON.parse(fs.readFileSync(SEED_PATH, 'utf-8'));
    seed.forEach((p) => {
      const club = String(p.kulup || '').trim();
      if (!club || club === '—' || club === '-') return;
      const key = slug(club);
      if (!seedByClub[key]) seedByClub[key] = { name: club, lig: p.lig || '', players: [] };
      seedByClub[key].players.push({
        name: p.name, mevki: p.mevki, uyruk: p.uyruk, yas: p.yas,
        no: p.no, guc: p.guc, deger: p.deger, zorluk: p.zorluk
      });
    });
  } catch (e) {
    console.warn('[local-football] seed okunamadı:', e.message);
  }

  eraTeams = {};
  try {
    TEAMS_ERA.forEach((t) => {
      const era = t.eras[CURRENT_ERA] || t.eras[Object.keys(t.eras).slice(-1)[0]] || [];
      eraTeams[t.id] = {
        name: t.name,
        lig: 'Süper Lig',
        players: era.map((p, i) => {
          const st = deriveStats(p.ovr || 70);
          return {
            name: p.name, mevki: p.pos, uyruk: '', yas: null,
            no: i + 1, guc: p.ovr || 70, deger: st.deger, zorluk: st.zorluk
          };
        })
      };
    });
  } catch (e) {
    console.warn('[local-football] TEAMS_ERA okunamadı:', e.message);
  }

  playerIndex = null;
}

// ---------- arama indeksi ----------
function buildPlayerIndex() {
  ensureLoaded();
  if (playerIndex) return playerIndex;
  const out = [];
  const seen = new Set();
  const add = (p, teamName, lig) => {
    const key = slug(p.name);
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ name: p.name, kulup: teamName, lig: lig || '', mevki: p.mevki || '', guc: p.guc || 0, yas: p.yas });
  };
  Object.keys(big5).forEach((id) => big5[id].players.forEach((p) => add(p, big5[id].name, big5[id].lig)));
  Object.keys(seedByClub).forEach((k) => seedByClub[k].players.forEach((p) => add(p, seedByClub[k].name, seedByClub[k].lig)));
  Object.keys(eraTeams).forEach((k) => eraTeams[k].players.forEach((p) => add(p, eraTeams[k].name, eraTeams[k].lig)));
  playerIndex = out;
  return out;
}

// ---------- takım arama ----------
function searchTeams(query) {
  ensureLoaded();
  const q = slug(query);
  if (!q) return [];
  const results = [];
  const seen = new Set();
  const push = (id, name, lig) => {
    if (seen.has(id)) return;
    seen.add(id);
    results.push({ id: id, name: name, country: LIG_COUNTRY[lig] || '—', lig: lig });
  };
  Object.keys(big5).forEach((id) => {
    if (slug(big5[id].name).includes(q) || id.includes(q)) push(id, big5[id].name, big5[id].lig);
  });
  Object.keys(eraTeams).forEach((id) => {
    if (slug(eraTeams[id].name).includes(q) || slug(id).includes(q)) push(id, eraTeams[id].name, eraTeams[id].lig);
  });
  Object.keys(seedByClub).forEach((id) => {
    if (slug(seedByClub[id].name).includes(q) || id.includes(q)) push(id, seedByClub[id].name, seedByClub[id].lig);
  });
  return results.slice(0, 12);
}

// ---------- kadro ----------
function resolveTeam(teamId) {
  ensureLoaded();
  let key = String(teamId || '');
  if (key.startsWith('id_')) key = key.slice(3);
  const s = slug(key);

  if (big5[key]) return { id: key, data: big5[key], source: 'yerel kadro verisi' };
  if (big5[s]) return { id: s, data: big5[s], source: 'yerel kadro verisi' };
  if (eraTeams[key]) return { id: key, data: eraTeams[key], source: 'Süper Lig dönem kadrosu' };
  if (eraTeams[s]) return { id: s, data: eraTeams[s], source: 'Süper Lig dönem kadrosu' };
  if (seedByClub[key]) return { id: key, data: seedByClub[key], source: 'oyun havuzu' };
  if (seedByClub[s]) return { id: s, data: seedByClub[s], source: 'oyun havuzu' };

  // serbest metin: isimle ara
  const found = searchTeams(key)[0];
  if (found) return resolveTeam(found.id);
  return null;
}

function getSquad(teamId, opts) {
  opts = opts || {};
  ensureLoaded();

  const resolved = resolveTeam(teamId);
  if (!resolved) {
    const results = searchTeams(teamId);
    if (opts.searchOnly) return { searchResults: results };
    if (results.length > 0) return getSquad(results[0].id, opts);
    const err = new Error('Takım bulunamadı: ' + teamId);
    err.status = 404;
    throw err;
  }
  if (opts.searchOnly) {
    return { searchResults: [{ id: resolved.id, name: resolved.data.name, country: LIG_COUNTRY[resolved.data.lig] || '—' }] };
  }

  return {
    team: {
      name: resolved.data.name,
      lig: resolved.data.lig || '—',
      country: LIG_COUNTRY[resolved.data.lig] || '—'
    },
    players: resolved.data.players.map((p) => ({
      name: p.name, mevki: p.mevki, uyruk: p.uyruk || '', yas: p.yas,
      no: p.no, guc: p.guc, deger: p.deger, zorluk: p.zorluk
    })),
    season: SEASON,
    source: resolved.source,
    cached: true
  };
}

// ---------- oyuncu arama ----------
function searchPlayer(query) {
  const idx = buildPlayerIndex();
  const q = slug(query);
  if (!q) return [];
  const starts = [];
  const contains = [];
  idx.forEach((p) => {
    const n = slug(p.name);
    if (n.startsWith(q)) starts.push(p);
    else if (n.includes(q)) contains.push(p);
  });
  return starts.concat(contains).slice(0, 10);
}

function stats() {
  ensureLoaded();
  return {
    big5Teams: Object.keys(big5).length,
    big5Players: Object.values(big5).reduce((s, t) => s + t.players.length, 0),
    eraTeams: Object.keys(eraTeams).length,
    seedClubs: Object.keys(seedByClub).length,
    season: SEASON
  };
}

module.exports = { getSquad, searchTeams, searchPlayer, stats, slug };
