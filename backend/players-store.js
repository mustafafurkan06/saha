// ============================================================
// PlayersStore — Oyuncu veritabanını sunucuda saklar.
// İlk çalıştırmada data/players-seed.json'dan başlangıç verisini
// alır, sonraki değişiklikler kalıcı depolamaya (DB varsa Postgres,
// yoksa dosya) yazılır.
// ============================================================

const fs = require('fs');
const path = require('path');
const Persist = require('./persist');

const SEED_FILE = path.join(__dirname, 'data', 'players-seed.json');
const KEY = 'players';
const FILENAME = 'players-data.json';

let cache = null;

function loadSeed() {
  try {
    return JSON.parse(fs.readFileSync(SEED_FILE, 'utf-8'));
  } catch (e) {
    console.warn('[PlayersStore] seed dosyası okunamadı:', e.message);
    return [];
  }
}

async function init() {
  cache = await Persist.load(KEY, FILENAME, null);
  if (cache === null) cache = loadSeed();
  return cache;
}

function getAll() {
  if (cache === null) cache = loadSeed(); // init() henüz çalışmadıysa (beklenmeyen durum) geçici geri dönüş
  return cache;
}

function saveAll(players) {
  if (!Array.isArray(players)) {
    throw new Error('Oyuncu listesi bir dizi (array) olmalı.');
  }
  cache = players;
  Persist.save(KEY, FILENAME, cache);
  return cache;
}

function resetToSeed() {
  return saveAll(loadSeed());
}

module.exports = { init, getAll, saveAll, resetToSeed };
