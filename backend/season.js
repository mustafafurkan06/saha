// ============================================================
// season.js — Sezon Ligi:28 günlük sezonlar, tablo ve şampiyonluk.
// - Sezon penceresi: epoch2026-01-01'den itibaren28 gün (İstanbul).
// - Puan = o sezon aralığındaki tüm oyun skorları toplamı.
// - Bitmiş sezonlar ilk sorgulamada hesaplanıp season-store'a
//   yazılır (şampiyonlar kalıcı olur).
// ============================================================

const UsersStore = require('./users-store');
const SeasonStore = require('./season-store');

const EPOCH = Date.UTC(2026, 0, 1, 0, 0, 0);
const SEASON_LEN_MS = 28 * 86400000;

function dayStr(ms) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date(ms));
}

function seasonWindow(no) {
  const start = EPOCH + (no - 1) * SEASON_LEN_MS;
  const end = start + SEASON_LEN_MS; // exclusive
  return { start: dayStr(start), end: dayStr(end - 1), startMs: start, endMs: end };
}

function currentSeason(now) {
  const t = now || Date.now();
  let idx = Math.floor((t - EPOCH) / SEASON_LEN_MS);
  if (idx < 0) idx = 0;
  const no = idx + 1;
  const w = seasonWindow(no);
  return {
    no,
    start: w.start,
    end: w.end,
    daysLeft: Math.max(0, Math.ceil((w.endMs - t) / 86400000)),
    progressPct: Math.min(100, Math.max(0, Math.round(((t - w.startMs) / SEASON_LEN_MS) * 100)))
  };
}

function top3(table) {
  return table.slice(0, 3).map((e, i) => ({ rank: i + 1, username: e.username, total: e.total_score }));
}

async function getSeasonData() {
  const cur = currentSeason();

  // Bitmiş sezonları tembel hesapla + kalıcıleştir
  const champs = SeasonStore.getChampions();
  let changed = false;
  for (let no = 1; no < cur.no; no++) {
    if (Object.prototype.hasOwnProperty.call(champs, String(no))) continue;
    const w = seasonWindow(no);
    const table = UsersStore.getSeasonTable(w.start, w.end);
    SeasonStore.setSeason(no, top3(table));
    changed = true;
  }
  if (changed) { /* setSeason zaten kaydetti */ }

  const table = UsersStore.getSeasonTable(cur.start, cur.end);

  // Şampiyonlar panosu (boş olmayanlar)
  const champions = Object.keys(SeasonStore.getChampions())
    .map((k) => ({ season: Number(k), top: SeasonStore.getChampions()[k] }))
    .filter((s) => s.top && s.top.length > 0)
    .sort((a, b) => b.season - a.season)
    .slice(0, 5);

  return {
    season: cur,
    top: table.slice(0, 10),
    totalPlayers: table.length,
    champions
  };
}

module.exports = { getSeasonData, currentSeason, seasonWindow };
