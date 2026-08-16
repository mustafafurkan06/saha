// ============================================================
// SocialStore — Arkadaş davet sistemi ve takım (arkadaş grubu)
// sistemi. Dosya tabanlı kalıcı depolama.
// ============================================================

const fs = require('fs');
const path = require('path');
const UsersStore = require('./users-store');

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'social-data.json');

const INVITE_BONUS = 50;

let cache = null;

function ensureLoaded() {
  if (cache) return cache;
  if (fs.existsSync(DATA_FILE)) {
    try {
      cache = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      return cache;
    } catch (e) {
      console.warn('[SocialStore] okunamadı, sıfırdan başlanıyor:', e.message);
    }
  }
  cache = { invites: {}, inviteUsed: {}, teams: {} };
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
      console.warn('[SocialStore] Diske yazma atlandı:', e.message);
    }
  });
}

// ---------------- Davet Sistemi ----------------

function generateInviteCode(userId, username) {
  if (!userId || !username) return { ok: false, msg: 'Giriş yapmalısın' };
  const data = ensureLoaded();
  const code = 'SAHA' + Math.random().toString(36).slice(2, 8).toUpperCase();
  data.invites[code] = { hostId: userId, hostName: username, createdAt: Date.now() };
  persist();
  return { ok: true, code };
}

function acceptInvite(code, userId, username) {
  if (!userId || !username) return { ok: false, msg: 'Giriş yapmalısın' };
  code = String(code || '').trim().toUpperCase();
  const data = ensureLoaded();

  const invite = data.invites[code];
  if (!invite) return { ok: false, msg: 'Geçersiz davet kodu' };
  if (String(invite.hostId) === String(userId)) return { ok: false, msg: 'Kendi kodunu kullanamazsın' };
  if (data.inviteUsed[code]) return { ok: false, msg: 'Bu kod zaten kullanıldı' };

  data.inviteUsed[code] = { invitedId: userId, invitedName: username, at: Date.now() };
  persist();

  // Hem daveti kabul edene hem daveti gönderene bonus puan (normal puan
  // sistemine 'invite' oyun tipiyle eklenir; liderlik tablosuna otomatik yansır).
  UsersStore.addScore({ user_id: userId, username, game_type: 'invite', score: INVITE_BONUS });
  UsersStore.addScore({ user_id: invite.hostId, username: invite.hostName, game_type: 'invite', score: INVITE_BONUS });

  return {
    ok: true,
    msg: invite.hostName + ' davetini kabul ettin +' + INVITE_BONUS + ' bonus. Davet eden de +' + INVITE_BONUS + ' kazandı!',
  };
}

function getInviteInfo(userId) {
  const data = ensureLoaded();
  const myCodes = [];
  if (userId != null) {
    for (const code of Object.keys(data.invites)) {
      if (String(data.invites[code].hostId) === String(userId)) myCodes.push(code);
    }
  }
  let usedCount = 0;
  myCodes.forEach((c) => { if (data.inviteUsed[c]) usedCount++; });

  const inviteScores = userId != null
    ? UsersStore.getUserScores(userId).filter((s) => s.game === 'invite')
    : [];
  const bonusTotal = inviteScores.reduce((sum, s) => sum + (s.score || 0), 0);

  return { myCodes, usedCount, bonusEarned: bonusTotal, bonusCount: inviteScores.length };
}

// ---------------- Takım Sistemi ----------------

function createTeam(userId, username, name) {
  if (!userId || !username) return { ok: false, msg: 'Giriş yapmalısın' };
  name = String(name || '').trim();
  if (name.length < 2 || name.length > 20) return { ok: false, msg: 'Takım adı 2-20 karakter olmalı' };

  const data = ensureLoaded();
  for (const key of Object.keys(data.teams)) {
    if (data.teams[key].name.toLowerCase() === name.toLowerCase()) {
      return { ok: false, msg: 'Bu takım adı zaten alınmış' };
    }
  }

  const id = 'team_' + Date.now();
  data.teams[id] = {
    id, name, ownerId: userId, ownerName: username,
    members: [{ id: userId, username, joinedAt: Date.now() }],
    createdAt: Date.now(),
  };
  persist();
  return { ok: true, team: data.teams[id] };
}

function joinTeam(userId, username, teamNameOrId) {
  if (!userId || !username) return { ok: false, msg: 'Giriş yapmalısın' };
  const q = String(teamNameOrId || '').trim();
  const data = ensureLoaded();

  for (const key of Object.keys(data.teams)) {
    const t = data.teams[key];
    if (t.members.some((m) => String(m.id) === String(userId))) {
      if (String(t.ownerId) === String(userId)) {
        return { ok: false, msg: 'Kendi takımından ayrılıp başkasına katılamazsın. Önce takımı sil.' };
      }
      t.members = t.members.filter((m) => String(m.id) !== String(userId));
    }
  }

  let target = null;
  for (const key of Object.keys(data.teams)) {
    const t = data.teams[key];
    if (t.id === q || t.name.toLowerCase() === q.toLowerCase()) { target = t; break; }
  }
  if (!target) { persist(); return { ok: false, msg: 'Takım bulunamadı. Takım adı veya ID ile dene.' }; }
  if (target.members.some((m) => String(m.id) === String(userId))) {
    persist();
    return { ok: false, msg: 'Zaten bu takımdasın' };
  }

  target.members.push({ id: userId, username, joinedAt: Date.now() });
  persist();
  return { ok: true, team: target };
}

function leaveTeam(userId) {
  if (!userId) return { ok: false, msg: 'Giriş yapmalısın' };
  const data = ensureLoaded();
  for (const key of Object.keys(data.teams)) {
    const t = data.teams[key];
    if (t.members.some((m) => String(m.id) === String(userId))) {
      if (String(t.ownerId) === String(userId)) {
        delete data.teams[key];
        persist();
        return { ok: true, msg: 'Takımın silindi' };
      }
      t.members = t.members.filter((m) => String(m.id) !== String(userId));
      persist();
      return { ok: true, msg: 'Takımdan ayrıldın' };
    }
  }
  return { ok: false, msg: 'Bir takımda değilsin' };
}

function getMyTeam(userId) {
  if (!userId) return null;
  const data = ensureLoaded();
  for (const key of Object.keys(data.teams)) {
    const t = data.teams[key];
    if (t.members.some((m) => String(m.id) === String(userId))) return t;
  }
  return null;
}

function getTeamScore(team) {
  let total = 0;
  team.members.forEach((m) => {
    total += UsersStore.getUserTotalScore(m.id);
  });
  return total;
}

function getTeamLeaderboard() {
  const data = ensureLoaded();
  const list = Object.keys(data.teams).map((key) => {
    const t = data.teams[key];
    return {
      id: t.id,
      name: t.name,
      ownerName: t.ownerName,
      memberCount: t.members.length,
      totalScore: getTeamScore(t),
      members: t.members,
    };
  });
  return list.sort((a, b) => b.totalScore - a.totalScore);
}

module.exports = {
  generateInviteCode, acceptInvite, getInviteInfo,
  createTeam, joinTeam, leaveTeam, getMyTeam, getTeamScore, getTeamLeaderboard,
};
