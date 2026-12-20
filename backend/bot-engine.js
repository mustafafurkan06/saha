// ============================================================
// bot-engine.js — Aktif bot yaşam belirtisi (kullanıcı talebi):
//   1) Akışta düzenli paylaşım yaparlar (metin / skor / meydan)
//   2) Oyunlarda skor üretirler (liderlikte görünür)
// Sunucu tarafında çalışır: feed GET tetikleyicisi + dakikalık zamanlayıcı.
// ============================================================

const UsersStore = require('./users-store');
const FeedStore = require('./feed-store');
const ChallengeStore = require('./challenge-store');
const BadWords = require('./bad-words');

const PERSONAS = [
  'Kaptan Efe', 'Stadyum Fatihi', 'Taktik Tahtasi', 'Celik Kale',
  'Rota Ustasi', 'Draft Kurdu', 'Piyasa Kesifi', 'Kariyer Mimari',
  'Izgara Bilgesi', 'Asist Makinesi', 'Krampon Ustasi', 'Lige Damgasi'
];

const GAMES = ['golcu', 'rota', 'kayip11', 'izgara9', 'anagram', 'draft', 'ortak-futbolcu', 'kariyer', 'piyasa', '38-0', 'penalti', 'oynamadi'];

const TEXT_POSTS = [
  'Bugun cok iyi oynadim, formdayim.',
  'Rota cozumlerini ezberlemek gerekiyormus, sonunda oturdu.',
  'Draftta son saniye golune bayildim.',
  'Kariyer modunda ilk sezonu sampiyon kapattim, keyifliydi.',
  'Izgara9 kafam yoruldu ama bitirdim, vazgecilmez oldu.',
  'Piyasa hareketli, takas tam zamaninda geldi.',
  'Anagram serisinde arka arkaya dogru bilirim, super gidiyorum.',
  '38-0 sezonunda kadro kimyasi her seyi degistiriyor.',
  'Kayip11 deger bilenler icin, skor hep yukari cikiyor.',
  'Gunun golcusu benim, deneyin gorun.'
];

const SCORE_HINTS = [
  'Fena degil', 'Sonuc iyi gitti', 'Rekor kiramadim ama keyifliydi',
  'Bugluk en iyi skorum', 'Biraz daha calisirsam yukari cikarim', ''
];

const CHALLENGE_TEXTS = [
  'Meydan okumayi aldim, farkli hissettiriyor.',
  'Bugun rakibi gectim, formum yerinde.',
  'Az farkla yenildim, rövanş isterim.',
  'Berabere kaldik, iyi mukabildi.',
  'Sira sizde, meydan okuyun bakalim.'
];

const POST_INTERVAL_MIN_MS = 60000;   // en az1 dakika iki bot paylasimi arasinda
const POST_INTERVAL_RAND_MS = 60000;  // +0-1 dakika rastgelelik
const PLAY_INTERVAL_MIN_MS = 45000;
const PLAY_INTERVAL_RAND_MS = 45000;
const TICK_MIN_MS = 30000;

let lastPostAt = 0;
let lastPlayAt = 0;
let lastTickAt = 0;
let botsReady = false;

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function ensureBots() {
  if (botsReady) return;
  for (const name of PERSONAS) {
    try { UsersStore.markBot(name); } catch (e) { console.warn('[bot] markBot hatasi:', name, e.message); }
  }
  botsReady = true;
}

function makePost() {
  try {
    const name = pick(PERSONAS);
    const roll = Math.random();
    let r;
    if (roll < 0.5) {
      r = FeedStore.create(name, 'text', pick(TEXT_POSTS), null, { bot: true });
    } else if (roll < 0.8) {
      const game = pick(GAMES);
      const diff = pick(['easy', 'mid', 'mid', 'hard']);
      const score = ChallengeStore.genBotScore(game, diff);
      if (score == null) return;
      r = FeedStore.create(name, 'score', pick(SCORE_HINTS), { game, score }, { bot: true });
    } else {
      const game = pick(GAMES);
      const my = ChallengeStore.genBotScore(game, pick(['mid', 'hard']));
      const opp = ChallengeStore.genBotScore(game, pick(['easy', 'mid', 'hard']));
      if (my == null || opp == null) return;
      const result = my > opp ? 'win' : (my < opp ? 'lose' : 'draw');
      let opponent = pick(PERSONAS);
      if (opponent === name) opponent = PERSONAS[(PERSONAS.indexOf(name) + 1) % PERSONAS.length];
      r = FeedStore.create(name, 'challenge', pick(CHALLENGE_TEXTS),
        { result, myScore: my, oppScore: opp, game, opponent }, { bot: true });
    }
    if (r && r.ok) lastPostAt = Date.now();
  } catch (e) {
    console.warn('[bot] paylasim hatasi:', e.message);
  }
}

function makePlay() {
  try {
    const name = pick(PERSONAS);
    const game = pick(GAMES);
    const diff = pick(['easy', 'mid', 'mid', 'hard']);
    const score = ChallengeStore.genBotScore(game, diff);
    if (score == null) return;
    const user = UsersStore.findUserByUsername(name);
    if (!user) return;
    UsersStore.addScore({
      user_id: user.id,
      username: name,
      game_type: game,
      score,
      details: JSON.stringify({ bot: true })
    });
    lastPlayAt = Date.now();
  } catch (e) {
    console.warn('[bot] skor hatasi:', e.message);
  }
}

// Sunucu acilisinda: bazi bot paylasimlari ve skorlari olsun
function seed() {
  try {
    const recent = FeedStore.list('', 60);
    const botPosts = recent.filter((p) => p.bot).length;
    const need = Math.max(0, 3 - botPosts);
    for (let i = 0; i < need; i++) {
      lastPostAt = 0;
      makePost();
    }
    const lb = UsersStore.getLeaderboard('all');
    const botInLb = lb.filter((e) => e.isBot).length;
    const needPlays = Math.max(0, 3 - botInLb);
    for (let i = 0; i < needPlays; i++) {
      lastPlayAt = 0;
      makePlay();
    }
  } catch (e) {
    console.warn('[bot] seed hatasi:', e.message);
  }
}

function tick() {
  const now = Date.now();
  ensureBots();
  if (now - lastPostAt >= POST_INTERVAL_MIN_MS + Math.random() * POST_INTERVAL_RAND_MS) makePost();
  if (now - lastPlayAt >= PLAY_INTERVAL_MIN_MS + Math.random() * PLAY_INTERVAL_RAND_MS) makePlay();
}

// Feed cagrisiyla tetiklenen hafif tick (zamanlayici uyursa diye)
function maybeTick() {
  const now = Date.now();
  if (now - lastTickAt < TICK_MIN_MS) return;
  lastTickAt = now;
  tick();
}

function init() {
  ensureBots();
  seed();
}

module.exports = { init, tick, maybeTick, PERSONAS };
