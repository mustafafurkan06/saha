const fetch = require('node-fetch');

const RAPIDAPI_KEY = 'a8cc60ec2f451f413614972c8c310b31';
const RAPIDAPI_HOST = 'v3.football.api-sports.io';
const BASE_URL = 'https://' + RAPIDAPI_HOST;

const TEAM_ID_MAP = {
  gs: 645, fb: 611, bjk: 644, ts: 649, mke: 993, gra: 1016,
  kas: 1001, kon: 1002, siv: 1004, ant: 1005, kay: 1006, al: 1014
};

class ApiFootball {
  static async request(endpoint) {
    const url = BASE_URL + endpoint;
    const res = await fetch(url, {
      headers: {
        'x-apisports-key': RAPIDAPI_KEY,
        'x-rapidapi-key': RAPIDAPI_KEY,
        'x-rapidapi-host': RAPIDAPI_HOST
      }
    });
    if (!res.ok) {
      const err = new Error('HTTP Hatası: ' + res.status);
      err.status = res.status;
      throw err;
    }
    return await res.json();
  }

  static async getSquad(teamCode, opts = {}) {
    let apiTeamId = TEAM_ID_MAP[teamCode.toLowerCase()];
    
    if (!apiTeamId) {
      const searchData = await this.request('/teams?search=' + encodeURIComponent(teamCode));
      if (searchData && searchData.response && searchData.response.length > 0) {
        apiTeamId = searchData.response[0].team.id;
      } else {
        throw new Error('Takım dünyada bulunamadı: ' + teamCode);
      }
    }

    // 1. Uyrukları (Nationality) alabilmek için detaylı tarama yap
    const allPlayersMap = new Map();
    try {
      let page = 1;
      let totalPages = 1;
      while (page <= totalPages && page <= 3) { // Maksimum 3 sayfa tara (kota dostu)
        const pData = await this.request('/players?team=' + apiTeamId + '&season=2025&page=' + page);
        if (pData && pData.response) {
          totalPages = pData.paging.total;
          pData.response.forEach(item => {
            allPlayersMap.set(item.player.id, item.player.nationality);
          });
        }
        page++;
      }
    } catch(e) {
      console.log("Uyruk cekilirken hata:", e.message);
    }

    // 2. Güncel aktif kadroyu çek
    const data = await this.request('/players/squads?team=' + apiTeamId);
    if (!data || !data.response || data.response.length === 0) {
      throw new Error("Kadro API'den boş geldi.");
    }

    const teamName = data.response[0].team.name;
    const players = data.response[0].players;

    const squad = players.map(p => {
      let uyruk = allPlayersMap.get(p.id) || "Bilinmiyor";
      // Eger 'Turkey' ise 'Türkiye' yapalım ufak dokunuş
      if(uyruk === 'Turkey') uyruk = 'Türkiye';

      return {
        id: p.id,
        name: p.name,
        age: p.age,
        number: p.number,
        position: p.position,
        nationality: uyruk,
        market_value: 5.0,
        power: Math.floor(70 + (Math.random()*15))
      };
    });

    return { teamName: teamName, squad: squad };
  }
}

module.exports = ApiFootball;
