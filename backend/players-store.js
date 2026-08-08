// ============================================================
// PlayersStore — Oyuncu veritabanını sunucuda saklar.
// İlk çalıştırmada data/players-seed.json'dan başlangıç verisini
// alır, sonraki değişiklikler data/players-data.json'a yazılır.
//
// NOT: Render'ın ücretsiz planında disk, her yeni deploy'da
// (git push sonrası) sıfırlanır. Yani admin panelinden yapılan
// değişiklikler bir sonraki kod güncellemesine kadar kalıcıdır,
// ama kalıcı bir veritabanı (Postgres vb.) değildir.
// ============================================================

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'players-data.json');
const SEED_FILE = path.join(DATA_DIR, 'players-seed.json');

let cache = null;

function ensureLoaded() {
  if (cache) return cache;

  if (fs.existsSync(DATA_FILE)) {
    try {
      cache = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      return cache;
    } catch (e) {
      console.warn('[PlayersStore] players-data.json okunamadı, seed kullanılıyor:', e.message);
    }
  }

  // Henüz hiç kaydedilmemiş, seed'den başla
  try {
    cache = JSON.parse(fs.readFileSync(SEED_FILE, 'utf-8'));
  } catch (e) {
    console.warn('[PlayersStore] seed dosyası okunamadı:', e.message);
    cache = [];
  }
  return cache;
}

function getAll() {
  return ensureLoaded();
}

function saveAll(players) {
  if (!Array.isArray(players)) {
    throw new Error('Oyuncu listesi bir dizi (array) olmalı.');
  }
  cache = players;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(players), 'utf-8');
  return cache;
}

function resetToSeed() {
  const seed = JSON.parse(fs.readFileSync(SEED_FILE, 'utf-8'));
  return saveAll(seed);
}

module.exports = { getAll, saveAll, resetToSeed };
