// ============================================================
// season-store.js — Sezon şampiyonları (bitmiş sezonların
// nihai sıralaması; skor sıfırlanmasından etkilenmez).
// ============================================================

const Persist = require('./persist');

const KEY = 'seasons';
const FILENAME = 'seasons-data.json';

let cache = null;

async function init() {
  cache = await Persist.load(KEY, FILENAME, { champions: {} });
  if (!cache.champions) cache.champions = {};
  return cache;
}

function ensureLoaded() {
  if (!cache) cache = { champions: {} };
  return cache;
}

function getChampions() {
  return ensureLoaded().champions;
}

function setSeason(no, top) {
  const st = ensureLoaded();
  st.champions[String(no)] = top;
  Persist.save(KEY, FILENAME, st);
}

module.exports = { init, getChampions, setSeason };
