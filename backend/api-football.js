// ============================================================
// API-Football (RapidAPI) istemcisi
// Ham API verisini SAHA oyuncu modeline dönüştürür.
// ============================================================

const fetch = require('node-fetch');
const SquadCache = require('./squad-cache');

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY || '';
const RAPIDAPI_HOST = process.env.RAPIDAPI_HOST || 'api-football-v1.p.rapidapi.com';
const BASE_URL = `https://${RAPIDAPI_HOST}/v3`;

// Oyun takım id'si -> API-Football takım id'si
const TEAM_ID_MAP = {
  gs: 645,          // Galatasaray
  fb: 611,          // Fenerbahçe
  bjk: 644,         // Beşiktaş
  ts: 649,          // Trabzonspor
  mke: 993,         // MKE Ankaragücü
  gra: 1016,        // Göztepe
  konya: 1000,       // Konyaspor
  sivas: 1014,       // Sivasspor
  alanya: 1005,       // Alanyaspor
  kayseri: 1011,       // Kayserispor
  ist_bsk: 787,        // İstanbul Başakşehir
  gazi: 1010,       // Gaziantep FK
  adademir: 989,        // Adana Demirspor
  antalyaspor: 1009,      // Antalyaspor
  hatay: 3779,      // Hatayspor
  kasimpasa: 1012,       // Kasımpaşa
  samsun: 1018,       // Samsunspor
  eyup: 5880,      // Eyüpspor
  bodrum: 1023,       // Bodrumspor
  rizespor: 1008,       // Rizespor
  bursa: 1017,       // Bursaspor (1. Lig)
};

const POSITION_MAP = {
  Goalkeeper: 'Kaleci',
  Defender: 'Defans',
  Midfielder: 'Orta Saha',
  Attacker: 'Forvet',
  Winger: 'Kanat',
};

function translatePosition(pos) {
  return POSITION_MAP[pos] || pos || 'Orta Saha';
}

function powerFromRating(rating) {
  const r = parseFloat(rating);
  if (!r || isNaN(r)) return 75; // varsayılan
  const power = Math.round(r * 9.5);
  return Math.max(50, Math.min(99, power));
}

function valueFromStats({ rating, goals = 0, assists = 0 } = {}) {
  const base = powerFromRating(rating);
  const bonus = (goals || 0) * 2 + (assists || 0) * 1.5;
  return Math.round(base * 1.1 + bonus);
}

function difficultyFromGuc(guc) {
  if (guc >= 90) return 1;
  if (guc >= 82) return 2;
  return 3;
}

function currentSeason() {
  const now = new Date();
  const month = now.getMonth() + 1; // 1-12
  return month >= 7 ? now.getFullYear() : now.getFullYear() - 1;
}

function getTeamApiId(teamId) {
  if (TEAM_ID_MAP[teamId]) return TEAM_ID_MAP[teamId];
  const asNumber = Number(teamId);
  if (!isNaN(asNumber) && asNumber > 0) return asNumber;
  return null;
}

async function apiRequest(endpoint, params = {}) {
  if (!RAPIDAPI_KEY) {
    const err = new Error('RAPIDAPI_KEY tanımlı değil. backend/.env dosyasına anahtarınızı ekleyin.');
    err.code = 'NO_API_KEY';
    throw err;
  }

  const query = new URLSearchParams(params).toString();
  const url = `${BASE_URL}${endpoint}${query ? `?${query}` : ''}`;

  const res = await fetch(url, {
    headers: {
      'x-rapidapi-key': RAPIDAPI_KEY,
      'x-rapidapi-host': RAPIDAPI_HOST,
    },
  });

  if (!res.ok) {
    const err = new Error(`HTTP Hatası: ${res.status}`);
    err.status = res.status;
    throw err;
  }

  return res.json();
}

/** Hızlı yol: kadro ucu, istatistik yok. */
function normalizeBasic(team, players) {
  return players.map((p, idx) => ({
    id: `api-${p.id}`,
    name: p.name,
    uyruk: p.nationality || '',
    lig: '',
    kulup: team.name,
    mevki: translatePosition(p.position),
    yas: p.age || null,
    no: p.number ?? idx + 1,
    ayak: 'Sağ',
    zorluk: 2,
    deger: 50,
    guc: 75,
  }));
}

/** Zengin yol: her oyuncu için istatistik çekilir (rating, foot, vb). */
async function enrichAndNormalize(team, players, season) {
  const enriched = [];
  // İstek limitini korumak için 2'li eşzamanlı seri
  const CONCURRENCY = 2;
  for (let i = 0; i < players.length; i += CONCURRENCY) {
    const batch = players.slice(i, i + CONCURRENCY);
    const results = await Promise.all(
      batch.map(async (p) => {
        try {
          const cacheKey = `player:${p.id}:${season}`;
          let detail = SquadCache.get(cacheKey);
          if (!detail) {
            const data = await apiRequest('/players', { id: p.id, season });
            detail = data.response?.[0] || null;
            if (detail) SquadCache.set(cacheKey, detail, SquadCache.TTL.PLAYER);
          }

          const stat = detail?.statistics?.[0];
          const rating = stat?.games?.rating;
          const guc = powerFromRating(rating);

          return {
            id: `api-${p.id}`,
            name: p.name,
            uyruk: detail?.player?.nationality || p.nationality || '',
            lig: stat?.league?.name || '',
            kulup: team.name,
            mevki: translatePosition(p.position),
            yas: p.age || detail?.player?.age || null,
            no: p.number ?? null,
            ayak: detail?.player?.foot || 'Sağ',
            zorluk: difficultyFromGuc(guc),
            deger: valueFromStats({
              rating,
              goals: stat?.goals?.total,
              assists: stat?.goals?.assists,
            }),
            guc,
          };
        } catch (e) {
          // Tek oyuncu başarısız olsa bile devam et
          return {
            id: `api-${p.id}`,
            name: p.name,
            uyruk: p.nationality || '',
            lig: '',
            kulup: team.name,
            mevki: translatePosition(p.position),
            yas: p.age || null,
            no: p.number ?? null,
            ayak: 'Sağ',
            zorluk: 2,
            deger: 50,
            guc: 75,
          };
        }
      })
    );
    enriched.push(...results);
    if (i + CONCURRENCY < players.length) {
      await new Promise((r) => setTimeout(r, 350));
    }
  }
  return enriched;
}

async function getSquad(teamId, { enrich = false, force = false } = {}) {
  const apiId = getTeamApiId(teamId);
  if (!apiId) {
    const err = new Error(`Takım bulunamadı: ${teamId}`);
    err.code = 'TEAM_NOT_FOUND';
    throw err;
  }

  const cacheKey = `squad:${apiId}:${enrich ? 'rich' : 'basic'}`;
  if (!force) {
    const cached = SquadCache.get(cacheKey);
    if (cached) return cached;
  }

  const data = await apiRequest('/players/squads', { team: apiId });
  const entry = data.response?.[0];
  if (!entry) {
    const err = new Error(`Kadro bulunamadı (takım id: ${apiId})`);
    err.code = 'SQUAD_NOT_FOUND';
    throw err;
  }

  const { team, players } = entry;
  const season = currentSeason();

  const normalized = enrich
    ? await enrichAndNormalize(team, players, season)
    : normalizeBasic(team, players);

  const result = {
    team: { id: team.id, name: team.name, logo: team.logo },
    players: normalized,
  };

  SquadCache.set(cacheKey, result, SquadCache.TTL.SQUAD);
  return result;
}

async function searchTeam(name) {
  const cacheKey = `team-search:${name.toLowerCase()}`;
  const cached = SquadCache.get(cacheKey);
  if (cached) return cached;

  const data = await apiRequest('/teams', { search: name });
  const teams = (data.response || []).map((t) => ({
    id: t.team.id,
    name: t.team.name,
    country: t.team.country,
    logo: t.team.logo,
  }));

  SquadCache.set(cacheKey, teams, SquadCache.TTL.TEAM);
  return teams;
}

async function searchPlayer(name) {
  const season = currentSeason();
  const cacheKey = `player-search:${name.toLowerCase()}:${season}`;
  const cached = SquadCache.get(cacheKey);
  if (cached) return cached;

  const data = await apiRequest('/players', { search: name, season });
  const players = (data.response || []).map((p) => ({
    id: p.player.id,
    name: p.player.name,
    age: p.player.age,
    nationality: p.player.nationality,
    photo: p.player.photo,
    team: p.statistics?.[0]?.team?.name || null,
  }));

  SquadCache.set(cacheKey, players, SquadCache.TTL.PLAYER_SEARCH);
  return players;
}

module.exports = {
  TEAM_ID_MAP,
  translatePosition,
  powerFromRating,
  valueFromStats,
  difficultyFromGuc,
  currentSeason,
  getTeamApiId,
  getSquad,
  searchTeam,
  searchPlayer,
};
