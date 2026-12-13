// ============================================================
// clan-store.js — Klan sistemi (Faz3): klan kurma (Seviye 5+),
// davet kodu ile katılım, üyelik yönetimi, klan içi sohbet ve
// klan sıralaması. Dosya tabanlı kalıcı depolama.
//
// Kurallar (kullanıcı kararı):
//   - Kurulum: Seviye 5 şartı (sunucu tarafında zorlanır)
//   - Sohbet: sadece klan içi, gerçek üyeler (bot yok)
//   - Katılım:6 haneli davet kodu ile
// ============================================================

const Persist = require('./persist');
const UsersStore = require('./users-store');
const BadWords = require('./bad-words');

const KEY = 'clans';
const FILENAME = 'clan-data.json';

const CREATE_MIN_LEVEL = 5;
const MAX_MEMBERS = 20;
const NAME_MIN = 3;
const NAME_MAX = 24;
const TAG_MIN = 2;
const TAG_MAX = 4;
const CHAT_MAX = 100;
const CHAT_TEXT_MAX = 200;
const CHAT_COOLDOWN_MS = 2500;
const CODE_LEN = 6;

// DİKKAT: js/saha-core.js içindeki LEVELS dizisiyle birebir aynı olmalı
// (sunucu tarafı seviye kapısı bu eşiği kullanır).
const LEVELS = [0, 150, 400, 800, 1400, 2200, 3200, 4500, 6000, 8000, 10500, 14000, 18000, 23000, 30000, 40000, 50000, 65000, 80000, 100000, 125000, 150000, 200000, 250000, 300000, 500000];

function levelOf(totalScore) {
  let level = 1;
  for (let i = 0; i < LEVELS.length; i++) {
    if (totalScore >= LEVELS[i]) level = i + 1;
  }
  return level;
}

function userKey(username) {
  return String(username || '').trim().toLowerCase();
}

let cache = null;

function ensureLoaded() {
  if (!cache) cache = { nextId: 1, membership: {}, chatLast: {}, clans: {} };
  if (!cache.membership) cache.membership = {};
  if (!cache.chatLast) cache.chatLast = {};
  if (!cache.clans) cache.clans = {};
  return cache;
}

function persist() {
  Persist.save(KEY, FILENAME, cache);
}

function findClan(id) {
  const st = ensureLoaded();
  return st.clans[id] || null;
}

function clanOf(username) {
  const st = ensureLoaded();
  const id = st.membership[userKey(username)];
  return id != null ? findClan(id) : null;
}

function generateCode(st) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 50; attempt++) {
    let code = '';
    for (let i = 0; i < CODE_LEN; i++) code += chars[Math.floor(Math.random() * chars.length)];
    const clash = Object.values(st.clans).some((c) => c.code === code);
    if (!clash) return code;
  }
  return 'K' + Date.now().toString(36).toUpperCase().slice(-CODE_LEN);
}

// ---------------- Üye / klan görünümleri ----------------

function memberView(clan) {
  return clan.members
    .map((m) => {
      const u = UsersStore.findUserByUsername(m.username);
      const total = u ? UsersStore.getUserTotalScore(u.id) : 0;
      return {
        username: m.username,
        level: levelOf(total),
        totalScore: total,
        leader: m.username === clan.leader,
        joinedAt: m.joinedAt
      };
    })
    .sort((a, b) => (b.leader ? 1 : 0) - (a.leader ? 1 : 0) || b.totalScore - a.totalScore);
}

function view(clan, forUser) {
  const members = memberView(clan);
  const totalScore = members.reduce((sum, m) => sum + m.totalScore, 0);
  const key = userKey(forUser);
  const isMember = clan.members.some((m) => userKey(m.username) === key);
  return {
    id: clan.id,
    name: clan.name,
    tag: clan.tag,
    code: clan.code,
    createdAt: clan.createdAt,
    memberCount: clan.members.length,
    maxMembers: MAX_MEMBERS,
    totalScore,
    members,
    chat: (clan.chat || []).slice(-50),
    isMember,
    myRole: !isMember ? null : (userKey(clan.leader) === key ? 'leader' : 'member')
  };
}

// ---------------- Kurma / katılım / ayrılma ----------------

function create(username, name, tag) {
  const st = ensureLoaded();
  const user = UsersStore.findUserByUsername(String(username || '').trim());
  if (!user) return { error: 'Giriş yapmalısın' };
  if (clanOf(user.username)) return { error: 'Zaten bir klana üyesin' };

  name = String(name || '').trim().replace(/\s+/g, ' ');
  if (name.length < NAME_MIN || name.length > NAME_MAX) {
    return { error: 'Klan adı ' + NAME_MIN + '-' + NAME_MAX + ' karakter olmalı' };
  }

  tag = String(tag || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (tag.length < TAG_MIN || tag.length > TAG_MAX) {
    return { error: 'Klan tagı ' + TAG_MIN + '-' + TAG_MAX + ' harf/rakam olmalı' };
  }

  const total = UsersStore.getUserTotalScore(user.id);
  const level = levelOf(total);
  if (level < CREATE_MIN_LEVEL) {
    return {
      error: 'Klan kurmak için Seviye ' + CREATE_MIN_LEVEL + ' gerekir (Şu anki seviyen: ' + level + ')'
    };
  }

  const now = Date.now();
  const clan = {
    id: st.nextId++,
    name,
    tag,
    code: generateCode(st),
    createdAt: now,
    leader: user.username,
    members: [{ username: user.username, joinedAt: now }],
    chat: []
  };
  st.clans[clan.id] = clan;
  st.membership[userKey(user.username)] = clan.id;
  persist();
  return { ok: true, clan: view(clan, user.username) };
}

function join(username, code) {
  const st = ensureLoaded();
  const user = UsersStore.findUserByUsername(String(username || '').trim());
  if (!user) return { error: 'Giriş yapmalısın' };
  if (clanOf(user.username)) return { error: 'Zaten bir klana üyesin' };

  code = String(code || '').trim().toUpperCase();
  const clan = Object.values(st.clans).find((c) => c.code === code);
  if (!clan) return { error: 'Klan kodu bulunamadı' };
  if (clan.members.length >= MAX_MEMBERS) return { error: 'Klan dolu (en fazla ' + MAX_MEMBERS + ' üye)' };

  clan.members.push({ username: user.username, joinedAt: Date.now() });
  st.membership[userKey(user.username)] = clan.id;
  persist();
  return { ok: true, clan: view(clan, user.username) };
}

function leave(username) {
  const st = ensureLoaded();
  const user = UsersStore.findUserByUsername(String(username || '').trim());
  if (!user) return { error: 'Giriş yapmalısın' };
  const clan = clanOf(user.username);
  if (!clan) return { error: 'Bir klan üyesi değilsin' };

  const key = userKey(user.username);
  clan.members = clan.members.filter((m) => userKey(m.username) !== key);
  delete st.membership[key];

  if (clan.members.length === 0) {
    // Son üye de ayrıldı: klan dağılır
    delete st.clans[clan.id];
    persist();
    return { ok: true, disbanded: true };
  }

  if (userKey(clan.leader) === key) {
    // Kaptan ayrıldı: en eski üye kaptan olur
    clan.leader = clan.members.slice().sort((a, b) => a.joinedAt - b.joinedAt)[0].username;
  }
  persist();
  return { ok: true, left: true };
}

function kick(username, target) {
  const st = ensureLoaded();
  const user = UsersStore.findUserByUsername(String(username || '').trim());
  if (!user) return { error: 'Giriş yapmalısın' };
  const clan = clanOf(user.username);
  if (!clan) return { error: 'Bir klan üyesi değilsin' };
  if (userKey(clan.leader) !== userKey(user.username)) return { error: 'Sadece kaptan üye çıkarabilir' };

  const tKey = userKey(target);
  if (tKey === userKey(user.username)) return { error: 'Kendini atamazsın, ayrılmayı kullan' };
  if (!clan.members.some((m) => userKey(m.username) === tKey)) return { error: 'Üye bulunamadı' };

  clan.members = clan.members.filter((m) => userKey(m.username) !== tKey);
  delete st.membership[tKey];
  persist();
  return { ok: true, kicked: String(target) };
}

// ---------------- Klan içi sohbet ----------------

function sendChat(username, text) {
  const st = ensureLoaded();
  const user = UsersStore.findUserByUsername(String(username || '').trim());
  if (!user) return { error: 'Giriş yapmalısın' };
  const clan = clanOf(user.username);
  if (!clan) return { error: 'Sohbet için bir klan üyesi olmalısın' };

  text = String(text || '').trim();
  if (!text) return { error: 'Mesaj boş olamaz' };
  if (text.length > CHAT_TEXT_MAX) return { error: 'En fazla ' + CHAT_TEXT_MAX + ' karakter' };
  if (BadWords.contains(text)) return { error: 'Uygunsuz ifade içeriyor, lütfen ifadeni değiştir' };

  const key = userKey(user.username);
  const now = Date.now();
  const lastAt = st.chatLast[key] || 0;
  if (now - lastAt < CHAT_COOLDOWN_MS) {
    const wait = Math.ceil((CHAT_COOLDOWN_MS - (now - lastAt)) / 1000);
    return { error: 'Çok hızlı yazıyorsun, ' + wait + ' sn bekle' };
  }

  if (!clan.chat) clan.chat = [];
  const lastId = clan.chat.length ? clan.chat[clan.chat.length - 1].id : 0;
  const message = { id: lastId + 1, from: user.username, text, at: now };
  clan.chat.push(message);
  if (clan.chat.length > CHAT_MAX) clan.chat.splice(0, clan.chat.length - CHAT_MAX);
  st.chatLast[key] = now;
  persist();
  return { ok: true, message };
}

function getChat(username, sinceId) {
  const clan = clanOf(username);
  if (!clan) return { error: 'Bir klan üyesi değilsin' };
  const since = Number(sinceId) || 0;
  const messages = (clan.chat || []).filter((m) => m.id > since);
  return { ok: true, messages };
}

// ---------------- Sıralama & ana görünüm ----------------

function levelFor(username) {
  const user = UsersStore.findUserByUsername(String(username || '').trim());
  if (!user) return null;
  return levelOf(UsersStore.getUserTotalScore(user.id));
}

function mine(username) {
  const user = UsersStore.findUserByUsername(String(username || '').trim());
  if (!user) return null;
  const clan = clanOf(user.username);
  if (!clan) return null;
  return view(clan, user.username);
}

function list(forUser) {
  const st = ensureLoaded();
  const key = userKey(forUser);
  const rows = Object.values(st.clans).map((c) => {
    const members = memberView(c);
    return {
      id: c.id,
      name: c.name,
      tag: c.tag,
      memberCount: c.members.length,
      totalScore: members.reduce((sum, m) => sum + m.totalScore, 0),
      top: members.slice(0, 3).map((m) => ({ username: m.username, totalScore: m.totalScore })),
      mine: c.members.some((m) => userKey(m.username) === key)
    };
  });
  rows.sort((a, b) => b.totalScore - a.totalScore || b.memberCount - a.memberCount || a.name.localeCompare(b.name, 'tr'));
  return rows.slice(0, 30).map((r, i) => Object.assign({ rank: i + 1 }, r));
}

async function init() {
  cache = await Persist.load(KEY, FILENAME, { nextId: 1, membership: {}, chatLast: {}, clans: {} });
  ensureLoaded();
  return cache;
}

module.exports = { init, create, join, leave, kick, sendChat, getChat, mine, list, levelFor, CREATE_MIN_LEVEL, MAX_MEMBERS };
