// ============================================================
// challenge-store.js — Meydan Okuma: arkadaşına (kod ile) ve bota
// karşı düello. Oyun skorları mevcut /api/score kanalından akar;
// bu modül açık meydan okumalara skoru işler ve sonucu belirler.
//
// Durumlar: waiting (rakip bekleniyor) → active (oynanıyor) → done
// Bot: oluşturulur oluşmaz rakip skoru hazırdır (botScore).
// ============================================================

const Persist = require('./persist');

const KEY = 'challenges';
const FILENAME = 'challenges-data.json';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // karışık harf yok
const EVENT_COOLDOWN_MS = 7000; // quest-store ile aynı ritim (skor zaten orada süzülüyor)
const MAX_LIST = 60;

let cache = null;

// Oyunlar → sayfalar (meydan okuma seçim listesi)
const GAMES = {
  'golcu': { name: 'Golcü', page: 'golcu.html' },
  'rota': { name: 'Rota', page: 'rota.html' },
  'kayip11': { name: 'Kayıp11', page: 'kayip11.html' },
  'izgara9': { name: 'İzgara9', page: 'izgara9.html' },
  'anagram': { name: 'Anagram', page: 'anagram.html' },
  'draft': { name: 'Draft', page: 'draft.html' },
  'ortak-futbolcu': { name: 'Ortak Futbolcu', page: 'ortak-futbolcu.html' },
  'kariyer': { name: 'Kariyer', page: 'kariyer-yolu.html' },
  'piyasa': { name: 'Piyasa', page: 'piyasa.html' },
  '38-0': { name: '38-0', page: '38-0.html' }
};

// Bot bantları (kolay/orta/zor) — oyun skor ölçeklerine göre
// yaklaşık; gerektiğinde buradan ayarlanır.
const BOT_BANDS = {
  'golcu':        { easy: [20, 40],  mid: [45, 60],  hard: [65, 78] },
  'rota':         { easy: [15, 40],  mid: [50, 75],  hard: [80, 95] },
  'kayip11':      { easy: [15, 40],  mid: [50, 75],  hard: [80, 98] },
  'izgara9':      { easy: [25, 50],  mid: [60, 80],  hard: [85, 98] },
  'anagram':      { easy: [20, 50],  mid: [60, 90],  hard: [100, 140] },
  'draft':        { easy: [0, 15],   mid: [20, 40],  hard: [45, 70] },
  'ortak-futbolcu': { easy: [150, 350], mid: [450, 650], hard: [700, 920] },
  'kariyer':      { easy: [40, 80],  mid: [90, 130], hard: [140, 185] },
  'piyasa':       { easy: [45, 70],  mid: [80, 110], hard: [115, 140] },
  '38-0':         { easy: [10, 30],  mid: [35, 60],  hard: [65, 100] }
};

const DIFF_NAMES = { easy: 'Kolay', mid: 'Orta', hard: 'Zor' };

function ensureLoaded() {
  if (!cache) cache = { nextId: 1, list: [] };
  if (!cache.list) cache.list = [];
  return cache;
}
function persist() {
  Persist.save(KEY, FILENAME, cache);
}

function makeCode(st) {
  for (let attempt = 0; attempt < 50; attempt++) {
    let code = '';
    for (let i = 0; i < 6; i++) code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    if (!st.list.some((c) => c.code === code)) return code;
  }
  return 'X' + Date.now().toString(36).toUpperCase().slice(-6);
}

function genBotScore(game, difficulty) {
  const bands = BOT_BANDS[game];
  if (!bands) return null;
  const b = bands[difficulty] || bands.mid;
  return b[0] + Math.floor(Math.random() * (b[1] - b[0] + 1));
}

// ---------- oluşturma ----------
function create(username, game, options) {
  const st = ensureLoaded();
  username = String(username || '').trim();
  if (!username) return { error: 'Kullanıcı gerekli' };
  if (!GAMES[game]) return { error: 'Geçersiz oyun' };

  const bot = options && options.bot;
  let botScore = null;
  let difficulty = null;
  if (bot) {
    difficulty = (bot.difficulty && ['easy', 'mid', 'hard'].includes(bot.difficulty)) ? bot.difficulty : 'mid';
    botScore = genBotScore(game, difficulty);
    if (botScore == null) return { error: 'Bu oyunda bot yok' };
  }

  // Aynı oyun için kullanıcının açık bir meydan okuması varsa yenisini engelleme —
  // serbest olsun; skor en eskisine işlenir (onScore en eskisini seçer).

  const ch = {
    id: st.nextId++,
    code: makeCode(st),
    game,
    creator: username,
    joiner: null,
    creatorScore: null,
    joinerScore: null,
    botScore,
    difficulty,
    status: bot ? 'active' : 'waiting',
    createdAt: Date.now(),
    finishedAt: null,
    winner: null // 'creator' | 'joiner' | 'draw'
  };
  st.list.push(ch);
  if (st.list.length > MAX_LIST) st.list.splice(0, st.list.length - MAX_LIST);
  persist();
  return { ok: true, challenge: publicView(ch, username) };
}

// ---------- katılma ----------
function join(code, username) {
  const st = ensureLoaded();
  username = String(username || '').trim();
  code = String(code || '').trim().toUpperCase();
  if (!username) return { error: 'Kullanıcı gerekli' };
  const ch = st.list.find((c) => c.code === code);
  if (!ch) return { error: 'Meydan okuma bulunamadı' };
  if (ch.creator.toLowerCase() === username.toLowerCase()) return { error: 'Kendi meydan okumanı kabul edemezsin' };
  if (ch.status !== 'waiting') return { error: 'Bu meydan okuma artık dolu' };
  ch.joiner = username;
  ch.status = 'active';
  persist();
  return { ok: true, challenge: publicView(ch, username) };
}

// ---------- skor kancası (/api/score) ----------
function onScore(username, game, score) {
  const st = ensureLoaded();
  username = String(username || '').trim();
  if (!username) return null;
  const now = Date.now();

  // Bu kullanıcının bu oyun için skoru henüz işlenmemiş EN ESKİ meydan okuması
  const mine = st.list.filter((c) => {
    if (c.game !== game || c.status === 'done') return false;
    if (c.creator.toLowerCase() === username.toLowerCase()) return c.creatorScore == null;
    if (c.joiner && c.joiner.toLowerCase() === username.toLowerCase()) return c.joinerScore == null;
    return false;
  });
  if (!mine.length) return null;
  const ch = mine[mine.length - 1]; // en yeni (son eklenen) — spam'de önce eskiler dolmasın diye

  const iAmCreator = ch.creator.toLowerCase() === username.toLowerCase();
  if (iAmCreator) ch.creatorScore = Number(score);
  else ch.joinerScore = Number(score);

  // Karşı tarafın etkin skoru (bot, joiner slotunu doldurur)
  const joinerEff = ch.joinerScore != null ? ch.joinerScore : ch.botScore;
  if (ch.creatorScore == null || joinerEff == null) {
    persist();
    return { code: ch.code, done: false, game: ch.game };
  }

  ch.status = 'done';
  ch.finishedAt = now;
  if (ch.creatorScore > joinerEff) ch.winner = 'creator';
  else if (ch.creatorScore < joinerEff) ch.winner = 'joiner';
  else ch.winner = 'draw';
  persist();

  const myScore = iAmCreator ? ch.creatorScore : joinerEff;
  const opp = iAmCreator ? joinerEff : ch.creatorScore;
  let result = 'draw';
  if (myScore > opp) result = 'win';
  else if (myScore < opp) result = 'lose';

  return {
    code: ch.code,
    done: true,
    game: ch.game,
    result,
    myScore,
    oppScore: opp,
    opponent: iAmCreator
      ? (ch.joiner || ('Bot (' + (DIFF_NAMES[ch.difficulty] || 'Orta') + ')'))
      : ch.creator
  };
}

// ---------- görünümler ----------
function publicView(ch, forUser) {
  const u = String(forUser || '').toLowerCase();
  const done = ch.status === 'done';
  return {
    code: ch.code,
    game: ch.game,
    gameName: (GAMES[ch.game] || {}).name || ch.game,
    creator: ch.creator,
    joiner: ch.joiner,
    isBot: ch.botScore != null,
    difficulty: ch.difficulty,
    status: ch.status,
    // skorlar sadece bitince
    creatorScore: done ? ch.creatorScore : null,
    joinerScore: done ? (ch.botScore != null ? ch.botScore : ch.joinerScore) : null,
    result: done ? resultFor(ch, forUser) : null,
    winner: done ? ch.winner : null,
    createdAt: ch.createdAt,
    finishedAt: ch.finishedAt
  };
}

function resultFor(ch, forUser) {
  const u = String(forUser || '').toLowerCase();
  if (ch.status !== 'done') return null;
  if (ch.creator.toLowerCase() === u) {
    if (ch.winner === 'creator') return 'win';
    if (ch.winner === 'joiner') return 'lose';
    return 'draw';
  }
  if (ch.joiner && ch.joiner.toLowerCase() === u) {
    if (ch.winner === 'joiner') return 'win';
    if (ch.winner === 'creator') return 'lose';
    return 'draw';
  }
  return null;
}

function getByCode(code) {
  const st = ensureLoaded();
  code = String(code || '').trim().toUpperCase();
  const ch = st.list.find((c) => c.code === code);
  if (!ch) return null;
  return publicView(ch, null); // skorlar done'a kadar gizli
}

function listFor(username, limit) {
  const st = ensureLoaded();
  username = String(username || '').trim().toLowerCase();
  return st.list
    .filter((c) => (c.creator || '').toLowerCase() === username || (c.joiner || '').toLowerCase() === username)
    .slice(-Number(limit || 10))
    .reverse()
    .map((c) => publicView(c, username));
}

async function init() {
  cache = await Persist.load(KEY, FILENAME, { nextId: 1, list: [] });
  if (!cache.list) cache.list = [];
  return cache;
}

module.exports = {
  init, create, join, onScore, getByCode, listFor, GAMES, DIFF_NAMES
};
