// ============================================================
// SAHA API Entegrasyon Yardımcıları (Frontend)
// ============================================================
// Bu dosya, oyun sayfalarının backend üzerinden API-Football
// kadro verilerini çekmesini ve mevcut PLAYERS modeline
// eklemesini sağlar.
//
// KULLANIM:
//   <script src="js/players.js"></script>
//   <script src="js/api-integration.js"></script>
//   ...
//   const api = new SahaApiClient();              // bağlan
//   const squad = await api.getSquad('gs');       // Galatasaray kadrosu
//   const merged = api.mergeIntoGame(squad.players); // oyuna ekle
//   api.useAsGamePlayers();                       // API oyuncularını ana model yap
// ============================================================

class SahaApiClient {
  constructor(baseUrl = '') {
    // baseUrl boşsa aynı sunucu (backend statik olarak sunuyor)
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this._teamCache = new Map();
  }

  /**
   * Belirli bir takımın kadrosunu çeker.
   * @param {string|number} teamId - "gs", "fb" veya API id (645)
   * @param {Object} opts
   * @param {boolean} opts.enrich - oyuncu detayları (çok istek harcar)
   * @param {boolean} opts.force  - önbelleği atla
   */
  async getSquad(teamId, { enrich = false, force = false } = {}) {
    const key = `${teamId}:${enrich}:${force}`;
    if (this._teamCache.has(key)) return this._teamCache.get(key);

    const params = new URLSearchParams();
    if (enrich) params.set('enrich', '1');
    if (force) params.set('force', '1');

    const res = await fetch(`${this.baseUrl}/api/squad/${teamId}?${params}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Kadro çekilemedi.');
    if (data.error) throw new Error(data.error);

    this._teamCache.set(key, data);
    return data;
  }

  /** Takım adıyla API'de arama (id eşlemesi için). */
  async searchTeam(name) {
    const res = await fetch(`${this.baseUrl}/api/team/search?name=${encodeURIComponent(name)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Takım aranamadı.');
    return data.teams || [];
  }

  /** Oyuncu adıyla arama. */
  async searchPlayer(name) {
    const res = await fetch(`${this.baseUrl}/api/player/search?name=${encodeURIComponent(name)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Oyuncu aranamadı.');
    return data.players || [];
  }

  /** Önbellek istatistikleri. */
  async cacheStats() {
    const res = await fetch(`${this.baseUrl}/api/cache/stats`);
    return res.json();
  }

  /**
   * API oyuncularını oyun modeline ekler.
   * Mevcut window.PLAYERS dizisine "api-" id'leriyle ekler;
   * aynı isim+kulüp varsa günceller, yoksa ekler.
   * @param {Array} apiPlayers - API'den gelen oyuncular
   * @param {Array} [basePlayers] - hedef dizi (varsayılan window.PLAYERS)
   */
  mergeIntoGame(apiPlayers, basePlayers = null) {
    const target = basePlayers || (window.PLAYERS || []);
    let added = 0, updated = 0;

    for (const p of apiPlayers) {
      // aynı isim+kulüp eşleşmesi ara
      const idx = target.findIndex(
        (x) => x.name === p.name && (!p.kulup || x.kulup === p.kulup)
      );
      if (idx !== -1) {
        // mevcut oyuncuyu API verisiyle güncelle (id'yi koru)
        const keepId = target[idx].id;
        target[idx] = { ...p, id: keepId };
        updated++;
      } else {
        target.push(p);
        added++;
      }
    }

    console.log(`[SAHA API] ${added} eklendi, ${updated} güncellendi.`);
    return { added, updated, total: target.length };
  }

  /**
   * API oyuncularını oyunun ana veri kaynağı yapar.
   * Mevcut PLAYERS'ı koruyarak başına API oyuncularını ekler.
   */
  useAsGamePlayers(apiPlayers) {
    if (!window.PLAYERS) window.PLAYERS = [];
    window.PLAYERS = [...apiPlayers, ...window.PLAYERS];
    console.log(`[SAHA API] Ana havuz ${window.PLAYERS.length} oyuncu.`);
  }

/**
   * Tek seferde birden fazla takımın kadrosunu çekip oyuna ekler.
   * @param {string[]} teamKeys - ["gs","fb","bjk"]
   * @param {Object} opts
   */
  async loadTeamsAndMerge(teamKeys, { enrich = false } = {}) {
    const allPlayers = [];
    for (const key of teamKeys) {
      try {
        const squad = await this.getSquad(key, { enrich });
        allPlayers.push(...squad.players);
        console.log(`[SAHA API] ${squad.team.name}: ${squad.players.length} oyuncu`);
      } catch (e) {
        console.warn(`[SAHA API] ${key} yüklenemedi:`, e.message);
      }
    }
    return this.mergeIntoGame(allPlayers);
  }

  // ============================================================
  // FOOTBALL-DATA.ORG YÖNTEMLERİ (RapidAPI gerektirmez)
  // ============================================================

  /**
   * football-data.org'da takım arama.
   * @param {string} name - takım adı
   */
  async fdSearchTeam(name) {
    const res = await fetch(`${this.baseUrl}/api/fd/team/search?name=${encodeURIComponent(name)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Takım aranamadı.');
    return data.teams || [];
  }

  /**
   * football-data.org ile takım kadrosu çek.
   * @param {string|number} teamId - "man-city" veya API id (65)
   * @param {Object} opts
   */
  async fdGetSquad(teamId, { force = false } = {}) {
    const key = `fd:${teamId}:${force}`;
    if (this._teamCache.has(key)) return this._teamCache.get(key);

    const params = new URLSearchParams();
    if (force) params.set('force', '1');

    const res = await fetch(`${this.baseUrl}/api/fd/squad/${teamId}?${params}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Kadro çekilemedi.');
    if (data.error) throw new Error(data.error);

    this._teamCache.set(key, data);
    return data;
  }

  /**
   * football-data.org destekli tüm takımları listele.
   */
  async fdListTeams() {
    const res = await fetch(`${this.baseUrl}/api/fd/teams`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Takım listesi alınamadı.');
    return data.teams || [];
  }

  /**
   * football-data.org'dan bir takımın kadrosunu çekip oyuna ekler.
   * @param {string|number} teamId - "man-city" veya API id (65)
   */
  async fdLoadAndMerge(teamId) {
    const squad = await this.fdGetSquad(teamId);
    return this.mergeIntoGame(squad.players);
  }
}

window.SahaApiClient = SahaApiClient;

