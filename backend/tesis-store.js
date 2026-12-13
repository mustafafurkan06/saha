// ============================================================
// tesis-store.js — "TESİS" kulüp tesisi idle-tycoon (Sarı Durak futbol uyarlaması).
//
// Sarı Durak'tan futbola çevrilen çekirdek döngü:
//   - İş arayanlardan oyuncu kirala (maaşlı / yüzdelik / kiracı sözleşme)
//   - Antrenman başlat (para → skill + form)
//   - Tesis bölümlerini geliştir (saha / salon / kamp)
//   - Sen yokken de gelir birikir (çevrimdışı; kamp seviyesi süreyi belirler)
//   - Topla → kasaya geçir; finans özeti tutulur.
// TÜM para/durum sunucudadır; istemci yalnızca gösterim yapar.
// ============================================================

const Persist = require('./persist');

const KEY = 'tesis';
const FILENAME = 'tesis-data.json';
const DEFAULT = { users: {} };
let cache = null;

// ---------- denge sabitleri ----------
const MAX_SEC = 10;              // bölüm seviyesi üst sınırı
const CAP_BASE = 4;              // kadro kapasitesi: 4 + floor(kamp/2)
const START_MONEY = 1200;
const INCOME_K = 0.12;           // skill başına dakikalık gelir katsayısı
const SAHA_BONUS = 0.15;         // saha seviyesi başına +%15 gelir
const SALARY_MAAS = 3;           // saatlik maaş = skill * 3
const SALARY_KIRACI = 2.2;       // saatlik maaş = skill * 2.2
const SHARE_YUZDE = 0.35;        // yüzdelik: gelirin %35'i oyuncuya
const SHARE_KIRACI = 0.15;       // kiracı: gelirin %15'i oyuncuya
const FORM_START = 80;
const FORM_DECAY_H = 0.8;        // saatlik form bozulması
const SALON_FORM_PERC = 0.10;    // salon seviyesi başına -%10 bozulma
const TRAIN_BASE = 60;
const TRAIN_LVL_K = 8;           // train maliyeti = 60 + tesisSeviyesi * 8
const TRAIN_CD_MS = 8000;
const REFRESH_CD_MS = 60000;
const FEE_K = 10;                // bonservis = skill * 10
const LEVEL_STEP = 600;          // her 600 yatırımda +1 tesis seviyesi
const SKILL_MAX = 95;

// ---------- yardımcılar ----------
function hashStr(s) {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 3432918353), h = (h << 13) | (h >>> 19);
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

const FIRST = ['Emre', 'Kerem', 'Arda', 'Berk', 'Can', 'Deniz', 'Efe', 'Furkan', 'Görkem', 'Hakan', 'Kaan', 'Levent', 'Mert', 'Murat', 'Oğuz', 'Ozan', 'Serkan', 'Tolga', 'Umut', 'Volkan', 'Yusuf', 'Zeki', 'Barış', 'Cem', 'Doruk', 'Eren', 'Fatih', 'Güneş', 'İsmail', 'Onur'];
const LAST = ['Yılmaz', 'Kaya', 'Demir', 'Şahin', 'Çelik', 'Yıldız', 'Aydın', 'Öztürk', 'Arslan', 'Doğan', 'Kılıç', 'Aslan', 'Çetin', 'Kara', 'Koç', 'Kurt', 'Özdemir', 'Polat', 'Sönmez', 'Ateş', 'Bulut', 'Erdem', 'Tekin', 'Uçar'];
const POS = [
  { k: 'KL', n: 'Kaleci' },
  { k: 'DF', n: 'Defans' },
  { k: 'OS', n: 'Orta Saha' },
  { k: 'FV', n: 'Forvet' }
];
const CONTRACTS = {
  maas: { label: 'Maaşlı', desc: 'Sabit saatlik maaş, gelirin tamamı tesisin' },
  yuzde: { label: 'Yüzdelik', desc: 'Maaş yok, gelirin %35\'i oyuncuya' },
  kiraci: { label: 'Kiracı', desc: 'Düşük maaş + gelirin %15\'i oyuncuya' }
};

// ---------- store iskeleti ----------
function ensureLoaded() {
  if (!cache) cache = JSON.parse(JSON.stringify(DEFAULT));
  return cache;
}
function save() {
  Persist.save(KEY, FILENAME, cache);
}

function getUser(username) {
  const k = String(username || '').trim().toLowerCase();
  if (!k) return null;
  const st = ensureLoaded();
  if (!st.users[k]) {
    st.users[k] = {
      money: START_MONEY, invested: 0, totalEarned: 0, pending: 0,
      sections: { saha: 1, salon: 1, kamp: 1 },
      players: [], candidates: [],
      lastTick: Date.now(), lastTrain: 0, lastRefresh: 0,
      hired: 0, trains: 0, collects: 0,
      created: Date.now()
    };
    genCandidates(st.users[k], k);
    Persist.save(KEY, FILENAME, cache);
  }
  return st.users[k];
}

// ---------- türetilmiş değerler ----------
function offlineCapSec(st) { return Math.min(12, 3 + st.sections.kamp) * 3600; }
function capacity(st) { return CAP_BASE + Math.floor(st.sections.kamp / 2); }
function secCost(section, lvl) {
  const base = { saha: 350, salon: 300, kamp: 450 }[section];
  return Math.round(base * Math.pow(1.7, lvl - 1));
}
function levelOf(st) { return 1 + Math.floor(st.invested / LEVEL_STEP); }
function trainCost(st) { return TRAIN_BASE + levelOf(st) * TRAIN_LVL_K; }
function powerOf(st) {
  return levelOf(st) * 50
    + st.players.reduce((s, p) => s + p.skill, 0)
    + (st.sections.saha + st.sections.salon + st.sections.kamp) * 10;
}
function incomePerMin(st) {
  const raw = st.players.reduce((s, p) => s + p.skill * (0.5 + 0.5 * p.form / 100), 0);
  return raw * INCOME_K * (1 + SAHA_BONUS * (st.sections.saha - 1));
}
function fixedSalPerH(st) {
  return st.players.reduce((s, p) => s + (
    p.contract === 'maas' ? p.skill * SALARY_MAAS :
    p.contract === 'kiraci' ? p.skill * SALARY_KIRACI : 0
  ), 0);
}
function shareWeight(st) {
  const tot = st.players.reduce((s, p) => s + p.skill * (0.5 + 0.5 * p.form / 100), 0);
  if (!tot) return 0;
  return st.players.reduce((s, p) => {
    const w = p.contract === 'yuzde' ? SHARE_YUZDE : p.contract === 'kiraci' ? SHARE_KIRACI : 0;
    return s + w * p.skill * (0.5 + 0.5 * p.form / 100);
  }, 0) / tot;
}

// ---------- aradaki süreyi işle: pending'e yaz, formu boz, lastTick ötele ----------
function settle(st, now) {
  const elapsed = Math.max(0, (now - (st.lastTick || now)) / 1000);
  if (elapsed < 1) return { seconds: 0, gross: 0, salary: 0, share: 0, net: 0 };
  const T = Math.min(elapsed, offlineCapSec(st));
  // form bozulması (aradan geçen tam süre kadar)
  const decay = FORM_DECAY_H * (1 - SALON_FORM_PERC * (st.sections.salon - 1)) * (elapsed / 3600);
  st.players.forEach((p) => { p.form = Math.max(0, Math.round((p.form - decay) * 10) / 10); });
  const ipm = incomePerMin(st);
  const gross = ipm * (T / 60);
  const salary = fixedSalPerH(st) * (T / 3600);
  const share = (ipm * 60) * shareWeight(st) * (T / 3600);
  const net = Math.max(0, gross - salary - share);
  st.pending += net;
  st.lastTick = now;
  return { seconds: T, gross, salary, share, net };
}

// ---------- adaylar (iş arayanlar) ----------
function genCandidates(st, seedKey) {
  const rng = mulberry32(hashStr('tesis-' + seedKey + '-' + Math.floor(Date.now() / 60000)));
  const used = {};
  st.candidates = [];
  for (let i = 0; i < 3; i++) {
    let name = '';
    for (let a = 0; a < 12; a++) {
      name = FIRST[Math.floor(rng() * FIRST.length)] + ' ' + LAST[Math.floor(rng() * LAST.length)];
      if (!used[name]) break;
    }
    used[name] = 1;
    const pos = POS[Math.floor(rng() * POS.length)];
    st.candidates.push({
      id: 'c' + Math.floor(rng() * 1e9).toString(36),
      name: name,
      pos: pos.k,
      posName: pos.n,
      skill: 55 + Math.floor(rng() * 34) // 55-88
    });
  }
}

// ---------- public: durum ----------
function getState(st, now) {
  const lvl = levelOf(st);
  return {
    money: Math.round(st.money),
    pending: Math.round(st.pending),
    sections: { saha: st.sections.saha, salon: st.sections.salon, kamp: st.sections.kamp },
    players: st.players.map((p) => ({
      id: p.id, name: p.name, pos: p.pos, posName: p.posName,
      skill: p.skill, form: Math.round(p.form), contract: p.contract
    })),
    level: lvl,
    power: powerOf(st),
    capacity: capacity(st),
    incomePerMin: Math.round(incomePerMin(st) * 10) / 10,
    salaryPerHour: Math.round(fixedSalPerH(st) * 10) / 10,
    shareRate: Math.round(shareWeight(st) * 1000) / 1000,
    trainCost: trainCost(st),
    offlineCapH: offlineCapSec(st) / 3600,
    nextLevelAt: lvl * LEVEL_STEP,
    invested: Math.round(st.invested),
    totalEarned: Math.round(st.totalEarned),
    hired: st.hired, trains: st.trains, collects: st.collects,
    lastTrain: st.lastTrain || 0,
    lastRefresh: st.lastRefresh || 0,
    maxSec: MAX_SEC,
    contracts: CONTRACTS
  };
}

// ---------- aksiyonlar (hepsi önce settle eder) ----------
function act(username, action, body) {
  const st = getUser(username);
  if (!st) return { error: 'Kullanıcı bulunamadı' };
  const now = Date.now();
  settle(st, now);

  if (action === 'hire') {
    const slot = Number(body.slot);
    const contract = String(body.contract || '');
    if (!CONTRACTS[contract]) return { error: 'Geçersiz sözleşme türü' };
    if (!st.candidates[slot]) return { error: 'Bu aday artık listede yok' };
    if (st.players.length >= capacity(st)) return { error: 'Kadro dolu! Kamp bölümünü geliştir.' };
    const c = st.candidates[slot];
    const fee = c.skill * FEE_K;
    if (st.money < fee) return { error: 'Kasa yetersiz (bonservis: ' + fee + ' ₺)' };
    st.money -= fee;
    st.invested += fee;
    st.hired += 1;
    st.players.push({
      id: 'p' + now.toString(36) + Math.floor(Math.random() * 1e4).toString(36),
      name: c.name, pos: c.pos, posName: c.posName,
      skill: c.skill, form: FORM_START, contract: contract, signedAt: now
    });
    st.candidates.splice(slot, 1);
    if (st.candidates.length < 3) genCandidates(st, username + '-' + st.hired);
    save();
    return { ok: true, result: { hired: c.name, fee: fee, contract: contract } };
  }

  if (action === 'fire') {
    const id = String(body.playerId || '');
    const i = st.players.findIndex((p) => p.id === id);
    if (i < 0) return { error: 'Oyuncu bulunamadı' };
    const p = st.players[i];
    st.players.splice(i, 1);
    save();
    return { ok: true, result: { released: p.name } };
  }

  if (action === 'train') {
    const id = String(body.playerId || '');
    const p = st.players.find((x) => x.id === id);
    if (!p) return { error: 'Oyuncu bulunamadı' };
    if (now - (st.lastTrain || 0) < TRAIN_CD_MS) return { error: 'Antrenman ara veriyor, biraz bekle' };
    if (p.skill >= SKILL_MAX) return { error: 'Bu oyuncu artık zirvede (95)' };
    const cost = trainCost(st);
    if (st.money < cost) return { error: 'Kasa yetersiz (antrenman: ' + cost + ' ₺)' };
    st.money -= cost;
    st.invested += cost;
    st.trains += 1;
    st.lastTrain = now;
    p.skill += 1;
    p.form = Math.min(100, Math.round((p.form + 12) * 10) / 10);
    save();
    return { ok: true, result: { trained: p.name, cost: cost, skill: p.skill } };
  }

  if (action === 'upgrade') {
    const section = String(body.section || '');
    if (!st.sections[section]) return { error: 'Böyle bir bölüm yok' };
    const lvl = st.sections[section];
    if (lvl >= MAX_SEC) return { error: 'Bu bölüm zaten maksimum seviyede' };
    const cost = secCost(section, lvl);
    if (st.money < cost) return { error: 'Kasa yetersiz (geliştirme: ' + cost + ' ₺)' };
    st.money -= cost;
    st.invested += cost;
    st.sections[section] = lvl + 1;
    save();
    return { ok: true, result: { section: section, level: lvl + 1, cost: cost } };
  }

  if (action === 'collect') {
    const collected = Math.round(st.pending);
    if (collected <= 0) return { error: 'Toplanacak gelir yok' };
    st.money += collected;
    st.totalEarned += collected;
    st.pending = 0;
    st.collects += 1;
    save();
    return { ok: true, result: { collected: collected } };
  }

  if (action === 'refresh') {
    if (now - (st.lastRefresh || 0) < REFRESH_CD_MS) return { error: 'Liste daha yeni yenilendi' };
    st.lastRefresh = now;
    genCandidates(st, username + '-r' + now);
    save();
    return { ok: true, result: { refreshed: true } };
  }

  return { error: 'Bilinmeyen işlem' };
}

module.exports = {
  init: async function () {
    cache = await Persist.load(KEY, FILENAME, JSON.parse(JSON.stringify(DEFAULT)));
    return cache;
  },
  getUser, getState, settle, act, save,
  genCandidates,
  _helpers: { levelOf, powerOf, incomePerMin, capacity, secCost, trainCost, offlineCapSec, CONTRACTS }
};
