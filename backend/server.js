// ============================================================
// SAHA - Ana Sunucu
// Statik oyun sitesini VE API-Football entegrasyon uçlarını
// aynı Express sunucusundan yayınlar.
// ============================================================

require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');

const apiRoutes = require('./api-routes');
const SquadCache = require('./squad-cache');
const PlayersStore = require('./players-store');

const app = express();
const PORT = process.env.PORT || 3001;
const ROOT_DIR = path.join(__dirname, '..'); // proje kök dizini (HTML dosyalarının bulunduğu yer)

app.use(cors());
app.use(express.json());

// ---- API uçları ----
app.use('/api', apiRoutes);

// ---- js/players.js'i sunucudaki güncel veriden dinamik üret ----
// Statik dosya sunulmadan ÖNCE burada yakalanır ki admin panelinden
// yapılan değişiklikler tüm ziyaretçilere yansısın.
app.get('/js/players.js', (req, res) => {
  const players = PlayersStore.getAll();
  res.type('application/javascript');
  res.send(
    `// Bu dosya sunucu tarafından dinamik üretilir (backend/players-store.js)\n` +
    `const PLAYERS = ${JSON.stringify(players)};\n` +
    `window.PLAYERS = PLAYERS;\n` +
    `console.log('[SAHA] ' + window.PLAYERS.length + ' oyuncu yüklendi (sunucudan)');\n`
  );
});

// ---- Admin paneli (statik) ----
app.use('/admin', express.static(path.join(ROOT_DIR, 'admin', 'public')));

// ---- Oyunun statik dosyaları (HTML, CSS, JS, data) ----
app.use(express.static(ROOT_DIR, { extensions: ['html'] }));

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

app.listen(PORT, () => {
  console.log(`\n⚽ SAHA sunucusu çalışıyor: http://localhost:${PORT}`);
  console.log(`   Ana sayfa:     http://localhost:${PORT}/index.html`);
  console.log(`   Admin paneli:  http://localhost:${PORT}/admin/static.html`);
  console.log(`   API örneği:    http://localhost:${PORT}/api/squad/gs\n`);
});
