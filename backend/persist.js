// ============================================================
// persist.js — Store modüllerinin ortak yükleme/kaydetme katmanı.
//
// DATABASE_URL ayarlanmışsa (Neon Postgres) veri ORADA saklanır ve
// deploy'lar arasında KALICIDIR. Ayarlanmamışsa (yerel geliştirme veya
// henüz kurulum yapılmamışsa) eski dosya-tabanlı yönteme düşülür.
// ============================================================

const fs = require('fs');
const path = require('path');
const db = require('./db');

const DATA_DIR = path.join(__dirname, 'data');

async function load(key, filename, defaultValue) {
  if (db.isConfigured()) {
    try {
      const val = await db.kvGet(key);
      if (val !== null) return val;
    } catch (e) {
      console.warn(`[persist] DB okuma hatası (${key}):`, e.message);
    }
  }

  const filePath = path.join(DATA_DIR, filename);
  if (fs.existsSync(filePath)) {
    try {
      return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    } catch (e) {
      console.warn(`[persist] dosya okuma hatası (${filename}):`, e.message);
    }
  }

  return defaultValue;
}

function save(key, filename, value) {
  // Yerel dosyaya da yaz (DB yoksa fallback olarak kullanılır; DB varsa
  // bu sadece geliştirme kolaylığı için, ana kaynak DB'dir).
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(path.join(DATA_DIR, filename), JSON.stringify(value), 'utf-8');
  } catch (e) {
    // Render gibi bazı ortamlarda dosya yazımı sorunsuzdur ama DB varsa
    // zaten asıl kaynak o olduğu için burada sessizce geçebiliriz.
  }

  if (db.isConfigured()) {
    db.kvSet(key, value).catch((e) => {
      console.warn(`[persist] DB yazma hatası (${key}):`, e.message);
    });
  }
}

module.exports = { load, save };
