// ============================================================
// db.js — Postgres bağlantısı (Neon.tech gibi ücretsiz servisler için)
//
// Basit bir "key-value" tablosu kullanıyoruz (kv_store). Her store
// modülü (players-store, users-store, vb.) kendi tüm verisini TEK bir
// JSON blob olarak burada saklıyor. Bu, mevcut dosya-tabanlı mantığı
// neredeyse hiç değiştirmeden gerçek, KALICI bir veritabanına taşımamızı
// sağlıyor — Render'ın ücretsiz planında her deploy'da diskin
// sıfırlanması artık sorun olmuyor, çünkü veri Neon'da duruyor.
// ============================================================

const { Pool } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL || '';

let pool = null;
if (DATABASE_URL) {
  pool = new Pool({
    connectionString: DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    // ÖNEMLİ: Neon.tech gibi ücretsiz servisler de birkaç dakika
    // hareketsizlikte "uykuya" geçebiliyor. Bağlantı zaman aşımı
    // olmadan, uyanma sırasında sorgu süresiz beklerdi ve bu da
    // Render'ın "sunucu cevap vermiyor" diyerek 502 vermesine sebep
    // olurdu. Bu limitlerle, DB yavaşsa/erişilemezse HIZLICA hata
    // veriyoruz ki dosya-tabanlı yedeğe (fallback) düşülebilsin.
    connectionTimeoutMillis: 8000,
    query_timeout: 8000,
    statement_timeout: 8000,
    max: 5,
  });
  pool.on('error', (err) => {
    console.warn('[db] Beklenmeyen havuz hatası (yakalandı, sunucu çökmedi):', err.message);
  });
}

function isConfigured() {
  return !!pool;
}

async function ensureTable() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS kv_store (
      key TEXT PRIMARY KEY,
      value JSONB NOT NULL,
      updated_at TIMESTAMPTZ DEFAULT now()
    )
  `);
}

async function kvGet(key) {
  if (!pool) return null;
  const res = await pool.query('SELECT value FROM kv_store WHERE key = $1', [key]);
  if (res.rows.length === 0) return null;
  return res.rows[0].value;
}

async function kvSet(key, value) {
  if (!pool) return;
  await pool.query(
    `INSERT INTO kv_store (key, value, updated_at) VALUES ($1, $2, now())
     ON CONFLICT (key) DO UPDATE SET value = $2, updated_at = now()`,
    [key, JSON.stringify(value)]
  );
}

module.exports = { isConfigured, ensureTable, kvGet, kvSet };
