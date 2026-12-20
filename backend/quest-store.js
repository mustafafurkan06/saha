// ============================================================
// quest-store.js — Günlük Görev + XP motoru (Faz1).
//
// - Her gün (İstanbul saati) her oyuncu için AYNI görev seti üretilir
//   (tarih tohumlu rastgelelik → adil rekabet).
// - Görev havuzundan3 tane: ilki her zaman "giriş yap", ikisi tohumlu.
// - Oyun olayları (/api/score) ve giriş (/api/login) buraya akar.
// - Görev tamamlanınca XP otomatik verilir;7/30 günlük seride bonus.
// - Tekrarı engellemek: geniş havuz + hedefler gün içinde bounded.
// - Anti-spam: skor olayları arasında7 sn bekleme (XP tarlalığı yok).
// ============================================================

const Persist = require('./persist');

const KEY = 'quests';
const FILENAME = 'quests-data.json';

const DEFAULT = { daily: null, rerolled: {}, users: {} };
let cache = null;

const EVENT_COOLDOWN_MS = 7000;

// ---------- tarih (İstanbul) ----------
function dayStr(offsetDays) {
  const d = new Date(Date.now() + (offsetDays || 0) * 86400000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(d);
}
const today = () => dayStr(0);
const yesterday = () => dayStr(-1);

// ---------- XP / seviye ----------
function xpNeeded(level) {
  return Math.floor(100 * Math.pow(level, 1.35));
}
function levelFromXp(xp) {
  let level = 1;
  let rest = Math.max(0, Math.floor(xp));
  while (level < 999) {
    const need = xpNeeded(level);
    if (rest >= need) { rest -= need; level++; } else break;
  }
  return { level, into: rest, toNext: xpNeeded(level) };
}

// ---------- tohumlu rastgele (mulberry32) ----------
function hashStr(s) {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- görev tanımları ----------
// match(ev) → bu olay görevi ne kadar ilerletir (0 = ilerletmez).
// ev: {type:'login'} | {type:'score', game, score, pts}
const GAME_NAMES = {
  'golcu': 'Golcü', 'rota': 'Rota', 'kayip11': 'Kayıp11', 'izgara9': 'İzgara9',
  'anagram': 'Anagram', 'draft': 'Draft', 'ortak-futbolcu': 'Ortak Futbolcu',
  'kariyer': 'Kariyer', 'piyasa': 'Piyasa', '38-0': '38-0', 'tesis': 'Tesis', 'penalti': 'Penaltı', 'oynamadi': 'Oynamadı'
};

const POOL = [
  {
    id: 'login', always: true, title: 'Siteye giriş yap', xp: 20, target: 1,
    match: (ev) => (ev.type === 'login' ? 1 : 0)
  },
  { id: 'play3', title: '3 oyun oyna', xp: 40, target: 3, match: (ev) => (ev.type === 'score' ? 1 : 0) },
  { id: 'play5', title: '5 oyun oyna', xp: 60, target: 5, match: (ev) => (ev.type === 'score' ? 1 : 0) },
  {
    id: 'earn100', title: 'Bugün 100 puan kazan', xp: 50, target: 100,
    match: (ev) => (ev.type === 'score' ? Math.max(0, ev.score || 0) : 0)
  },
  {
    id: 'earn250', title: 'Bugün 250 puan kazan', xp: 60, target: 250,
    match: (ev) => (ev.type === 'score' ? Math.max(0, ev.score || 0) : 0)
  },
  {
    id: 'distinct3', title: '3 farklı oyun oyna', xp: 50, target: 3, distinct: true,
    match: (ev) => (ev.type === 'score' ? ev.game : null)
  },
  {
    id: 'pos3', title: '3 oyunda puan kazan', xp: 45, target: 3,
    match: (ev) => (ev.type === 'score' && ev.score > 0 ? 1 : 0)
  },
  {
    id: 't38pts', title: "38-0'da 4 puan topla", xp: 60, target: 4,
    match: (ev) => (ev.type === 'score' && ev.game === '38-0' ? (ev.pts || 0) : 0)
  },
  {
    id: 'rota60', title: "Rota'da 60 puan kazan", xp: 50, target: 60,
    match: (ev) => (ev.type === 'score' && ev.game === 'rota' ? Math.max(0, ev.score || 0) : 0)
  },
  // Faz5 — havuz genişletme (tekrarsızlık)
  {
    id: 'pos5', title: '5 oyunda puan kazan', xp: 60, target: 5,
    match: (ev) => (ev.type === 'score' && ev.score > 0 ? 1 : 0)
  },
  {
    id: 'earn400', title: 'Bugün 400 puan kazan', xp: 70, target: 400,
    match: (ev) => (ev.type === 'score' ? Math.max(0, ev.score || 0) : 0)
  },
  { id: 'play7', title: '7 oyun oyna', xp: 70, target: 7, match: (ev) => (ev.type === 'score' ? 1 : 0) },
  {
    id: 'rota4', title: "Rota'da 4 tur oyna", xp: 55, target: 4,
    match: (ev) => (ev.type === 'score' && ev.game === 'rota' ? 1 : 0)
  },
  {
    id: 't38play', title: "38-0'da 3 kez oyna", xp: 55, target: 3,
    match: (ev) => (ev.type === 'score' && ev.game === '38-0' ? 1 : 0)
  },
  {
    id: 'hard150', title: 'Tek oyunda 150+ puan', xp: 65, target: 150,
    match: (ev) => (ev.type === 'score' && ev.score >= 150 ? ev.score : 0)
  },
  // Gece paketi — görev çeşitliliği
  { id: 'earn600', title: 'Bugün 600 puan kazan', xp:80, target:600, match: (ev) => (ev.type === 'score' ? Math.max(0, ev.score ||0) :0) },
  { id: 'earn800', title: 'Bugün 800 puan kazan', xp:95, target:800, match: (ev) => (ev.type === 'score' ? Math.max(0, ev.score ||0) :0) },
  { id: 'play10', title: '10 oyun oyna', xp:90, target:10, match: (ev) => (ev.type === 'score' ?1:0) },
  { id: 'distinct4', title: '4 farklı oyun oyna', xp:75, target:4, distinct: true, match: (ev) => (ev.type === 'score' ? ev.game : null) },
  { id: 'hard250', title: 'Tek oyunda 250+ puan', xp:85, target:250, match: (ev) => (ev.type === 'score' && ev.score >=250 ? ev.score :0) },
  { id: 'hard500', title: 'Tek oyunda 500+ puan', xp:100, target:500, match: (ev) => (ev.type === 'score' && ev.score >=500 ? ev.score :0) },
  { id: 'twoBig', title: 'İki oyunda 100+ puan', xp:70, target:2, match: (ev) => (ev.type === 'score' && ev.score >=100 ?1:0) },
  { id: 'threeBig', title: 'Üç oyunda 100+ puan', xp:85, target:3, match: (ev) => (ev.type === 'score' && ev.score >=100 ?1:0) },
  { id: 'pen60', title: "Penaltı'da3 gol at", xp:60, target:60, match: (ev) => (ev.type === 'score' && ev.game === 'penalti' ? Math.max(0, ev.score ||0) :0) },
  { id: 'pen3', title: "Penaltı'da3 maç oyna", xp:45, target:3, match: (ev) => (ev.type === 'score' && ev.game === 'penalti' ?1:0) },
];
// Oyun başına3'lük görevler (havuzu genişletir → tekrarsızlık)
['golcu', 'kayip11', 'izgara9', 'anagram', 'draft', 'ortak-futbolcu', 'kariyer', 'piyasa', 'tesis', 'penalti'].forEach((g) => {
  POOL.push({
    id: 'play_' + g, title: (GAME_NAMES[g] || g) + ' oyununu 3 kez oyna', xp: 45, target: 3,
    match: (ev) => (ev.type === 'score' && ev.game === g ? 1 : 0)
  });
});

const BY_ID = {};
POOL.forEach((p) => { BY_ID[p.id] = p; });

// ---------- günlük set üretimi ----------
function genDaily(date) {
  const rest = POOL.filter((p) => !p.always);
  const rng = mulberry32(hashStr('saha-quests-' + date));
  const picks = [];
  const bag = rest.slice();
  while (picks.length < 2 && bag.length) {
    const i = Math.floor(rng() * bag.length);
    picks.push(bag.splice(i, 1)[0]);
  }
  return { date, quests: ['login'].concat(picks.map((p) => p.id)) };
}

// ---------- durum ----------
function ensureLoaded() {
  if (!cache) cache = JSON.parse(JSON.stringify(DEFAULT));
  return cache;
}
function persist() {
  Persist.save(KEY, FILENAME, cache);
}
function ensureDay() {
  const st = ensureLoaded();
  const t = today();
  if (!st.daily || st.daily.date !== t) {
    st.daily = genDaily(t);
    // eski günün ilerlemelerini temizle
    Object.keys(st.users).forEach((u) => {
      const us = st.users[u];
      if (us.prog) us.prog = {};
      if (us.done) us.done = {};
      if (us.games) us.games = {};
    });
    Object.keys(st.rerolled).forEach((u) => {
      if (st.rerolled[u].date !== t) delete st.rerolled[u];
    });
    persist();
  }
  return st;
}
function getUser(st, username) {
  const k = String(username || '').trim().toLowerCase();
  if (!k) return null;
  if (!st.users[k]) {
    st.users[k] = { xp: 0, streak: 0, lastAllDone: null, lastEv: 0, prog: {}, done: {}, games: {} };
  }
  const u = st.users[k];
  if (!u.prog) u.prog = {};
  if (!u.done) u.done = {};
  if (!u.games) u.games = {};
  return u;
}

// Seri kontrolü (tembelleştirilmiş): bir gün atlandıysa sıfırla.
function fixStreak(u) {
  const t = today();
  if (u.lastAllDone && u.lastAllDone < yesterday()) u.streak = 0;
  return u.streak;
}

// ---------- olay işleme ----------
function handleEvent(username, ev) {
  const st = ensureDay();
  const u = getUser(st, username);
  if (!u) return null;

  const t = today();
  const now = Date.now();

  if (ev.type === 'score') {
    if (u.lastEv && now - u.lastEv < EVENT_COOLDOWN_MS) {
      return { suppressed: true }; // spam koruması
    }
    u.lastEv = now;
    const g = String(ev.game || 'bilinmeyen');
    if (!u.games[t]) u.games[t] = {};
    u.games[t][g] = (u.games[t][g] || 0) + 1;
  }

  const prevLevel = levelFromXp(u.xp).level;
  const quests = activeQuestIds(username); // reroll uygulanmış kişisel set
  const completed = [];
  let xpGained = 0;

  quests.forEach((qid) => {
    if (u.done[t] && u.done[t][qid]) return;
    const def = BY_ID[qid];
    if (!def) return;

    let prog = (u.prog[t] && u.prog[t][qid]) || 0;
    let gain;
    if (def.distinct) {
      gain = 0; // ilerleme = farklı oyun sayısı (aşağıda yeniden hesaplanır)
    } else {
      gain = def.match(ev);
    }
    if (def.distinct) {
      prog = Object.keys(u.games[t] || {}).length;
    } else if (gain > 0) {
      prog += gain;
    } else {
      return;
    }

    if (prog >= def.target) {
      prog = def.target;
      if (!u.done[t]) u.done[t] = {};
      u.done[t][qid] = true;
      u.xp += def.xp;
      xpGained += def.xp;
      completed.push({ id: qid, title: def.title, xp: def.xp });
    }
    if (!u.prog[t]) u.prog[t] = {};
    u.prog[t][qid] = prog;
  });

  // Günün tamamı bitti mi? (seri + bonus)
  let streakBonus = 0;
  const allDone = quests.every((qid) => u.done[t] && u.done[t][qid]);
  if (allDone && u.lastAllDone !== t) {
    u.streak = (u.lastAllDone === yesterday()) ? (u.streak || 0) + 1 : 1;
    u.lastAllDone = t;
    if (u.streak > 0 && u.streak % 30 === 0) streakBonus = 300;
    else if (u.streak > 0 && u.streak % 7 === 0) streakBonus = 50;
    if (streakBonus) u.xp += streakBonus;
  }
  if (!allDone) fixStreak(u);

  const lvl = levelFromXp(u.xp);
  persist();

  return {
    xpGained: xpGained + streakBonus,
    completed,
    streakBonus,
    streak: u.streak,
    level: lvl.level,
    levelUp: lvl.level > prevLevel ? lvl.level : null
  };
}

// ---------- durum sorgusu ----------
function getForUser(username) {
  const st = ensureDay();
  const u = getUser(st, username);
  if (!u) return { error: 'Kullanıcı gerekli' };
  fixStreak(u);

  const t = today();
  const quests = activeQuestIds(username).map((qid) => {
    const def = BY_ID[qid] || { title: qid, xp: 0, target: 1 };
    const prog = (u.prog[t] && u.prog[t][qid]) || 0;
    const done = !!(u.done[t] && u.done[t][qid]);
    return {
      id: qid,
      title: def.title,
      xp: def.xp,
      target: def.target,
      progress: Math.min(prog, def.target),
      completed: done,
      link: gameLinkFor(qid)
    };
  });

  const lvl = levelFromXp(u.xp);
  const rerollEntry = st.rerolled[String(username).trim().toLowerCase()];

  return {
    date: t,
    quests,
    streak: u.streak,
    xp: u.xp,
    level: lvl.level,
    into: lvl.into,
    toNext: lvl.toNext,
    pct: Math.min(100, Math.round((lvl.into / lvl.toNext) * 100)),
    allDone: quests.every((q) => q.completed),
    rerollAvailable: !(rerollEntry && rerollEntry.date === t)
  };
}

function gameLinkFor(qid) {
  if (qid === 'login') return '';
  if (qid === 'play3' || qid === 'play5' || qid === 'earn100' || qid === 'earn250' || qid === 'distinct3' || qid === 'pos3') return 'index.html';
  if (qid === 't38pts') return '38-0.html';
  if (qid === 'rota60') return 'rota.html';
  if (qid.startsWith('play_')) {
    const g = qid.slice(5);
    const page = { golcu: 'golcu', kayip11: 'kayip11', izgara9: 'izgara9', anagram: 'anagram', draft: 'draft' }[g];
    return page ? page + '.html' : 'index.html';
  }
  return 'index.html';
}

// ---------- yenileme (reroll) ----------
function reroll(username, index) {
  const st = ensureDay();
  const key = String(username || '').trim().toLowerCase();
  const u = getUser(st, username);
  if (!u) return { error: 'Kullanıcı gerekli' };

  const t = today();
  const existing = st.rerolled[key];
  if (existing && existing.date === t) return { error: 'Bugünkü hakkını kullandın' };

  index = Number(index);
  const quests = (st.daily.quests || []).slice();
  if (!Number.isInteger(index) || index < 1 || index >= quests.length) {
    return { error: 'Geçersiz görev' };
  }
  if (u.done[t] && u.done[t][quests[index]]) return { error: 'Tamamlanan görev değiştirilemez' };

  const used = new Set(quests);
  const candidates = POOL.filter((p) => !p.always && !used.has(p.id));
  if (!candidates.length) return { error: 'Yedek görev yok' };
  const pick = candidates[Math.floor(Math.random() * candidates.length)];
  quests[index] = pick.id;

  st.rerolled[key] = { date: t, quests };
  persist();
  return { ok: true, quests };
}

// Kullanıcının etkin görev listesi (reroll uygulanmış)
function activeQuestIds(username) {
  const st = ensureDay();
  const key = String(username || '').trim().toLowerCase();
  const r = st.rerolled[key];
  if (r && r.date === today() && r.quests) return r.quests;
  return st.daily.quests;
}

// ---------- başlangıç ----------
async function init() {
  cache = await Persist.load(KEY, FILENAME, JSON.parse(JSON.stringify(DEFAULT)));
  ensureDay();
  return cache;
}

module.exports = {
  init, getForUser, handleEvent, reroll, activeQuestIds,
  handleLogin: (username) => handleEvent(username, { type: 'login' }),
  handleScore: (username, data) => handleEvent(username, {
    type: 'score',
    game: data.game,
    score: Number(data.score) || 0,
    pts: Number(data.pts) || 0
  }),
  _levelFromXp: levelFromXp,
  _xpNeeded: xpNeeded
};
