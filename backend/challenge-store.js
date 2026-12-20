// ============================================================
// challenge-store.js — Meydan Okuma v2: eşleşme → LOBBY (hazır +
// kalıp sohbet) → oyun → sonuç.
//
// Durumlar: waiting (rakip bekleniyor) → lobby (hazır kontrolü)
//           → playing (oynanıyor) → done
// - Bot: gerçek insan gibi eşleşir;1.2-3.5 sn içinde "Hazırım!" der,
//   oyuncuya cevap verir. Hazır verilmezse15 SN'DE oyun otomatik başlar.
// - Arkadaşta da aynı hazır sistemi geçerlidir.
// - Sohbet yalnızca izinli kalıp mesajlardır (spam engelli).
// ============================================================

const Persist = require('./persist');

const KEY = 'challenges';
const FILENAME = 'challenges-data.json';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_LIST = 60;
const LOBBY_TIMEOUT_MS = 15000;
const BOT_READY_MIN_MS = 1200;
const BOT_READY_MAX_MS = 3500;
const BOT_REPLY_DELAY_MS = 1200;
const MAX_CHAT = 40;

const CHAT_PRESETS = ['Başarılar!', 'Hazırım!', 'Hadi başlayalım!', 'İyi şanslar!', 'Hadi bakalım!', 'GG'];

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
  '38-0': { name: '38-0', page: '38-0.html' },
  'oynamadi': { name: 'Oynamadı', page: 'oynamadi.html' }
};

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
  '38-0':         { easy: [10, 30],  mid: [35, 60],  hard: [65, 100] },
  'oynamadi':     { easy: [150, 450], mid: [500, 900], hard: [950, 1500] }
};

const DIFF_NAMES = { easy: 'Kolay', mid: 'Orta', hard: 'Zor' };

function ensureLoaded() {
  if (!cache) cache = { nextId: 1, list: [] };
  if (!cache.list) cache.list = [];
  return cache;
}
let cache = null;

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

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function pushChat(ch, from, text) {
  if (!ch.chat) ch.chat = [];
  ch.chat.push({ id: (ch.chat.length ? ch.chat[ch.chat.length - 1].id : 0) + 1, from, text, at: Date.now() });
  if (ch.chat.length > MAX_CHAT) ch.chat.splice(0, ch.chat.length - MAX_CHAT);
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
  let lobbyAt = null;
  let botReadyAt = null;
  if (bot) {
    difficulty = (bot.difficulty && ['easy', 'mid', 'hard'].includes(bot.difficulty)) ? bot.difficulty : 'mid';
    botScore = genBotScore(game, difficulty);
    if (botScore == null) return { error: 'Bu oyunda bot yok' };
    lobbyAt = Date.now();
    botReadyAt = lobbyAt + BOT_READY_MIN_MS + Math.floor(Math.random() * (BOT_READY_MAX_MS - BOT_READY_MIN_MS));
  }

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
    status: bot ? 'lobby' : 'waiting',
    ready: { creator: false, joiner: false },
    lobbyAt,
    botReadyAt,
    startedAt: null,
    chat: [],
    lastBotReplyTo: 0,
    createdAt: Date.now(),
    finishedAt: null,
    winner: null
  };
  if (bot) pushChat(ch, 'system', 'Rakip bulundu: Bot (' + DIFF_NAMES[difficulty] + ')');
  st.list.push(ch);
  if (st.list.length > MAX_LIST) st.list.splice(0, st.list.length - MAX_LIST);
  persist();
  return { ok: true, challenge: lobbyView(ch, username) };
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
  ch.status = 'lobby';
  ch.lobbyAt = Date.now();
  ch.ready = { creator: false, joiner: false };
  pushChat(ch, 'system', username + ' katıldı — hazır ol!');
  persist();
  return { ok: true, challenge: lobbyView(ch, username) };
}

// ---------- lobby tembel güncelleme (bot hazır +15 sn + sohbet) ----------
function lazyLobby(ch) {
  if (ch.status !== 'lobby') return false;
  const now = Date.now();
  let changed = false;

  if (!ch.ready) ch.ready = { creator: false, joiner: false };

  // Bot: insan gibi hazır verir + "Hazırım!" der
  if (ch.botScore != null && !ch.ready.joiner && now >= (ch.botReadyAt || 0)) {
    ch.ready.joiner = true;
    pushChat(ch, 'bot', 'Hazırım!');
    changed = true;
  }

  // Bot cevabı: insandan gelen SON mesaja (kendi mesajı olsa bile) cevap ver
  if (ch.botScore != null && ch.chat && ch.chat.length) {
    let lastHuman = null;
    for (let i = ch.chat.length - 1; i >= 0; i--) {
      const m = ch.chat[i];
      if (m.from !== 'bot' && m.from !== 'system') { lastHuman = m; break; }
    }
    if (lastHuman && lastHuman.id > (ch.lastBotReplyTo || 0) && now - lastHuman.at >= BOT_REPLY_DELAY_MS) {
      pushChat(ch, 'bot', botReply(lastHuman.text));
      ch.lastBotReplyTo = lastHuman.id;
      changed = true;
    }
  }

  //15 sn otomatik hazır (hazır verilmeyen taraf)
  if (now - (ch.lobbyAt || 0) >= LOBBY_TIMEOUT_MS) {
    if (!ch.ready.creator) { ch.ready.creator = true; pushChat(ch, 'system', 'Süre doldu — otomatik hazır'); changed = true; }
    if (!ch.ready.joiner && (ch.joiner || ch.botScore != null)) { ch.ready.joiner = true; if (ch.botScore == null) { pushChat(ch, 'system', 'Rakip için süre doldu — otomatik hazır'); } changed = true; }
  }

  // Herkes hazır → oyun başlar
  const needJoiner = !!(ch.joiner || ch.botScore != null);
  if (ch.ready.creator && (!needJoiner || ch.ready.joiner)) {
    ch.status = 'playing';
    ch.startedAt = now;
    pushChat(ch, 'system', 'Hadi bakalım, oyun başlıyor!');
    changed = true;
  }
  return changed;
}

function botReply(playerText) {
  const t = String(playerText || '');
  if (/başarılar/i.test(t)) return 'Sen de, hadi bakalım!';
  if (/hazırım/i.test(t)) return 'Bende hazırım, başlıyoruz!';
  if (/iyi şans/i.test(t)) return 'Sağ ol, sana da!';
  if (/hadi/i.test(t)) return 'Hadi bakalım!';
  if (/^gg/i.test(t)) return 'GG, keyifli oyun!';
  return pick(['Hadi bakalım!', 'Başlayalım!', 'Hazırım!']);
}

// ---------- hazır ----------
function setReady(code, username) {
  const st = ensureLoaded();
  username = String(username || '').trim();
  code = String(code || '').trim().toUpperCase();
  const ch = st.list.find((c) => c.code === code);
  if (!ch) return { error: 'Meydan okuma bulunamadı' };
  if (ch.status === 'done') return { error: 'Meydan okuma bitmiş' };
  const side = ch.creator.toLowerCase() === username.toLowerCase() ? 'creator'
    : (ch.joiner && ch.joiner.toLowerCase() === username.toLowerCase() ? 'joiner' : null);
  if (!side) return { error: 'Bu meydan okumada değilsin' };
  if (ch.status !== 'lobby') return { error: 'Hazır fazı bitti' };

  lazyLobby(ch);
  if (!ch.ready[side]) {
    ch.ready[side] = true;
    pushChat(ch, username, 'Hazırım!');
    lazyLobby(ch);
    persist();
  }
  return { ok: true, challenge: lobbyView(ch, username) };
}

// ---------- kalıp sohbet ----------
function sendChat(code, username, text) {
  const st = ensureLoaded();
  username = String(username || '').trim();
  code = String(code || '').trim().toUpperCase();
  text = String(text || '').trim();
  const normalized = CHAT_PRESETS.find((p) => p.toLowerCase() === text.toLowerCase());
  if (!normalized) return { error: 'Yalnızca hazır mesajlar kullanılabilir' };
  const ch = st.list.find((c) => c.code === code);
  if (!ch) return { error: 'Meydan okuma bulunamadı' };
  if (ch.status === 'done') return { error: 'Meydan okuma bitmiş' };
  const side = ch.creator.toLowerCase() === username.toLowerCase() || (ch.joiner && ch.joiner.toLowerCase() === username.toLowerCase());
  if (!side) return { error: 'Bu meydan okumada değilsin' };
  lazyLobby(ch);
  pushChat(ch, username, normalized);
  persist();
  return { ok: true, challenge: lobbyView(ch, username) };
}

// ---------- skor kancası ----------
function onScore(username, game, score) {
  const st = ensureLoaded();
  username = String(username || '').trim();
  if (!username) return null;

  const mine = st.list.filter((c) => {
    if (c.game !== game || c.status === 'done') return false;
    if (c.creator.toLowerCase() === username.toLowerCase()) return c.creatorScore == null;
    if (c.joiner && c.joiner.toLowerCase() === username.toLowerCase()) return c.joinerScore == null;
    return false;
  });
  if (!mine.length) return null;
  const ch = mine[mine.length - 1];

  const iAmCreator = ch.creator.toLowerCase() === username.toLowerCase();
  if (iAmCreator) ch.creatorScore = Number(score);
  else ch.joinerScore = Number(score);

  const joinerEff = ch.joinerScore != null ? ch.joinerScore : ch.botScore;
  if (ch.creatorScore == null || joinerEff == null) {
    persist();
    return { code: ch.code, done: false, game: ch.game };
  }

  ch.status = 'done';
  ch.finishedAt = Date.now();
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
function sideOf(ch, username) {
  const u = String(username || '').toLowerCase();
  if ((ch.creator || '').toLowerCase() === u) return 'creator';
  if (ch.joiner && ch.joiner.toLowerCase() === u) return 'joiner';
  return null;
}

function lobbyView(ch, username) {
  lazyLobby(ch);
  const side = sideOf(ch, username);
  const now = Date.now();
  const isBot = ch.botScore != null;
  const opponent = side === 'creator'
    ? (isBot ? ('Bot (' + (DIFF_NAMES[ch.difficulty] || 'Orta') + ')') : (ch.joiner || null))
    : ch.creator;
  const oppReady = isBot ? !!ch.ready.joiner : side === 'creator' ? !!ch.ready.joiner : !!ch.ready.creator;
  const done = ch.status === 'done';

  return {
    code: ch.code,
    game: ch.game,
    gameName: (GAMES[ch.game] || {}).name || ch.game,
    gamePage: (GAMES[ch.game] || {}).page || 'index.html',
    status: ch.status,
    side,
    creator: ch.creator,
    joiner: ch.joiner,
    opponent,
    isBot,
    difficulty: ch.difficulty,
    ready: { me: side ? !!ch.ready[side] : false, opponent: oppReady },
    countdownMs: ch.status === 'lobby' ? Math.max(0, LOBBY_TIMEOUT_MS - (now - (ch.lobbyAt || 0))) : 0,
    chat: (ch.chat || []).slice(-12),
    presets: CHAT_PRESETS,
    creatorScore: done ? ch.creatorScore : null,
    joinerScore: done ? (isBot ? ch.botScore : ch.joinerScore) : null,
    result: done && side ? resultFor(ch, username) : null,
    winner: done ? ch.winner : null,
    createdAt: ch.createdAt,
    finishedAt: ch.finishedAt
  };
}

function resultFor(ch, forUser) {
  if (ch.status !== 'done') return null;
  const side = sideOf(ch, forUser);
  if (!side) return null;
  if (ch.winner === 'draw') return 'draw';
  if (ch.winner === side) return 'win';
  return 'lose';
}

function getLobby(code, username) {
  const st = ensureLoaded();
  code = String(code || '').trim().toUpperCase();
  const ch = st.list.find((c) => c.code === code);
  if (!ch) return null;
  const view = lobbyView(ch, username);
  persist(); // lazy güncellemeleri yaz
  return view;
}

function getByCode(code) {
  return getLobby(code, null);
}

function listFor(username, limit) {
  const st = ensureLoaded();
  username = String(username || '').trim().toLowerCase();
  return st.list
    .filter((c) => (c.creator || '').toLowerCase() === username || (c.joiner || '').toLowerCase() === username)
    .slice(-Number(limit || 10))
    .reverse()
    .map((c) => {
      const view = lobbyView(c, username);
      return {
        code: view.code, game: view.game, gameName: view.gameName, gamePage: view.gamePage,
        status: view.status, opponent: view.opponent, isBot: view.isBot, difficulty: view.difficulty,
        result: view.result, creatorScore: view.creatorScore, joinerScore: view.joinerScore,
        createdAt: view.createdAt
      };
    });
}

async function init() {
  cache = await Persist.load(KEY, FILENAME, { nextId: 1, list: [] });
  if (!cache.list) cache.list = [];
  // eski kayıtlara lobby alanları
  cache.list.forEach((c) => {
    if (!c.ready) c.ready = { creator: false, joiner: false };
    if (!c.chat) c.chat = [];
  });
  return cache;
}

module.exports = {
  init, create, join, setReady, sendChat, onScore, getLobby, getByCode, listFor,
  GAMES, DIFF_NAMES, CHAT_PRESETS, genBotScore, BOT_BANDS
};
