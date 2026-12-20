// ============================================================
// UsersStore — Kullanıcılar, puanlar, liderlik tablosu ve rozetler.
// Dosya tabanlı kalıcı depolama (data/users-data.json).
// ============================================================

const crypto = require('crypto');
const Persist = require('./persist');

const KEY = 'users';
const FILENAME = 'users-data.json';

let cache = null;

async function init() {
  cache = await Persist.load(KEY, FILENAME, { nextId: 1, users: {}, scores: [] });
  return cache;
}

function ensureLoaded() {
  if (!cache) cache = { nextId: 1, users: {}, scores: [] }; // init() henüz çalışmadıysa geçici boş durum
  return cache;
}

function persist() {
  Persist.save(KEY, FILENAME, cache);
}

const PIN_SCRYPT_PREFIX = 'scrypt$';
const PIN_SCRYPT_KEY_LENGTH = 64;
const PIN_SCRYPT_OPTIONS = { N: 1 << 14, r: 8, p: 1 };

function hashPin(pin) {
  const salt = crypto.randomBytes(16);
  const derived = crypto.scryptSync(String(pin), salt, PIN_SCRYPT_KEY_LENGTH, PIN_SCRYPT_OPTIONS);
  return PIN_SCRYPT_PREFIX + salt.toString('hex') + '$' + derived.toString('hex');
}

function safeHexEqual(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string' || !/^[a-f0-9]+$/i.test(left) || !/^[a-f0-9]+$/i.test(right)) return false;
  const a = Buffer.from(left, 'hex');
  const b = Buffer.from(right, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function verifyPin(stored, pin) {
  if (typeof stored !== 'string') return { valid: false, needsUpgrade: false };

  if (stored.startsWith(PIN_SCRYPT_PREFIX)) {
    const parts = stored.slice(PIN_SCRYPT_PREFIX.length).split('$');
    if (parts.length !== 2 || !/^[a-f0-9]{32}$/i.test(parts[0]) || !/^[a-f0-9]{128}$/i.test(parts[1])) {
      return { valid: false, needsUpgrade: false };
    }
    const salt = Buffer.from(parts[0], 'hex');
    const expected = Buffer.from(parts[1], 'hex');
    const actual = crypto.scryptSync(String(pin), salt, PIN_SCRYPT_KEY_LENGTH, PIN_SCRYPT_OPTIONS);
    return { valid: crypto.timingSafeEqual(actual, expected), needsUpgrade: false };
  }

  // Eski SHA-256 kayıtlarını ilk başarılı girişte scrypt'e taşı.
  if (!/^[a-f0-9]{64}$/i.test(stored)) return { valid: false, needsUpgrade: false };
  const legacyHash = crypto.createHash('sha256').update(String(pin)).digest('hex');
  return { valid: safeHexEqual(stored, legacyHash), needsUpgrade: true };
}

function findUserByUsername(username) {
  const data = ensureLoaded();
  const lower = String(username).toLowerCase();
  for (const id of Object.keys(data.users)) {
    if (data.users[id].username.toLowerCase() === lower) return data.users[id];
  }
  return null;
}

// Bu fonksiyon SADECE dahili kullanım içindir (örn. puan gönderirken
// kullanıcı adını hesaba bağlamak için) — PIN doğrulaması YAPMAZ.
// Gerçek giriş/kimlik doğrulama için loginUser() kullanılmalı.
function findOrCreateUser(username) {
  const data = ensureLoaded();
  username = String(username || '').trim();
  if (!username) return null;

  const existing = findUserByUsername(username);
  if (existing) return existing;

  const id = data.nextId++;
  const user = { id, username, avatar: 'default', pinHash: null, isPremium: false };
  data.users[id] = user;
  persist();
  return user;
}

// Gerçek giriş: kullanıcı adı + PIN doğrulaması yapar.
// - Kullanıcı adı yoksa: yeni hesap oluşturur, PIN'i kaydeder (PIN zorunlu).
// - Kullanıcı adı varsa ve daha önce hiç PIN belirlenmemişse (eski hesap):
//   girilen PIN o hesaba atanır (bir daha bu şekilde ele geçirilemez).
// - Kullanıcı adı varsa ve PIN belirlenmişse: PIN eşleşmezse reddedilir.
function loginUser(username, pin) {
  username = String(username || '').trim();
  pin = String(pin || '').trim();
  if (!username) return { error: 'Kullanıcı adı gerekli.' };
  if (!pin || pin.length < 4) return { error: 'PIN en az 4 haneli olmalı.' };

  const data = ensureLoaded();
  let user = findUserByUsername(username);

  if (!user) {
    const id = data.nextId++;
    user = { id, username, avatar: 'default', pinHash: hashPin(pin), isPremium: false };
    data.users[id] = user;
    persist();
    return { user: { id: user.id, username: user.username, avatar: user.avatar, isPremium: user.isPremium } };
  }

  if (!user.pinHash) {
    // Eski hesap, hiç PIN'i yok — şimdi bu PIN'i ona ata.
    user.pinHash = hashPin(pin);
    persist();
    return { user: { id: user.id, username: user.username, avatar: user.avatar, isPremium: user.isPremium } };
  }

  const pinCheck = verifyPin(user.pinHash, pin);
  if (!pinCheck.valid) {
    return { error: 'Kullanıcı adı ve PIN eşleşmiyor.' };
  }

  if (pinCheck.needsUpgrade) {
    user.pinHash = hashPin(pin);
    persist();
  }

  return { user: { id: user.id, username: user.username, avatar: user.avatar, isPremium: user.isPremium } };
}

function addScore(record) {
  const data = ensureLoaded();

  // Kullanıcı adı geldiyse, puanı HER ZAMAN o kullanıcı adına ait "resmi"
  // (sunucu tarafında kayıtlı) hesaba bağla. Bu sayede istemci tarafında
  // (örn. bağlantı sorunu yüzünden) üretilmiş geçici/tutarsız bir id
  // gelse bile, liderlik tablosunda doğru kullanıcı adı görünür ve
  // aynı kullanıcının farklı cihazlardan gönderdiği puanlar birleşir.
  let userId = record.user_id;
  if (record.username) {
    const canonical = findOrCreateUser(record.username);
    if (canonical) userId = canonical.id;
  }

  const entry = {
    id: Date.now(),
    user_id: userId,
    game: record.game_type,
    score: Number(record.score) || 0,
    date: new Date().toISOString().split('T')[0],
    meta: record.details || null,
  };
  data.scores.push(entry);
  persist();
  // user_id canonical değerini entry içinde döndür; istemci bunu
  // localStorage'daki geçici ID'yi güncellemek için kullanır.
  return entry;
}


function getUsername(userId) {
  const data = ensureLoaded();
  const u = data.users[userId];
  return u ? u.username : null;
}

// ---------------- Rozetler ----------------

const BADGE_DEFINITIONS = {
  score_100: { name: '100 Puan', icon: '⚽', threshold: 100 },
  score_500: { name: '500 Puan', icon: '🥈', threshold: 500 },
  score_1000: { name: '1000 Puan', icon: '🥇', threshold: 1000 },
  golcu_first: { name: 'Golcü', icon: '🎯', game: 'golcu' },
  draft_first: { name: 'Draft', icon: '⚔️', game: 'draft' },
  piyasa_first: { name: 'Piyasa', icon: '💹', game: 'piyasa' },
  rota_first: { name: 'Rota', icon: '🗺️', game: 'rota' },
  kariyer_first: { name: 'Kariyer', icon: '📈', game: 'kariyer' },
  kayip11_first: { name: 'Kayıp 11', icon: '📜', game: 'kayip11' },
  izgara9_first: { name: 'Izgara 9', icon: '🧩', game: 'izgara9' },
  anagram_first: { name: 'Anagram', icon: '🔤', game: 'anagram' },
  t38_first: { name: '38-0', icon: '🛡️', game: '38-0' },
  ortak_first: { name: 'Ortak FC', icon: '🤝', game: 'ortak-futbolcu' },
  penalti_first: { name: 'Penaltı', icon: '🥅', game: 'penalti' },
  oynamadi_first: { name: 'Oynamadı', icon: '🧭', game: 'oynamadi' },
  lvl_5: { name: 'Seviye 5', icon: '🥉', threshold: 1400 },
  lvl_10: { name: 'Seviye 10', icon: '🏅', threshold: 8000 },
  lvl_15: { name: 'Seviye 15', icon: '🏆', threshold: 40000 },
  lvl_20: { name: 'Seviye 20', icon: '👑', threshold: 125000 },
  lvl_25: { name: 'Seviye 25', icon: '💎', threshold: 300000 },
  tesis_first: { name: 'Tesis', icon: '🏗️', game: 'tesis' },
  tesis_usta: { name: 'Tesis Ustası', icon: '🧱', tesisPower: 500 },
};

function getBadgesForUser(userId) {
  const data = ensureLoaded();
  const userScores = data.scores.filter((s) => String(s.user_id) === String(userId));
  const total = userScores.reduce((sum, s) => sum + (s.score || 0), 0);
  const playedGames = new Set(userScores.map((s) => s.game));

  const earned = [];
  for (const [key, def] of Object.entries(BADGE_DEFINITIONS)) {
    if (def.threshold != null && total >= def.threshold) earned.push(key);
    if (def.game && playedGames.has(def.game)) earned.push(key);
    if (def.tesisPower != null) {
      let best = 0;
      for (const sc of userScores) if (sc.game === 'tesis' && (sc.score || 0) > best) best = sc.score || 0;
      if (best >= def.tesisPower) earned.push(key);
    }
  }

  var firstKeys = Object.keys(BADGE_DEFINITIONS).filter((k) => k.indexOf('_first') !== -1);
  if (firstKeys.length > 0 && firstKeys.every((k) => earned.indexOf(k) !== -1)) {
    earned.push('oyun_asci');
  }

  return earned;
}

// ---------------- Liderlik Tablosu ----------------

function getLeaderboard(period) {
  const data = ensureLoaded();
  let scores = data.scores;
  if (period === 'daily') {
    const today = new Date().toISOString().split('T')[0];
    scores = scores.filter((s) => s.date === today);
  }

  const map = {};
  for (const s of scores) {
    const userObj = data.users[s.user_id];
    const username = userObj ? userObj.username : ('Kullanıcı ' + s.user_id);
    const isPremium = userObj ? !!userObj.isPremium : false;
    
    if (!map[s.user_id]) {
      map[s.user_id] = { id: s.user_id, username, total_score: 0, badge_count: 0, isPremium, isBot: !!(userObj && userObj.isBot) };
    }
    map[s.user_id].total_score += s.score || 0;
  }

  const list = Object.values(map);
  for (const entry of list) {
    entry.badge_count = getBadgesForUser(entry.id).length;
  }
  list.sort((a, b) => b.total_score - a.total_score);
  return list;
}

function getGameLeaderboard(game, limit) {
  const data = ensureLoaded();
  const g = String(game || '');
  const map = {};
  for (const s of data.scores) {
    if (s.game !== g) continue;
    const userObj = data.users[s.user_id];
    const username = userObj ? userObj.username : ('Kullanıcı ' + s.user_id);
    if (!map[s.user_id]) {
      map[s.user_id] = { id: s.user_id, username, total_score: 0, best: 0, isBot: !!(userObj && userObj.isBot) };
    }
    map[s.user_id].total_score += s.score || 0;
    if ((s.score || 0) > map[s.user_id].best) map[s.user_id].best = s.score || 0;
  }
  const list = Object.values(map);
  list.sort((a, b) => b.total_score - a.total_score);
  return list.slice(0, limit || 20);
}

// Profil kişiselleştirme (avatar takımı + profil görünümü)
function getProfile(username) {
  const user = findUserByUsername(username);
  if (!user) return { error: 'Kullanıcı bulunamadı' };
  return {
    username: user.username,
    avatarTeam: user.avatarTeam || null,
    profileView: user.profileView || 'default'
  };
}

function setProfile(username, fields) {
  const user = findUserByUsername(username);
  if (!user) return { error: 'Kullanıcı bulunamadı' };
  if ('avatarTeam' in fields) user.avatarTeam = fields.avatarTeam;
  if ('profileView' in fields) user.profileView = fields.profileView;
  persist();
  return { ok: true };
}

// Sezon ligi tablosu: [startStr, endStr] (YYYY-MM-DD) aralığındaki toplamlar
function getSeasonTable(startStr, endStr) {
  const data = ensureLoaded();
  const map = {};
  for (const s of data.scores) {
    if (!s.date || s.date < startStr || s.date > endStr) continue;
    const userObj = data.users[s.user_id];
    const username = userObj ? userObj.username : ('Kullanıcı ' + s.user_id);
    if (!map[s.user_id]) map[s.user_id] = { id: s.user_id, username, total_score: 0, games: 0 };
    map[s.user_id].total_score += s.score || 0;
    map[s.user_id].games += 1;
  }
  return Object.values(map).sort((a, b) => b.total_score - a.total_score);
}

function resetScores() {
  const data = ensureLoaded();
  data.scores = [];
  persist();
  return true;
}

function getUserScores(userId) {
  const data = ensureLoaded();
  return data.scores.filter((s) => String(s.user_id) === String(userId));
}

function getUserTotalScore(userId) {
  return getUserScores(userId).reduce((sum, s) => sum + (s.score || 0), 0);
}

// Bot hesabi isaretle (bot-engine kullanir)
function markBot(username) {
  const user = findOrCreateUser(String(username || '').trim());
  if (!user) return null;
  if (!user.isBot) {
    user.isBot = true;
    persist();
  }
  return user;
}

function setPremium(userId, isPremium) {
  const data = ensureLoaded();
  if (data.users[userId]) {
    data.users[userId].isPremium = !!isPremium;
    persist();
    return true;
  }
  return false;
}

module.exports = { init, findOrCreateUser, findUserByUsername, loginUser, addScore, getLeaderboard, getGameLeaderboard, getSeasonTable, getProfile, setProfile, getBadgesForUser, resetScores, getUserScores, getUserTotalScore, setPremium, markBot, BADGE_DEFINITIONS };
