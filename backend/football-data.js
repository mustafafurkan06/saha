// ============================================================
// football-data.org istemcisi (RapidAPI'ye alternatif, ücretsiz katmanı var)
// https://www.football-data.org/
// ============================================================

const fetch = require('node-fetch');
const SquadCache = require('./squad-cache');

const FD_KEY = process.env.FOOTBALL_DATA_KEY || '';
const BASE_URL = 'https://api.football-data.org/v4';

async function fdRequest(endpoint) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: FD_KEY ? { 'X-Auth-Token': FD_KEY } : {},
  });
  if (!res.ok) {
    const err = new Error(`HTTP Hatası: ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

const POSITION_MAP = {
  Goalkeeper: 'Kaleci',
  Defence: 'Defans',
  Midfield: 'Orta Saha',
  Offence: 'Forvet',
};

function translatePosition(pos) {
  return POSITION_MAP[pos] || pos || 'Orta Saha';
}

function normalizeSquad(team) {
  return (team.squad || []).map((p) => ({
    id: `fd-${p.id}`,
    name: p.name,
    uyruk: p.nationality || '',
    lig: '',
    kulup: team.name,
    mevki: translatePosition(p.position),
    yas: p.dateOfBirth
      ? Math.floor((Date.now() - new Date(p.dateOfBirth).getTime()) / (365.25 * 24 * 3600 * 1000))
      : null,
    no: p.shirtNumber ?? null,
    ayak: 'Sağ',
    zorluk: 2,
    deger: 50,
    guc: 78,
  }));
}

async function listTeams() {
  const cacheKey = 'fd:teams:list';
  const cached = SquadCache.get(cacheKey);
  if (cached) return cached;

  // Örnek: Premier League (competition code PL). Genişletilebilir.
  const data = await fdRequest('/competitions/PL/teams');
  const teams = (data.teams || []).map((t) => ({ id: t.id, name: t.name, shortName: t.shortName, crest: t.crest }));

  SquadCache.set(cacheKey, teams, SquadCache.TTL.TEAM);
  return teams;
}

async function searchTeam(name) {
  const teams = await listTeams();
  const lower = name.toLowerCase();
  return teams.filter((t) => t.name.toLowerCase().includes(lower) || (t.shortName || '').toLowerCase().includes(lower));
}

async function getSquad(teamId, { force = false } = {}) {
  const cacheKey = `fd:squad:${teamId}`;
  if (!force) {
    const cached = SquadCache.get(cacheKey);
    if (cached) return cached;
  }

  const data = await fdRequest(`/teams/${teamId}`);
  const result = {
    team: { id: data.id, name: data.name, logo: data.crest },
    players: normalizeSquad(data),
  };

  SquadCache.set(cacheKey, result, SquadCache.TTL.SQUAD);
  return result;
}

module.exports = { listTeams, searchTeam, getSquad };
