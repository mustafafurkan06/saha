// ============================================================
// ============================================================
// SAHA REST API Uçları
// ============================================================

const express = require('express');
const router = express.Router();

const FootballData = require('./football-data');
const SquadCache = require('./squad-cache');
const PlayersStore = require('./players-store');
const PlayerMerge = require('./player-merge');
const AdminAuth = require('./admin-auth');
const UsersStore = require('./users-store');
const FeedbackStore = require('./feedback-store');
const TeamErasStore = require('./team-eras-store');
const TeamRenamesStore = require('./team-renames-store');
const TeamExtrasStore = require('./team-extras-store');
const GameExtrasStore = require('./game-extras-store');
const SocialStore = require('./social-store');
const UpdatesStore = require('./updates-store');
const SiteConfigStore = require('./site-config-store');
const Db = require('./db');
const QuestStore = require('./quest-store');
const ChallengeStore = require('./challenge-store');
const ClanStore = require('./clan-store');
const TesisStore = require('./tesis-store');
const LocalFootball = require('./local-football');
const BotEngine = require('./bot-engine');
const Season = require('./season');
const FeedStore = require('./feed-store');

function handleError(res, err) {
  console.error('[API HATA]', err.message);
  const status = err.status === 429 ? 429 : err.status === 403 ? 403 : err.status === 404 ? 404 : err.code === 'NO_API_KEY' ? 400 : 500;
  res.status(status).json({ error: err.message });
}

// ---------------- AI Efsane Kadro (Gemini) ----------------
router.post('/ai-squad', async (req, res) => {
  try {
    const { prompt } = req.body;
    const apiKey = req.headers['x-gemini-key'];
    
    if (!apiKey) {
      return res.status(400).json({ error: 'Gemini API Anahtar bulunamadi. Lutfen panele ekleyin.' });
    }
    if (!prompt) {
      return res.status(400).json({ error: 'Lutfen bir takim/donem girin.' });
    }

    const sysPrompt = "Sen bir Turk futbol tarihcisisin. Bu istekler SADECE Turkiye Super Ligi'nde oynamis takimlar (ve eski/kapanmis Turk takimlari) icin gecerlidir. Bana kullanicinin istedigi donemin takim kadrosunu JSON formatinda doneceksin. Kadroda o donem o takimda formayi giymis en efsane/populer 18-20 oyuncu olsun.\nFormat KESINLIKLE VE SADECE su JSON dizisi olmalidir (baska hicbir aciklama, markdown veya geri donus yazma):\n[\n  { \"name\": \"Oyuncu Adi\", \"mevki\": \"Kaleci|Defans|Orta Saha|Kanat|Forvet\", \"uyruk\": \"Ulke\", \"yas\": 25, \"guc\": 85, \"deger\": 15 },\n  ...\n]\nNotlar: \n- yas: o donemki tahmini yas.\n- guc: 1 ile 99 arasi o donemki prime gucu (orn: Hagi 2000 icin 90).\n- deger: Milyon Euro cinsinden tahmini piyasa degeri (sayisal).";

    const fetch = require('node-fetch'); // fallback if needed
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent", {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: sysPrompt + '\n\nIstenen Kadro: ' + prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error.message || 'Gemini API Hatasi');
    }

        if (!data.candidates || data.candidates.length === 0 || !data.candidates[0].content) {
        throw new Error("Yapay zeka icerik dondurmedi. Gelen yanit: " + JSON.stringify(data));
    }
        let text = data.candidates[0].content.parts[0].text;
    
    // Find the first occurrence of [{ and the last occurrence of }]
    let startIdx = text.indexOf('[{');
    let endIdx = text.lastIndexOf('}]');
    
    if (startIdx !== -1 && endIdx !== -1) {
        text = text.substring(startIdx, endIdx + 2);
    } else {
        text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
    }
    
    const players = JSON.parse(text);
    res.json({ players });

  } catch (err) {
    console.error('AI Squad Error:', err.message);
    res.status(500).json({ error: 'Detayli Hata: ' + err.message });
  }
});

// ---------------- API-Football (RapidAPI) uçları ----------------

router.get('/squad/:teamId', (req, res) => {
  try {
    const { teamId } = req.params;
    const searchOnly = req.query.searchOnly === '1';
    const data = LocalFootball.getSquad(teamId, { searchOnly });
    res.set('Cache-Control', 'no-store');
    res.json(data);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/team/search', (req, res) => {
  try {
    const name = req.query.name;
    if (!name) return res.status(400).json({ error: 'name parametresi gerekli' });
    res.json({ teams: LocalFootball.searchTeams(name) });
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/player/search', (req, res) => {
  try {
    const name = req.query.name;
    if (!name) return res.status(400).json({ error: 'name parametresi gerekli' });
    res.json({ players: LocalFootball.searchPlayer(name) });
  } catch (err) {
    handleError(res, err);
  }
});

// ---------------- Önbellek yönetimi ----------------

router.get('/cache/stats', (req, res) => {
  res.json(SquadCache.stats());
});

router.post('/cache/clear', (req, res) => {
  const removed = SquadCache.clearAll();
  res.json({ removed });
});

router.post('/cache/expired', (req, res) => {
  const removed = SquadCache.clearExpired();
  res.json({ removed });
});

// ---------------- football-data.org (RapidAPI gerektirmez) ----------------

router.get('/fd/teams', async (req, res) => {
  try {
    const teams = await FootballData.listTeams();
    res.json({ teams });
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/fd/team/search', async (req, res) => {
  try {
    const name = req.query.name;
    if (!name) return res.status(400).json({ error: 'name parametresi gerekli' });
    const teams = await FootballData.searchTeam(name);
    res.json({ teams });
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/fd/squad/:teamId', async (req, res) => {
  try {
    const { teamId } = req.params;
    const force = req.query.force === '1';
    const data = await FootballData.getSquad(teamId, { force });
    res.json(data);
  } catch (err) {
    handleError(res, err);
  }
});

// ---------------- Oyuncu veritabanı (sunucuda saklı) ----------------

// Herkese açık: sitenin ve oyunların okuduğu güncel oyuncu listesi
router.get('/players', (req, res) => {
  try {
    // Tek doğruluk kaynağı: ana liste + 38-0 dönem ekleri (admin paneliyle aynı)
    res.json({ players: PlayerMerge.getMergedPlayers() });
  } catch (err) {
    handleError(res, err);
  }
});

// ---------------- Admin girişi ----------------

router.post('/admin/login', (req, res) => {
  const { password } = req.body || {};
  if (!password) return res.status(400).json({ error: 'Şifre gerekli' });

  const token = AdminAuth.login(password);
  if (!token) return res.status(401).json({ error: 'Şifre yanlış' });

  res.json({ token });
});

router.get('/admin/check', AdminAuth.requireAdmin, (req, res) => {
  res.json({ ok: true });
});

// Korumalı: oyuncu listesini kaydet
router.put('/admin/players', AdminAuth.requireAdmin, (req, res) => {
  try {
    const { players } = req.body || {};
    if (!Array.isArray(players)) {
      return res.status(400).json({ error: 'players alanı bir dizi olmalı' });
    }
    const saved = PlayersStore.saveAll(players);
    res.json({ ok: true, count: saved.length });
  } catch (err) {
    handleError(res, err);
  }
});

// Korumalı: oyuncu listesini orijinal veriye sıfırla
router.post('/admin/players/reset', AdminAuth.requireAdmin, (req, res) => {
  try {
    const restored = PlayersStore.resetToSeed();
    res.json({ ok: true, count: restored.length });
  } catch (err) {
    handleError(res, err);
  }
});

// ---------------- Kullanıcı, Puan, Liderlik, Rozet ----------------
// (js/saha-core.js tarafından beklenen uçlar)

router.post('/login', (req, res) => {
  try {
    const { username, pin } = req.body || {};
    const result = UsersStore.loginUser(username, pin);
    if (result.error) return res.status(401).json({ error: result.error });
    // Günlük görev: giriş olayı (XP/seri güncellemesi döner)
    try { result.user.questGain = QuestStore.handleLogin(result.user.username); } catch (e) { console.warn('[quest] login olayı hatası:', e.message); }
    res.json(result.user);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/score', (req, res) => {
  try {
    const { user_id, username, game_type, score, details } = req.body || {};
    const numericScore = Number(score);
    if (user_id == null || !game_type || isNaN(numericScore)) {
      console.warn('[SCORE-RED] Geçersiz istek:', JSON.stringify(req.body));
      return res.status(400).json({ error: 'Eksik alanlar (user_id, game_type, geçerli bir score gerekli)' });
    }
    const entry = UsersStore.addScore({ user_id, username, game_type, score: numericScore, details });
    console.log('[SCORE-OK]', username || user_id, game_type, numericScore);
    // Günlük görev motoru: skor olayı → ilerleme/XP
    let questGain = null;
    try {
      let pts = 0;
      let d = details;
      for (let i = 0; i < 2 && typeof d === 'string'; i++) { try { d = JSON.parse(d); } catch (e) { d = null; } }
      if (d && typeof d === 'object') pts = Number(d.pts) || 0;
      questGain = QuestStore.handleScore(username || ('u' + user_id), { game: game_type, score: numericScore, pts });
    } catch (e) { console.warn('[quest] skor olayı hatası:', e.message); }
    // Meydan okuma: açık düelloya skoru işle
    let challenge = null;
    try {
      challenge = ChallengeStore.onScore(username || ('u' + user_id), game_type, numericScore);
    } catch (e) { console.warn('[challenge] skor olayı hatası:', e.message); }
    res.json({ ok: true, entry, quests: questGain, challenge });
  } catch (err) {
    console.error('[SCORE-HATA]', err.message);
    handleError(res, err);
  }
});

// ---- Günlük görevler ----
router.get('/quests', (req, res) => {
  try {
    const username = String(req.query.username || '').trim();
    if (!username) return res.status(400).json({ error: 'username gerekli' });
    res.set('Cache-Control', 'no-store');
    res.json(QuestStore.getForUser(username));
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/quests/reroll', (req, res) => {
  try {
    const { username, index } = req.body || {};
    const result = QuestStore.reroll(username, index);
    if (result.error) return res.status(400).json({ error: result.error });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

// ---- Meydan Okuma ----
router.get('/leaderboard/season', async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store');
    res.json(await Season.getSeasonData());
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/challenges', (req, res) => {
  try {
    const { username, game, bot } = req.body || {};
    const result = ChallengeStore.create(username, game, { bot });
    if (result.error) return res.status(400).json({ error: result.error });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/challenges/join', (req, res) => {
  try {
    const { code, username } = req.body || {};
    const result = ChallengeStore.join(code, username);
    if (result.error) return res.status(400).json({ error: result.error });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/challenges', (req, res) => {
  try {
    const username = String(req.query.username || '').trim();
    if (!username) return res.status(400).json({ error: 'username gerekli' });
    res.set('Cache-Control', 'no-store');
    res.json({ challenges: ChallengeStore.listFor(username) });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/challenges/ready', (req, res) => {
  try {
    const { code, username } = req.body || {};
    const result = ChallengeStore.setReady(code, username);
    if (result.error) return res.status(400).json({ error: result.error });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/challenges/chat', (req, res) => {
  try {
    const { code, username, text } = req.body || {};
    const result = ChallengeStore.sendChat(code, username, text);
    if (result.error) return res.status(400).json({ error: result.error });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/challenges/:code', (req, res) => {
  try {
    const ch = ChallengeStore.getLobby(req.params.code, String(req.query.username || ''));
    if (!ch) return res.status(404).json({ error: 'Bulunamadı' });
    res.set('Cache-Control', 'no-store');
    res.json(ch);
  } catch (err) {
    handleError(res, err);
  }
});

// ---- Sosyal Akış ----
router.get('/feed', (req, res) => {
  try {
    try { BotEngine.maybeTick(); } catch (e) { console.warn('[bot] tick:', e.message); }
    res.set('Cache-Control', 'no-store');
    res.json({ posts: FeedStore.list(String(req.query.username || ''), req.query.limit) });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/feed', (req, res) => {
  try {
    const { username, type, text, data } = req.body || {};
    const result = FeedStore.create(username, type, text, data);
    if (result.error) return res.status(400).json({ error: result.error });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/feed/:id/like', (req, res) => {
  try {
    const result = FeedStore.like((req.body || {}).username, req.params.id);
    if (result.error) return res.status(400).json({ error: result.error });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/feed/:id/comment', (req, res) => {
  try {
    const { username, text } = req.body || {};
    const result = FeedStore.comment(username, req.params.id, text);
    if (result.error) return res.status(400).json({ error: result.error });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.delete('/feed/:id', (req, res) => {
  try {
    const result = FeedStore.remove((req.body || {}).username, req.params.id);
    if (result.error) return res.status(400).json({ error: result.error });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

// Hızlı paylaşım kaynakları: son skorlar, seviye/seri, son meydan okuma
router.get('/feed/shareables', (req, res) => {
  try {
    const username = String(req.query.username || '').trim();
    if (!username) return res.status(400).json({ error: 'username gerekli' });
    const user = UsersStore.findUserByUsername(username);
    const recentScores = user ? UsersStore.getUserScores(user.id).slice(-5).reverse().map((s) => ({
      game: s.game, score: s.score, date: s.date
    })) : [];
    let quest = null;
    try { const q = QuestStore.getForUser(username); quest = { level: q.level, xp: q.xp, streak: q.streak, allDone: q.allDone }; } catch (e) {}
    let lastChallenge = null;
    try {
      const list = ChallengeStore.listFor(username, 5);
      lastChallenge = list.find((c) => c.status === 'done' && c.result) || null;
    } catch (e) {}
    res.set('Cache-Control', 'no-store');
    res.json({ recentScores, quest, lastChallenge });
  } catch (err) {
    handleError(res, err);
  }
});

// ---- Rozet kataloğu (admin panel + genel bakış) ----
router.get('/badges', (req, res) => {
  try {
    const defs = UsersStore.BADGE_DEFINITIONS;
    const badges = Object.keys(defs).map((k) => {
      const d = defs[k];
      let req = '';
      if (d.threshold != null) req = d.threshold + ' puana ulaş';
      else if (d.game) req = d.game + ' oyununu oyna';
      else if (d.tesisPower) req = d.tesisPower + ' Tesis Gücüne ulaş';
      return { key: k, name: d.name, icon: d.icon, req };
    });
    badges.push({ key: 'oyun_asci', name: 'Oyun Ası', icon: '⭐', req: 'Tüm oyunları oyna' });
    res.set('Cache-Control', 'no-store');
    res.json({ badges });
  } catch (err) {
    handleError(res, err);
  }
});

// ---- Uyku önleyici ping (Render free uyumasın) ----
router.get('/ping', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ ok: true, t: Date.now() });
});

// ---- TESİS (Sarı Durak futbol uyarlaması — idle kulüp tesisi) ----
function r1(x) { return Math.round(x * 10) / 10; }

router.get('/tesis', (req, res) => {
  try {
    const username = String(req.query.username || '').trim();
    if (!username) return res.status(400).json({ error: 'username gerekli' });
    const st = TesisStore.getUser(username);
    if (!st) return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
    const now = Date.now();
    const offline = TesisStore.settle(st, now);
    TesisStore.save();
    res.set('Cache-Control', 'no-store');
    res.json({
      ok: true,
      state: TesisStore.getState(st, now),
      candidates: st.candidates,
      offline: offline.seconds >= 60 ? {
        seconds: Math.round(offline.seconds),
        gross: r1(offline.gross), merch: r1(offline.merch || 0),
        salary: r1(offline.salary),
        share: r1(offline.share), net: r1(offline.net)
      } : null,
      now: now
    });
  } catch (err) { handleError(res, err); }
});

router.post('/tesis', (req, res) => {
  try {
    const { username, action } = req.body || {};
    const uname = String(username || '').trim();
    if (!uname) return res.status(400).json({ error: 'username gerekli' });
    if (!action) return res.status(400).json({ error: 'action gerekli' });
    const out = TesisStore.act(uname, action, req.body || {});
    if (out.error) return res.status(400).json({ error: out.error });
    const st = TesisStore.getUser(uname);
    const now = Date.now();
    res.set('Cache-Control', 'no-store');
    res.json({
      ok: true,
      result: out.result,
      state: TesisStore.getState(st, now),
      candidates: st.candidates,
      now: now
    });
  } catch (err) { handleError(res, err); }
});

// ---- Klanlar (Faz3) ----
router.get('/clans', (req, res) => {
  try {
    const username = String(req.query.username || '').trim();
    res.set('Cache-Control', 'no-store');
    res.json({
      my: username ? ClanStore.mine(username) : null,
      myLevel: username ? ClanStore.levelFor(username) : null,
      leaderboard: ClanStore.list(username)
    });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/clans/create', (req, res) => {
  try {
    const { username, name, tag } = req.body || {};
    const result = ClanStore.create(username, name, tag);
    if (result.error) return res.status(400).json({ error: result.error });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/clans/join', (req, res) => {
  try {
    const { username, code } = req.body || {};
    const result = ClanStore.join(username, code);
    if (result.error) return res.status(400).json({ error: result.error });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/clans/leave', (req, res) => {
  try {
    const { username } = req.body || {};
    const result = ClanStore.leave(username);
    if (result.error) return res.status(400).json({ error: result.error });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/clans/kick', (req, res) => {
  try {
    const { username, target } = req.body || {};
    const result = ClanStore.kick(username, target);
    if (result.error) return res.status(400).json({ error: result.error });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/clans/chat', (req, res) => {
  try {
    const { username, text } = req.body || {};
    const result = ClanStore.sendChat(username, text);
    if (result.error) return res.status(400).json({ error: result.error });
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/clans/chat', (req, res) => {
  try {
    const username = String(req.query.username || '').trim();
    if (!username) return res.status(400).json({ error: 'username gerekli' });
    const result = ClanStore.getChat(username, req.query.since);
    if (result.error) return res.status(400).json({ error: result.error });
    res.set('Cache-Control', 'no-store');
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

// ---- Profil kişiselleştirme (avatar + görünüm, seviye kapılı) ----
const VIEW_REGISTRY = {
  default: { min: 0, label: 'Klasik', desc: 'Sade ve temiz çerçeve' },
  neon: { min: 5, label: 'Neon Yeşil', desc: 'Parlayan yeşil çerçeve' },
  gold: { min: 10, label: 'Altın', desc: 'Altın parıltı' },
  royal: { min: 15, label: 'Kraliyet', desc: 'Mor kraliyet çerçevesi' }
};
const AVATAR_TEAM_RE = /^[A-Za-z0-9_\-çğıöşüÇĞİÖŞÜ]{1,40}$/;

router.get('/profile', (req, res) => {
  try {
    const username = String(req.query.username || '').trim();
    if (!username) return res.status(400).json({ error: 'username gerekli' });
    const prof = UsersStore.getProfile(username);
    if (prof.error) return res.status(404).json(prof);
    let xp = 0, level = 1;
    try { const q = QuestStore.getForUser(username); xp = q.xp; level = q.level; } catch (e) {}
    res.set('Cache-Control', 'no-store');
    res.json({
      ...prof, xp, level,
      avatarChangeLevel: 5,
      views: VIEW_REGISTRY
    });
  } catch (err) {
    handleError(res, err);
  }
});

router.put('/profile', (req, res) => {
  try {
    const { username, avatarTeam, profileView } = req.body || {};
    if (!username) return res.status(400).json({ error: 'username gerekli' });
    const prof = UsersStore.getProfile(username);
    if (prof.error) return res.status(404).json(prof);

    let level = 1;
    try { level = QuestStore.getForUser(username).level; } catch (e) {}

    const fields = {};
    if (avatarTeam !== undefined) {
      const val = String(avatarTeam || '').trim();
      if (val && !AVATAR_TEAM_RE.test(val)) return res.status(400).json({ error: 'Geçersiz takım' });
      if (val && prof.avatarTeam && prof.avatarTeam !== val && level < 5) {
        return res.status(400).json({ error: 'Fotoğraf değiştirmek için Seviye5 gerekli (şu an Seviye ' + level + ')' });
      }
      fields.avatarTeam = val || null;
    }
    if (profileView !== undefined) {
      const def = VIEW_REGISTRY[profileView];
      if (!def) return res.status(400).json({ error: 'Geçersiz görünüm' });
      if (level < def.min) return res.status(400).json({ error: 'Bu görünüm Seviye ' + def.min + "'de açılır (şu an Seviye " + level + ')' });
      fields.profileView = profileView;
    }
    const result = UsersStore.setProfile(username, fields);
    if (result.error) return res.status(400).json(result);
    res.json({ ok: true, ...UsersStore.getProfile(username), level });
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/leaderboard/daily', (req, res) => {
  try {
    res.json(UsersStore.getLeaderboard('daily'));
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/leaderboard/alltime', (req, res) => {
  try {
    res.json(UsersStore.getLeaderboard('alltime'));
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/leaderboard/game/:game', (req, res) => {
  try {
    res.json(UsersStore.getGameLeaderboard(String(req.params.game || ''), 20));
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/badges/definitions', (req, res) => {
  try {
    res.json(UsersStore.BADGE_DEFINITIONS);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/badges/:id', (req, res) => {
  try {
    res.json(UsersStore.getBadgesForUser(req.params.id));
  } catch (err) {
    handleError(res, err);
  }
});

// Korumalı: liderlik tablosunu sıfırla (kullanıcı adı gönderilmeden kaydedilmiş
// eski/bozuk puanları temizlemek için)
router.post('/admin/scores/reset', AdminAuth.requireAdmin, (req, res) => {
  try {
    UsersStore.resetScores();
    res.json({ ok: true });
  } catch (err) {
    handleError(res, err);
  }
});

// ---------------- Geri Bildirim ----------------

// Herkese açık: kullanıcı iletisim.html üzerinden gönderir
router.post('/feedback', (req, res) => {
  try {
    const { type, game, message } = req.body || {};
    if (!message || !String(message).trim()) {
      return res.status(400).json({ error: 'Mesaj gerekli' });
    }
    const entry = FeedbackStore.add({ type, game, message });
    res.json({ ok: true, entry });
  } catch (err) {
    handleError(res, err);
  }
});

// Korumalı: admin panelinin listelemesi
// TESİS ilerlemesini sıfırla (test / yeniden oyna)
router.post('/admin/tesis/reset', AdminAuth.requireAdmin, (req, res) => {
  try {
    const { username } = req.body || {};
    const out = TesisStore.resetUser(username);
    if (out.error) return res.status(400).json({ error: out.error });
    res.json({ ok: true, username: out.username, resetAt: out.resetAt });
  } catch (err) { handleError(res, err); }
});

// ---- Yayın öncesi kontrol (Admin) ----
router.get('/admin/release-check', AdminAuth.requireAdmin, (req, res) => {
  try {
    const fs2 = require('fs');
    const path2 = require('path');
    const dataDir = path2.join(__dirname, 'data');
    const checks = [];

    const dbMode = Db.isConfigured();
    if (dbMode) {
      checks.push({ id: 'data', label: 'Veri kaynağı', ok: true,
        detail: 'DATABASE_URL bağlı — veri Neon Postgres içinde kalıcı (deploy\'a dayanıklı)' });
    } else {
      const critical = ['tesis-data.json', 'users-data.json', 'feed-data.json', 'quests-data.json', 'seasons-data.json', 'challenges-data.json'];
      const missing = critical.filter((f) => !fs2.existsSync(path2.join(dataDir, f)));
      checks.push({ id: 'data', label: 'Veri kaynağı', ok: missing.length === 0, warn: missing.length > 0,
        detail: missing.length === 0 ? (critical.length + ' dosya yerinde (yerel mod)')
          : ('Dosyalar yok — Render her deploy\'da veriyi sıfırlar! Render Environment\'a DATABASE_URL (Neon) ekle veya kalıcı disk bağla. Eksik: ' + missing.join(', ')) });
    }

    const bDir = path2.join(dataDir, 'backups');
    let bCount = 0;
    try { bCount = fs2.readdirSync(bDir).filter((d) => d.indexOf('backup-') === 0).length; } catch (e) { bCount = 0; }
    if (dbMode) {
      checks.push({ id: 'backup', label: 'Yedekleme', ok: true,
        detail: 'DB modu — kalıcılık Neon üzerinde; anlık dosya yedeği isteğe bağlı (' + bCount + ' tane var)' });
    } else {
      checks.push({ id: 'backup', label: 'Yedekleme', ok: bCount > 0, warn: bCount === 0,
        detail: bCount > 0 ? (bCount + ' yedek klasörü var') : 'Henüz yedek alınmadı — aşağıdaki butonla alın' });
    }

    let lb = [];
    try { lb = UsersStore.getLeaderboard('all'); } catch (e) { lb = []; }
    const bots = lb.filter((e) => e.isBot);
    const botScore = bots.reduce((a, b) => a + (b.total_score || 0), 0);
    checks.push({ id: 'bot', label: 'Bot motoru', ok: bots.length >= 5 && botScore > 0,
      detail: bots.length + ' bot, toplam ' + botScore + ' puan (liderlikte)' });

    let qOk = false; let qDetail = '';
    try {
      const ids = QuestStore.activeQuestIds('__release_probe__');
      qOk = Array.isArray(ids) && ids.length > 0;
      qDetail = qOk ? ('bugün ' + ids.length + ' görev aktif') : 'görev seti üretilemedi';
    } catch (e) { qDetail = 'görev motoru hatası: ' + e.message; }
    checks.push({ id: 'quest', label: 'Günlük görev motoru', ok: qOk, detail: qDetail });

    let tOk = false; let tDetail = '';
    try {
      const html = fs2.readFileSync(path2.join(__dirname, '..', 'tesis.html'), 'utf8');
      tOk = html.indexOf('saha: 1400') >= 0 && html.indexOf('xiGrid') >= 0;
      tDetail = tOk ? 'istemci fiyatları + İLK ON BİR işaretleri güncel' : 'tesis.html güncel değil (fiyat/XI işaretleri eksik)';
    } catch (e) { tDetail = 'tesis.html okunamadı: ' + e.message; }
    checks.push({ id: 'tesis', label: 'TESİS sayfası tutarlılığı', ok: tOk, detail: tDetail });

    const envOk = !!process.env.ADMIN_PASSWORD;
    checks.push({ id: 'admin', label: 'Admin anahtarı', ok: envOk, warn: !envOk,
      detail: envOk ? '.env üzerinden tanımlı' : 'ADMIN_PASSWORD .env yok — varsayılan şifre aktif (DEĞİŞTİRİN)' });

    checks.push({ id: 'up', label: 'Sunucu', ok: true,
      detail: 'çalışma süresi ' + Math.max(1, Math.round(process.uptime() / 60)) + ' dk' });

    const okCount = checks.filter((c) => c.ok).length;
    res.json({ ok: okCount === checks.length, score: okCount + '/' + checks.length, checks });
  } catch (err) {
    handleError(res, err);
  }
});

// ---- Anlik yedek al (Admin) — data/*.json -> data/backups/backup-< zaman > ----
router.post('/admin/backup-snapshot', AdminAuth.requireAdmin, (req, res) => {
  try {
    const fs2 = require('fs');
    const path2 = require('path');
    const dataDir = path2.join(__dirname, 'data');
    const bDir = path2.join(dataDir, 'backups');
    fs2.mkdirSync(bDir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
    const dest = path2.join(bDir, 'backup-' + stamp);
    fs2.mkdirSync(dest, { recursive: true });
    const files = fs2.readdirSync(dataDir).filter((f) => f.endsWith('.json'));
    for (const f of files) fs2.copyFileSync(path2.join(dataDir, f), path2.join(dest, f));
    if (!files.length && Db.isConfigured()) {
      return res.json({ ok: true, dir: null, files: 0, note: 'DB modu — veri Neon Postgres içinde; yerel dosya kopyası yok.' });
    }
    const all = fs2.readdirSync(bDir).filter((d) => d.indexOf('backup-') === 0).sort();
    while (all.length > 5) {
      const old = all.shift();
      try { fs2.rmSync(path2.join(bDir, old), { recursive: true, force: true }); } catch (e) {}
    }
    res.json({ ok: true, dir: 'data/backups/backup-' + stamp, files: files.length, totalBackups: Math.min(all.length + 1, 5) });
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/admin/feedback', AdminAuth.requireAdmin, (req, res) => {
  try {
    res.json({ feedback: FeedbackStore.getAll() });
  } catch (err) {
    handleError(res, err);
  }
});

router.put('/admin/feedback/:id', AdminAuth.requireAdmin, (req, res) => {
  try {
    const { status } = req.body || {};
    const updated = FeedbackStore.updateStatus(req.params.id, status);
    if (!updated) return res.status(404).json({ error: 'Bulunamadı' });
    res.json({ ok: true, entry: updated });
  } catch (err) {
    handleError(res, err);
  }
});

router.delete('/admin/feedback/:id', AdminAuth.requireAdmin, (req, res) => {
  try {
    const ok = FeedbackStore.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Bulunamadı' });
    res.json({ ok: true });
  } catch (err) {
    handleError(res, err);
  }
});

// ---------------- 38-0 Dönem Oyuncuları (Takım/Dönem Kadroları) ----------------

// Herkese açık: 38-0.html ve js/players.js bu veriyi okur
router.get('/team-eras', (req, res) => {
  try {
    res.json(TeamErasStore.getAll());
  } catch (err) {
    handleError(res, err);
  }
});

// Korumalı: admin panelinden toplu oyuncu ekleme
router.post('/admin/team-eras', AdminAuth.requireAdmin, (req, res) => {
  try {
    const { teamId, era, players } = req.body || {};
    if (!teamId || !era || !Array.isArray(players)) {
      return res.status(400).json({ error: 'teamId, era ve players (dizi) gerekli' });
    }
    const result = TeamErasStore.addPlayers(teamId, era, players);
    res.json({ ok: true, added: result.added, list: result.list });
  } catch (err) {
    handleError(res, err);
  }
});

router.put('/admin/team-eras/:teamId/:era/player', AdminAuth.requireAdmin, (req, res) => {
  try {
    const { oldName, name, pos, ovr } = req.body || {};
    if (!oldName) return res.status(400).json({ error: 'oldName gerekli' });
    const ok = TeamErasStore.updatePlayer(req.params.teamId, req.params.era, oldName, { name, pos, ovr });
    if (!ok) return res.status(404).json({ error: 'Bulunamadı' });
    res.json({ ok: true });
  } catch (err) {
    handleError(res, err);
  }
});

router.delete('/admin/team-eras/:teamId/:era/player', AdminAuth.requireAdmin, (req, res) => {
  try {
    const { name } = req.body || {};
    if (!name) return res.status(400).json({ error: 'name gerekli' });
    const ok = TeamErasStore.removePlayer(req.params.teamId, req.params.era, name);
    res.json({ ok });
  } catch (err) {
    handleError(res, err);
  }
});

// Korumalı: bir dönemin TÜM kadrosunu değiştir (Oyun Yönetimi > 38-0 editörü)
router.put('/admin/team-eras/:teamId/:era', AdminAuth.requireAdmin, (req, res) => {
  try {
    const { players } = req.body || {};
    if (!Array.isArray(players)) return res.status(400).json({ error: 'players (dizi) gerekli' });
    const clean = TeamErasStore.setEra(req.params.teamId, req.params.era, players);
    res.json({ ok: true, list: clean });
  } catch (err) {
    handleError(res, err);
  }
});

router.delete('/admin/team-eras/:teamId/:era', AdminAuth.requireAdmin, (req, res) => {
  try {
    TeamErasStore.clearEra(req.params.teamId, req.params.era);
    res.json({ ok: true });
  } catch (err) {
    handleError(res, err);
  }
});

// ---------------- Takım Yeniden Adlandırma (38-0) ----------------

router.get('/team-renames', (req, res) => {
  try {
    res.json(TeamRenamesStore.getAll());
  } catch (err) {
    handleError(res, err);
  }
});

router.put('/admin/team-renames/:teamId', AdminAuth.requireAdmin, (req, res) => {
  try {
    const { name } = req.body || {};
    if (!name || !String(name).trim()) return res.status(400).json({ error: 'name gerekli' });
    TeamRenamesStore.setName(req.params.teamId, String(name).trim());
    res.json({ ok: true });
  } catch (err) {
    handleError(res, err);
  }
});

router.delete('/admin/team-renames/:teamId', AdminAuth.requireAdmin, (req, res) => {
  try {
    TeamRenamesStore.clearName(req.params.teamId);
    res.json({ ok: true });
  } catch (err) {
    handleError(res, err);
  }
});

// ---------------- Ekstra Takımlar (38-0 Yeni Takım Ekleme) ----------------

router.get('/team-extras', (req, res) => {
  try {
    res.json(TeamExtrasStore.getAll());
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/admin/team-extras', AdminAuth.requireAdmin, (req, res) => {
  try {
    const { id, name, eras } = req.body || {};
    if (!id || !name) return res.status(400).json({ error: 'id ve name zorunlu' });
    TeamExtrasStore.addTeam({ id, name, eras: eras || {} });
    res.json({ ok: true, list: TeamExtrasStore.getAll() });
  } catch (err) {
    handleError(res, err);
  }
});

router.delete('/admin/team-extras/:teamId', AdminAuth.requireAdmin, (req, res) => {
  try {
    const ok = TeamExtrasStore.removeTeam(req.params.teamId);
    res.json({ ok });
  } catch (err) {
    handleError(res, err);
  }
});

// ---------------- Sosyal: Arkadaş Davet Sistemi ----------------

router.post('/invite/generate', (req, res) => {
  try {
    const { user_id, username } = req.body || {};
    const result = SocialStore.generateInviteCode(user_id, username);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/invite/accept', (req, res) => {
  try {
    const { user_id, username, code } = req.body || {};
    const result = SocialStore.acceptInvite(code, user_id, username);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/invite/info', (req, res) => {
  try {
    const userId = req.query.user_id;
    res.json(SocialStore.getInviteInfo(userId));
  } catch (err) {
    handleError(res, err);
  }
});

// ---------------- Sosyal: Takım Sistemi ----------------

router.post('/team/create', (req, res) => {
  try {
    const { user_id, username, name } = req.body || {};
    res.json(SocialStore.createTeam(user_id, username, name));
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/team/join', (req, res) => {
  try {
    const { user_id, username, teamNameOrId } = req.body || {};
    res.json(SocialStore.joinTeam(user_id, username, teamNameOrId));
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/team/leave', (req, res) => {
  try {
    const { user_id } = req.body || {};
    res.json(SocialStore.leaveTeam(user_id));
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/team/mine', (req, res) => {
  try {
    const userId = req.query.user_id;
    res.json(SocialStore.getMyTeam(userId));
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/team/leaderboard', (req, res) => {
  try {
    res.json(SocialStore.getTeamLeaderboard());
  } catch (err) {
    handleError(res, err);
  }
});

// --- Admin: Ak�ll� Ajan Ortak FC Ekleme ---
router.post('/admin/common-players', AdminAuth.requireAdmin, (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const { pairs } = req.body;
    if (!pairs || !Array.isArray(pairs)) return res.status(400).json({error: 'Ge�ersiz veri'});
    
    const filePath = path.join(__dirname, '..', 'data', 'common-players.js');
    let content = fs.readFileSync(filePath, 'utf-8');
    
    let maxId = 0;
    const idMatches = content.match(/id:\s*(\d+)/g);
    if (idMatches) {
       idMatches.forEach(m => {
         const id = parseInt(m.replace('id:', '').trim(), 10);
         if (id > maxId) maxId = id;
       });
    }

    let appended = '';
    pairs.forEach(p => {
      maxId++;
      appended += "  { id: " + maxId + ", player: '" + p.player + "', team1: '" + p.team1 + "', team2: '" + p.team2 + "', zorluk: " + (p.zorluk || 3) + ", ipucu: '" + (p.ipucu || 'Ajan') + "' },\n";
    });

    content = content.replace('const COMMON_PLAYERS = [', 'const COMMON_PLAYERS = [\n' + appended);
    fs.writeFileSync(filePath, content, 'utf-8');
    res.json({ success: true, added: pairs.length });
  } catch (e) {
    res.status(500).json({error: e.message});
  }
});

// ---------------- Oyun ekstra içerikleri (7 oyun) ----------------
// Herkese açık okuma; yazma yalnızca admin.
router.get('/game-extras', (req, res) => {
  try {
    res.set('Cache-Control', 'no-store');
    res.json(GameExtrasStore.getAll());
  } catch (err) {
    handleError(res, err);
  }
});

router.put('/admin/game-extras/:game', AdminAuth.requireAdmin, (req, res) => {
  try {
    const { items } = req.body || {};
    const count = GameExtrasStore.setGame(req.params.game, items);
    res.json({ ok: true, count });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ---- Güncellemeler (haftalık yayın yönetimi) ----
router.get('/updates', (req, res) => {
  try {
    res.set('Cache-Control', 'no-store');
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
    res.json({ updates: UpdatesStore.list(true).slice(0, limit) });
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/admin/updates', AdminAuth.requireAdmin, (req, res) => {
  try {
    res.set('Cache-Control', 'no-store');
    res.json({ updates: UpdatesStore.list(false) });
  } catch (err) {
    handleError(res, err);
  }
});

router.post('/admin/updates', AdminAuth.requireAdmin, (req, res) => {
  try {
    const item = UpdatesStore.create(req.body || {});
    res.json({ ok: true, item });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/admin/updates/:id', AdminAuth.requireAdmin, (req, res) => {
  try {
    const item = UpdatesStore.update(parseInt(req.params.id, 10), req.body || {});
    res.json({ ok: true, item });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/admin/updates/:id', AdminAuth.requireAdmin, (req, res) => {
  try {
    UpdatesStore.remove(parseInt(req.params.id, 10));
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ---- Veri durumu (kalıcı Postgres mi, geçici dosya mı) ----
router.get('/data-health', (req, res) => {
  try {
    res.set('Cache-Control', 'no-store');
    const persistent = Db.isConfigured();
    res.json({
      mode: persistent ? 'postgres' : 'file',
      persistent,
      hint: persistent
        ? 'Kalıcı Postgres depolama aktif — veriler Render deployları arasında korunur.'
        : 'Dosya modu: Render her deploy\'ta diski sıfırlar, veriler kaybolabilir. Çözüm: Render → Environment → DATABASE_URL ekleyin (Neon ücretsiz Postgres).'
    });
  } catch (err) {
    handleError(res, err);
  }
});

// ---- Site gorunumu (baslik / duyurular) ----
router.get('/site-config', (req, res) => {
  try {
    res.set('Cache-Control', 'no-store');
    res.json(SiteConfigStore.get());
  } catch (err) {
    handleError(res, err);
  }
});

router.put('/admin/site-config', AdminAuth.requireAdmin, (req, res) => {
  try {
    const cfg = SiteConfigStore.set(req.body || {});
    res.json({ ok: true, config: cfg });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
