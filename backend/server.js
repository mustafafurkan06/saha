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
const GameExtrasStore = require('./game-extras-store');
const UpdatesStore = require('./updates-store');
const SiteConfigStore = require('./site-config-store');
const QuestStore = require('./quest-store');
const ChallengeStore = require('./challenge-store');
const SeasonStore = require('./season-store');
const FeedStore = require('./feed-store');
const ClanStore = require('./clan-store');
const TesisStore = require('./tesis-store');
const BotEngine = require('./bot-engine');
const SocialStore = require('./social-store');
const Db = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;
const ROOT_DIR = path.join(__dirname, '..'); // proje kök dizini (HTML dosyalarının bulunduğu yer)

app.use(cors());
// Oyun ekstra içerikleri büyük olabilir: bu yol için daha yüksek gövde sınırı (genel ayardan ÖNCE tanımlanmalı)
app.use('/api/admin/game-extras', express.json({ limit: '2mb' }));
app.use(express.json());

// ================= GÜVENLİK YAMASI (saha-izleme) =================
// Render gibi proxy arkasında gerçek istemci IP'sini kullan
app.set('trust proxy', 1);

// Temel güvenlik başlıkları
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Başarısız girişleri sınırla (yalnızca 401 dönen denemeler sayılır;
// doğru giriş yapan gerçek kullanıcılar etkilenmez).
function failedLoginLimiter(maxFails, windowMs) {
  const fails = new Map(); // ip -> { count, reset }
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of fails) if (v.reset < now) fails.delete(k);
  }, 60 * 1000).unref();
  return (req, res, next) => {
    const key = req.ip;
    const now = Date.now();
    const rec = fails.get(key);
    if (rec && rec.reset > now && rec.count >= maxFails) {
      res.setHeader('Retry-After', Math.ceil((rec.reset - now) / 1000));
      return res.status(429).json({ error: 'Çok fazla hatalı deneme. Lütfen daha sonra tekrar deneyin.' });
    }
    res.on('finish', () => {
      if (res.statusCode === 401) {
        const r = fails.get(key);
        if (!r || r.reset < Date.now()) fails.set(key, { count: 1, reset: Date.now() + windowMs });
        else r.count++;
      }
    });
    next();
  };
}
app.post('/api/admin/login', failedLoginLimiter(5, 15 * 60 * 1000));
app.post('/api/login', failedLoginLimiter(15, 15 * 60 * 1000));
// =================================================================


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

// GÜVENLİK YAMASI: proje kökünün tamamı yayınlanmasın.
// Yalnızca oyunun ihtiyaç duyduğu dosyalar dışarı verilir:
// kök dizindeki .html sayfaları ve css/, js/, data/ klasörleri.
// backend/, .py/.md/.txt dosyaları ve diğer geliştirme dosyaları 404 döner.
const PUBLIC_DIRS = new Set(['css', 'js', 'data', 'icons']);
// PWA dosyaları kök dizinden yayınlanabilsin (manifest, service worker, site ikonu)
const PUBLIC_ROOT_FILES = new Set(['manifest.webmanifest', 'sw.js', 'site.webmanifest', 'favicon.ico']);
app.use((req, res, next) => {
  let p;
  try { p = decodeURIComponent(req.path); } catch (e) { return res.status(400).json({ error: 'Geçersiz istek' }); }
  const parts = p.split('/').filter(Boolean);
  if (parts.length === 0) return next();
  if (parts.some((x) => x === '..' || x.startsWith('.'))) return res.status(404).json({ error: 'Bulunamadı' });
  if (parts.length === 1) {
    const f = parts[0];
    if (PUBLIC_ROOT_FILES.has(f)) return next();
    if (/\.(html?|ico|png|jpe?g|svg|webp|gif)$/i.test(f) || !f.includes('.')) return next();
    return res.status(404).json({ error: 'Bulunamadı' });
  }
  if (PUBLIC_DIRS.has(parts[0])) return next();
  return res.status(404).json({ error: 'Bulunamadı' });
});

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

// ---- 404 (tarayıcı isteklerine özel sayfa, API'lere JSON) ----
app.use((req, res) => {
  const accept = String(req.headers.accept || '');
  if (req.method === 'GET' && accept.includes('text/html')) {
    return res.status(404).sendFile(path.join(ROOT_DIR, '404.html'));
  }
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
      GameExtrasStore.init(),
      SocialStore.init(),
      UpdatesStore.init(),
      SiteConfigStore.init(),
      QuestStore.init(),
      ChallengeStore.init(),
      SeasonStore.init(),
      FeedStore.init(),
      ClanStore.init(),
      TesisStore.init(),
    ]);
    try { BotEngine.init(); console.log('[SAHA] Bot motoru baslatildi.'); } catch (e) { console.warn('[bot] init:', e.message); }
    setInterval(() => { try { BotEngine.tick(); } catch (e) {} }, 60000);
    console.log('[SAHA] Tüm veriler yüklendi.');
  } catch (e) {
    console.error('[SAHA] Başlangıç veri yükleme hatası:', e.message);
  }

  app.listen(PORT, () => {
    console.log(`\n⚽ SAHA sunucusu çalışıyor: http://localhost:${PORT}`);
    // Render free plan uyumasın: her10 dk'da bir prod adresine ping at
    try {
      const PING_URL = process.env.PING_URL || 'https://saha-3833.onrender.com';
      const pingLib = PING_URL.startsWith('http://') ? require('http') : require('https');
      setInterval(() => {
        pingLib.get(PING_URL + '/api/ping', (r) => { r.resume(); }).on('error', () => {});
      }, 10 * 60 * 1000);
      console.log(`   Uyku önleyici: ${PING_URL}/api/ping (10 dk)`);
    } catch (e) {}
    console.log(`   Ana sayfa:     http://localhost:${PORT}/index.html`);
    console.log(`   Admin paneli:  http://localhost:${PORT}/admin/static.html`);
    console.log(`   API örneği:    http://localhost:${PORT}/api/squad/gs\n`);
  });
}

start();
