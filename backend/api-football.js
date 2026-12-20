const fetch = require('node-fetch');

// Primary key name matches the direct API-FOOTBALL dashboard. Keep the old
// RAPIDAPI_KEY env name as a temporary compatibility fallback for deployments.
const API_FOOTBALL_KEY = process.env.API_FOOTBALL_KEY || process.env.RAPIDAPI_KEY || '';
const BASE_URL = 'https://v3.football.api-sports.io';

const TEAM_ID_MAP = {
  gs: 645, fb: 611, bjk: 644, ts: 649, mke: 993, gra: 1016,
  kas: 1001, kon: 1002, siv: 1004, ant: 1005, kay: 1006, al: 1014
};

class ApiFootball {
  static async request(endpoint) {
    if (!API_FOOTBALL_KEY) {
      const err = new Error('API_FOOTBALL_KEY ortam değişkeni tanımlı değil.');
      err.code = 'NO_API_KEY';
      throw err;
    }
    const url = BASE_URL + endpoint;
    const res = await fetch(url, {
      headers: {
        'x-apisports-key': API_FOOTBALL_KEY
      }
    });
    if (!res.ok) {
      const err = new Error('HTTP Hatası: ' + res.status);
      err.status = res.status;
      throw err;
    }
    const json = await res.json();
    if (json.errors && Object.keys(json.errors).length > 0) {
      const errorMsg = Object.values(json.errors).join(', ');
      throw new Error('API Hatası: ' + errorMsg);
    }
    return json;
  }

  // Takım arama - sonuçları listele
  static async searchTeams(query) {
    const data = await this.request('/teams?search=' + encodeURIComponent(query));
    if (!data || !data.response || data.response.length === 0) {
      return [];
    }
    return data.response.map(item => ({
      id: item.team.id,
      name: item.team.name,
      country: item.team.country,
      logo: item.team.logo
    }));
  }

  static async getSquad(teamCode, opts = {}) {
    let apiTeamId = null;

    // 1) id_123 formatında direkt ID
    if (typeof teamCode === 'string' && teamCode.startsWith('id_')) {
      apiTeamId = parseInt(teamCode.replace('id_', ''), 10);
    }

    // 2) Kısaltma haritasından bak
    if (!apiTeamId && TEAM_ID_MAP[teamCode.toLowerCase()]) {
      apiTeamId = TEAM_ID_MAP[teamCode.toLowerCase()];
    }

    // 3) Arama yap ve searchOnly modundaysa sadece sonuçları dön
    if (!apiTeamId) {
      const searchResults = await this.searchTeams(teamCode);
      if (opts.searchOnly) {
        return { searchResults: searchResults };
      }
      if (searchResults.length > 0) {
        apiTeamId = searchResults[0].id;
      } else {
        throw new Error('Takım bulunamadı: ' + teamCode);
      }
    }

    // Uyruk bilgisi için detaylı tarama
    const allPlayersMap = new Map();
    try {
      let page = 1;
      let totalPages = 1;
      while (page <= totalPages && page <= 3) {
        const pData = await this.request('/players?team=' + apiTeamId + '&season=2024&page=' + page);
        if (pData && pData.response) {
          totalPages = pData.paging.total;
          pData.response.forEach(item => {
            allPlayersMap.set(item.player.id, item.player.nationality);
          });
        }
        page++;
      }
    } catch(e) {
      console.log('Uyruk çekilirken hata:', e.message);
    }

    // Güncel aktif kadroyu çek
    const data = await this.request('/players/squads?team=' + apiTeamId);
    if (!data || !data.response || data.response.length === 0) {
      throw new Error('Kadro boş geldi');
    }

    const teamName = data.response[0].team.name;
    const players = data.response[0].players;

    const squad = players.map(p => {
      let uyruk = allPlayersMap.get(p.id) || 'Bilinmiyor';
      if (uyruk === 'Turkey') uyruk = 'Türkiye';

      return {
        id: p.id,
        name: p.name,
        age: p.age,
        number: p.number,
        position: p.position,
        nationality: uyruk,
        market_value: 5.0,
        power: Math.floor(70 + (Math.random() * 15))
      };
    });

    return { teamName: teamName, squad: squad };
  }
}

module.exports = ApiFootball;
