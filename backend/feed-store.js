// ============================================================
// feed-store.js — Sosyal Akış: oyuncu paylaşımları, beğeniler,
// yorumlar (Faz4). Twitter tarzı akış.
//
// Paylaşım tipleri:
//   text      — serbest metin (≤280)
//   score     — oyun skoru kartı {game, score}
//   level     — seviye atlama {level, xp}
//   quest     — görev/seri {streak, text}
//   challenge — meydan okuma sonucu {result, myScore, oppScore, game, opponent}
// ============================================================

const Persist = require('./persist');
const BadWords = require('./bad-words');

const KEY = 'feed';
const FILENAME = 'feed-data.json';

const MAX_POSTS = 300;
const POST_TEXT_MAX = 280;
const COMMENT_TEXT_MAX = 200;
const POST_COOLDOWN_MS = 10000;
const COMMENT_COOLDOWN_MS = 3000;
const TYPES = ['text', 'score', 'level', 'quest', 'challenge'];

let cache = null;

function ensureLoaded() {
  if (!cache) cache = { nextId: 1, posts: [] };
  if (!cache.posts) cache.posts = [];
  return cache;
}
function persist() {
  Persist.save(KEY, FILENAME, cache);
}

function view(p, forUser) {
  const u = String(forUser || '').toLowerCase();
  return {
    id: p.id,
    username: p.username,
    bot: !!p.bot,
    type: p.type,
    text: p.text || '',
    data: p.data || null,
    createdAt: p.createdAt,
    likeCount: (p.likes || []).length,
    likedByMe: (p.likes || []).indexOf(u) !== -1,
    commentCount: (p.comments || []).length,
    comments: (p.comments || []).slice(-20),
    mine: (p.username || '').toLowerCase() === u
  };
}

function validateData(type, data) {
  data = data || {};
  if (type === 'score') {
    const game = String(data.game || '').slice(0, 30);
    const score = Number(data.score);
    if (!game || isNaN(score)) return { error: 'Geçersiz skor verisi' };
    return { game, score: Math.round(score) };
  }
  if (type === 'level') {
    const level = Number(data.level), xp = Number(data.xp);
    if (isNaN(level) || isNaN(xp)) return { error: 'Geçersiz seviye verisi' };
    return { level, xp };
  }
  if (type === 'quest') {
    const streak = Number(data.streak) || 0;
    return { streak, text: String(data.text || '').slice(0, 140) };
  }
  if (type === 'challenge') {
    const result = ['win', 'lose', 'draw'].includes(data.result) ? data.result : null;
    if (!result) return { error: 'Geçersiz sonuc' };
    return {
      result,
      myScore: Number(data.myScore) || 0,
      oppScore: Number(data.oppScore) || 0,
      game: String(data.game || '').slice(0, 30),
      opponent: String(data.opponent || '').slice(0, 40)
    };
  }
  return {};
}

function create(username, type, text, data, meta) {
  const st = ensureLoaded();
  username = String(username || '').trim();
  if (!username) return { error: 'Kullanıcı gerekli' };
  if (!TYPES.includes(type)) return { error: 'Geçersiz paylaşım türü' };

  text = String(text || '').trim();
  if (type === 'text' && !text) return { error: 'Metin gerekli' };
  if (text.length > POST_TEXT_MAX) return { error: 'En fazla ' + POST_TEXT_MAX + ' karakter' };
  if (BadWords.contains(text)) return { error: 'Uygunsuz ifade içeriyor, lütfen ifadeni değiştir' };

  const now = Date.now();
  const last = st.posts.filter((p) => p.username.toLowerCase() === username.toLowerCase()).pop();
  if (last && now - last.createdAt < POST_COOLDOWN_MS) {
    const wait = Math.ceil((POST_COOLDOWN_MS - (now - last.createdAt)) / 1000);
    return { error: 'Çok hızlı paylaşıyorsun, ' + wait + ' sn bekle' };
  }

  const d = validateData(type, data);
  if (d.error) return d;

  const post = {
    id: st.nextId++,
    username,
    type,
    text,
    data: type === 'text' ? null : d,
    createdAt: now,
    likes: [],
    comments: [],
    bot: !!(meta && meta.bot)
  };
  st.posts.push(post);
  if (st.posts.length > MAX_POSTS) st.posts.splice(0, st.posts.length - MAX_POSTS);
  persist();
  return { ok: true, post: view(post, username) };
}

function findPost(id) {
  const st = ensureLoaded();
  return st.posts.find((p) => p.id === Number(id)) || null;
}

function like(username, id) {
  const p = findPost(id);
  if (!p) return { error: 'Paylaşım bulunamadı' };
  const u = String(username || '').trim().toLowerCase();
  if (!u) return { error: 'Kullanıcı gerekli' };
  if (!p.likes) p.likes = [];
  const i = p.likes.indexOf(u);
  let liked;
  if (i === -1) { p.likes.push(u); liked = true; }
  else { p.likes.splice(i, 1); liked = false; }
  persist();
  return { ok: true, liked, likeCount: p.likes.length };
}

function comment(username, id, text) {
  const p = findPost(id);
  if (!p) return { error: 'Paylaşım bulunamadı' };
  const u = String(username || '').trim();
  if (!u) return { error: 'Kullanıcı gerekli' };
  text = String(text || '').trim();
  if (!text) return { error: 'Yorum boş olamaz' };
  if (text.length > COMMENT_TEXT_MAX) return { error: 'En fazla ' + COMMENT_TEXT_MAX + ' karakter' };
  if (BadWords.contains(text)) return { error: 'Uygunsuz ifade içeriyor, lütfen ifadeni değiştir' };

  const now = Date.now();
  const lastMy = (p.comments || []).filter((c) => c.username.toLowerCase() === u.toLowerCase()).pop();
  if (lastMy && now - lastMy.at < COMMENT_COOLDOWN_MS) return { error: 'Çok hızlı yorum yapıyorsun' };

  if (!p.comments) p.comments = [];
  p.comments.push({ id: p.comments.length + 1, username: u, text, at: now });
  persist();
  return { ok: true, commentCount: p.comments.length, comment: p.comments[p.comments.length - 1] };
}

function remove(username, id) {
  const p = findPost(id);
  if (!p) return { error: 'Paylaşım bulunamadı' };
  const u = String(username || '').trim().toLowerCase();
  if (p.username.toLowerCase() !== u) return { error: 'Sadece kendi paylaşımını silebilirsin' };
  const st = ensureLoaded();
  st.posts = st.posts.filter((x) => x.id !== p.id);
  persist();
  return { ok: true };
}

function list(username, limit) {
  const st = ensureLoaded();
  const n = Math.min(Number(limit) || 30, 60);
  return st.posts
    .slice(-n)
    .reverse()
    .map((p) => view(p, username));
}

async function init() {
  cache = await Persist.load(KEY, FILENAME, { nextId: 1, posts: [] });
  if (!cache.posts) cache.posts = [];
  return cache;
}

module.exports = { init, create, like, comment, remove, list };
