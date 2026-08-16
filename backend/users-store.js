// ============================================================
// UsersStore — Kullanıcılar, puanlar, liderlik tablosu ve rozetler.
// Dosya tabanlı kalıcı depolama (data/users-data.json).
// ============================================================

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'users-data.json');

let cache = null;

function ensureLoaded() {
  if (cache) return cache;
  if (fs.existsSync(DATA_FILE)) {
    try {
      cache = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      return cache;
    } catch (e) {
      console.warn('[UsersStore] users-data.json okunamadı, sıfırdan başlanıyor:', e.message);
    }
  }
  cache = { nextId: 1, users: {}, scores: [] };
  return cache;
}

let saveScheduled = false;
function persist() {
  if (saveScheduled) return;
  saveScheduled = true;
  setImmediate(() => {
    saveScheduled = false;
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(DATA_FILE, JSON.stringify(cache), 'utf-8');
    } catch (e) {
      console.warn('[UsersStore] Diske yazma atlandı:', e.message);
    }
  });
}

function hashPin(pin) {
  return crypto.createHash('sha256').update(String(pin)).digest('hex');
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
  const user = { id, username, avatar: 'default', pinHash: null };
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
    user = { id, username, avatar: 'default', pinHash: hashPin(pin) };
    data.users[id] = user;
    persist();
    return { user: { id: user.id, username: user.username, avatar: user.avatar } };
  }

  if (!user.pinHash) {
    // Eski hesap, hiç PIN'i yok — şimdi bu PIN'i ona ata.
    user.pinHash = hashPin(pin);
    persist();
    return { user: { id: user.id, username: user.username, avatar: user.avatar } };
  }

  if (user.pinHash !== hashPin(pin)) {
    return { error: 'Kullanıcı adı ve PIN eşleşmiyor.' };
  }

  return { user: { id: user.id, username: user.username, avatar: user.avatar } };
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
    const username = getUsername(s.user_id) || ('Kullanıcı ' + s.user_id);
    if (!map[s.user_id]) {
      map[s.user_id] = { id: s.user_id, username, total_score: 0, badge_count: 0 };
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

module.exports = { findOrCreateUser, loginUser, addScore, getLeaderboard, getBadgesForUser, resetScores, getUserScores, getUserTotalScore, BADGE_DEFINITIONS };
