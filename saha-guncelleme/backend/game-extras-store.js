// ============================================================
// GameExtrasStore — 7 oyunun (Rota, Ortak Futbolcu, Draft, Kariyer Yolu,
// Izgara 9, Anagram, Kayip 11) admin panelinden eklenen ekstra içeriklerini
// SUNUCUDA saklar. Böylece tüm oyuncular görür (eskiden yalnızca admin'in
// tarayıcısındaki localStorage'da duruyordu).
// Format: { rota: [...], common: [...], draft: [...], ... }
// ============================================================
const Persist = require('./persist');

const KEY = 'game_extras';
const FILENAME = 'game-extras-data.json';
const GAMES = ['rota', 'common', 'draft', 'kariyer', 'izgara9', 'anagram', 'kayip11'];
const MAX_ITEMS = 5000;
const MAX_ITEM_BYTES = 8000;

let cache = null;

async function init() {
  cache = await Persist.load(KEY, FILENAME, {});
  if (!cache || typeof cache !== 'object' || Array.isArray(cache)) cache = {};
  return cache;
}

function getAll() {
  const out = {};
  for (const g of GAMES) out[g] = Array.isArray(cache && cache[g]) ? cache[g] : [];
  return out;
}

function setGame(game, items) {
  if (GAMES.indexOf(game) < 0) throw new Error('Geçersiz oyun');
  if (!Array.isArray(items)) throw new Error('items bir dizi olmalı');
  if (items.length > MAX_ITEMS) throw new Error('Çok fazla kayıt (en fazla ' + MAX_ITEMS + ')');
  for (const it of items) {
    const ok = typeof it === 'string' || (it && typeof it === 'object' && !Array.isArray(it));
    if (!ok) throw new Error('Geçersiz kayıt biçimi');
    if (JSON.stringify(it).length > MAX_ITEM_BYTES) throw new Error('Bir kayıt çok büyük');
  }
  if (!cache) cache = {};
  cache[game] = items;
  Persist.save(KEY, FILENAME, cache);
  return items.length;
}

module.exports = { init, getAll, setGame, GAMES };
