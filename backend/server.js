// ============================================================
// SAHA - Ana Sunucu
// Statik oyun sitesini VE API-Football entegrasyon uçlarını
// aynı Express sunucusundan yayınlar.
// ============================================================

require('dotenv').config();

const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');

const apiRoutes = require('./api-routes');
const SquadCache = require('./squad-cache');
const PlayersStore = require('./players-store');
const TeamErasStore = require('./team-eras-store');
const UsersStore = require('./users-store');
const FeedbackStore = require('./feedback-store');
const TeamRenamesStore = require('./team-renames-store');
const TeamExtrasStore = require('./team-extras-store');
const SocialStore = require('./social-store');
const Db = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;
const ROOT_DIR = path.join(__dirname, '..'); // proje kök dizini (HTML dosyalarının bulunduğu yer)

app.use(cors());
app.use(express.json());

// ---- API uçları ----
app.use('/api', apiRoutes);

// TEAMS_ERA verisini (takım id -> isim eşleşmesi için) bir kez oku ve önbelleğe al
let _teamsEraCache = null;
function getTeamsEra() {
  if (_teamsEraCache) return _teamsEraCache;
  try {
    const vm = require('vm');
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

// ---- js/players.js'i sunucudaki güncel veriden dinamik üret ----
// Statik dosya sunulmadan ÖNCE burada yakalanır ki admin panelinden
// yapılan değişiklikler (oyuncular + 38-0 dönem ekleri) tüm ziyaretçilere yansısın.
app.get('/js/players.js', (req, res) => {
  const basePlayers = PlayersStore.getAll().slice();

  // 38-0 dönem ekleri, isim çakışmadıkça havuza eklenir (aynı mantık eskiden
  // tarayıcıda localStorage üzerinden çalışıyordu, artık sunucuda ve herkes
  // için ortak).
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

  res.type('application/javascript');
  res.send(
    `// Bu dosya sunucu tarafından dinamik üretilir (backend/players-store.js + team-eras-store.js)\n` +
    `const PLAYERS = ${JSON.stringify(enriched)};\n` +
    `window.PLAYERS = PLAYERS;\n` +
    `console.log('[SAHA] ' + window.PLAYERS.length + ' oyuncu yüklendi (sunucudan)');\n`
  );
});

// ---- Admin paneli (statik) ----
app.use('/admin', express.static(path.join(ROOT_DIR, 'admin', 'public'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.js') || filePath.endsWith('.css')) {
      res.setHeader('Cache-Control', 'no-cache');
    }
  }
}));

// ---- Oyunun statik dosyaları (HTML, CSS, JS, data) ----
// JS/CSS dosyaları için "no-cache" gönderiyoruz: tarayıcı dosyayı hâlâ
// önbellekte tutar ama HER İSTEKTE sunucuya "değişmiş mi?" diye sorar
// (304 Not Modified / yeni içerik). Bu, admin panelinden yapılan kod
// güncellemelerinin tarayıcılarda "takılı kalmasını" önler.
app.use(express.static(ROOT_DIR, {
  extensions: ['html'],
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.js') || filePath.endsWith('.css')) {
      res.setHeader('Cache-Control', 'no-cache');
    }
  }
}));

// ---- Basit sağlık kontrolü ----
app.get('/healthz', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

// ---- 404 ----
app.use((req, res) => {
  res.status(404).json({ error: 'Bulunamadı' });
});

// Sunucu açılışında süresi dolmuş önbellek kayıtlarını temizle
try {
  const removed = SquadCache.clearExpired();
  if (removed) console.log(`[SAHA] ${removed} süresi dolmuş önbellek kaydı temizlendi.`);
} catch (e) {
  console.warn('[SAHA] Önbellek temizleme atlandı:', e.message);
}

// ---- Sunucuyu başlat: önce TÜM verileri (DB varsa Postgres'ten, yoksa
// dosyadan) yükle, sonra dinlemeye başla. Bu sırayı bozmak, ilk isteklerin
// boş/eksik veriyle karşılaşmasına sebep olabilir.
async function start() {
  if (Db.isConfigured()) {
    try {
      await Db.ensureTable();
      console.log('[SAHA] Kalıcı veritabanı (Postgres) bağlantısı aktif.');
    } catch (e) {
      console.error('[SAHA] Veritabanı tablosu oluşturulamadı, dosya moduna düşülüyor:', e.message);
    }
  } else {
    console.log('[SAHA] DATABASE_URL tanımlı değil, dosya tabanlı depolama kullanılıyor (kalıcı DEĞİL).');
  }

  try {
    await Promise.all([
      PlayersStore.init(),
      UsersStore.init(),
      FeedbackStore.init(),
      TeamErasStore.init(),
      TeamRenamesStore.init(),
      TeamExtrasStore.init(),
      SocialStore.init(),
    ]);
    console.log('[SAHA] Tüm veriler yüklendi.');
  } catch (e) {
    console.error('[SAHA] Başlangıç veri yükleme hatası:', e.message);
  }

  app.listen(PORT, () => {
    console.log(`\n⚽ SAHA sunucusu çalışıyor: http://localhost:${PORT}`);
    console.log(`   Ana sayfa:     http://localhost:${PORT}/index.html`);
    console.log(`   Admin paneli:  http://localhost:${PORT}/admin/static.html`);
    console.log(`   API örneği:    http://localhost:${PORT}/api/squad/gs\n`);
  });
}

start();
