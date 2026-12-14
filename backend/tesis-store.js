// ============================================================
// tesis-store.js — "TESİS" kulüp tesisi idle-tycoon (Sarı Durak modeli).
//
// Çekirdek döngü (Sarı Durak'tan futbola uyarlanan):
//   - İş arayanlardan oyuncu kirala (maaşlı / yüzdelik / kiracı sözleşme)
//   - Antrenman başlat (para → skill + form)
//   - Tesis bölümlerini geliştir (saha / salon / kamp)
//   - Sen yokken de gelir birikir (çevrimdışı; kamp süreyi belirler)
//   - Topla → kasaya geçir
//
// PROFESYONEL KATMAN (Sarı Durak derinliği):
//   - Haftalık MAÇ GÜNÜ: rakip lig, taktik, bilet fiyatı (talep esnekliği),
//     dakika dakika simülasyon + anlatım olayları, golcü/istatistik
//   - Lig tablosu (sen +9 bot, diğer maçlar da simüle edilir)
//   - Sezon (9 hafta): prim, yükselmek/düşmek, yeni rakip güçleri
//   - Oyuncu modeli: yaş, yorgunluk, moral, sakatlık (dinlenme → iyileşme)
//   - Sponsorluk teklifleri (güçlü kulübe daha iyi marka geliri)
//   - Altyapı (kamp ≥3): periyodik genç yetenek, indirimli bonservis
//   - Finans DEFTERİ: son hareketler + sponsor geliri maç primiyle ödenir
// TÜM para/durum sunucudadır; istemci yalnızca gösterim yapar.
// ============================================================

const Persist = require('./persist');

const KEY = 'tesis';
const FILENAME = 'tesis-data.json';
const DEFAULT = { users: {} };
let cache = null;

// ---------- denge sabitleri ----------
const MAX_SEC = 10;              // bölüm seviyesi üst sınırı
const CAP_BASE = 11;             // kadro kapasitesi: 11 (ilk on bir) + floor(kamp/2) yedek
const START_MONEY = 1500;
const INCOME_K = 0.18;           // skill başına dakikalık gelir (0.12 orijinal,0.30 fazla hızlıydı)
const SAHA_BONUS = 0.15;         // saha seviyesi başına +%15 gelir
const SALARY_MAAS = 3;           // saatlik maaş = skill * 3
const SALARY_KIRACI = 2.2;       // saatlik maaş = skill * 2.2
const SHARE_YUZDE = 0.35;        // yüzdelik: gelirin %35'i oyuncuya
const SHARE_KIRACI = 0.15;       // kiracı: gelirin %15'i oyuncuya
const FORM_START = 80;
const FORM_DECAY_H = 0.8;        // saatlik form bozulması
const SALON_FORM_PERC = 0.10;    // salon seviyesi başına -%10 bozulma
const TRAIN_BASE = 240;          // antrenman ×4 (para kolay)
const TRAIN_LVL_K = 32;          // train maliyeti = 240 + tesisSeviyesi * 32
const TRAIN_CD_MS = 8000;
const REFRESH_CD_MS = 60000;
const FEE_K = 8;                 // bonservis = skill * 8
const LEVEL_STEP = 12000;        // ilk basamak (sonrası ×1.60) — fiyat ×4 ile senkron, hamle başına seviye ritmi sabit
const LVL_GROW = 1.60;            // seviye başına maliyet artışı — seviye atlamayı ciddi yavaşlatır
const MAX_LEVEL = 50;
const SKILL_MAX = 95;

// ---------- maç / lig sabitleri ----------
const MATCH_CD_MS = 45000;       // maçlar arası bekleme (yedek emniyet)
const DAY_LEN_MS = 45000;        //1 oyun günü =45 sn (maç/antrenman/toplama döngüsü)
const MATCH_DAY_MULT = 1.5;      // maç günü talep çarpanı
const TRAIN_DAY_DISCOUNT = 0.5;  // antrenman günü: ücret %50
const TRAIN_DAY_SKILL = 2;       // antrenman günü: +2 güç
const COLLECT_DAY_BONUS = 0.10;  // toplama günü: kasaya +%10
const SPONSOR_OFFER_CD_MS = 600000; // teklifler arası bekleme:10 dk (spam önleme)
const DAY_TYPES = ['mac', 'antrenman', 'toplama'];
// ---------- yatırım mağazası (stadyum / mağaza / otobüs) ----------
const ASSETS = {
  stadium: { name: 'STADYUM', base: 3600, growth: 1.75, max: 10 }, // fiyat ×4
  shop:    { name: 'MAĞAZA',  base: 2200, growth: 1.70, max: 10 },
  bus:     { name: 'OTOBÜS',  base: 3000, growth: 1.72, max: 10 }
};
const SEATS_STADIUM = 2200;       // stadyum seviyesi başına koltuk
const STADIUM_GATE_BONUS = 0.03;  // stadyum seviyesi başına +%3 gişe geliri
const SHOP_PER_LVL = 5;           // mağaza seviyesi başına ₺/dk merch geliri
const BUS_POWER = 0.015;          // otobüs seviyesi başına +%1,5 güç (deplasman formu)
const BUS_FATIGUE = 0.04;         // otobüs seviyesi başına -%4 maç yorgunluğu
const DAY_NAMES = { mac: 'MAÇ GÜNÜ', antrenman: 'ANTRENMAN GÜNÜ', toplama: 'TOPLAMA GÜNÜ' };
const SEASON_WEEKS = 9;          //10 takım → tek devre = 9 maç
const MIN_PLAYERS = 11;          // maç için ilk on bir (11 oyuncu / 11 mevki)
const FATIGUE_PLAY = 14;         // maç başına yorgunluk
const FATIGUE_RECOVER_H = 6;     // saatte yorgunluk düşüşü
const INJURY_BASE_MS = 150000;   // sakatlık: ~2.5-8 dk (idle hızı)
const MORALE_WIN = 8, MORALE_LOSS = -7, MORALE_DRAW = 1;
const SEATS_BASE = 3000, SEATS_SAHA = 3000; // stadyum = 3000 + saha*3000
const TIER_NAMES = ['Bölgesel Amatör', '3. Lig', '2. Lig', '1. Lig', 'Süper Lig'];
const TIER_DEMAND = [240, 420, 700, 1050, 1550]; // temel taraftar talebi
const TIER_PRIZE = [2500, 4500, 8000, 14000, 24000]; // şampiyon primi
const RIVAL_BASE = [420, 680, 1000, 1450, 2100];      // tier başına bot gücü
const RIVAL_GROWTH_WK = 0.015;   // haftalık bot güç artışı
const PROMOTION_SPOT = 3;        // ilk3 yükseltir, son3 düşürür
const YOUTH_MIN_KAMP = 3;        // altyapı için gerekli kamp seviyesi
const YOUTH_MS = 2 * 3600 * 1000 - 0; // temel:2 saat (kamp kısaltır)

const TACTICS = {
  hucum: { label: 'Hücum', atk: 1.18, def: 0.90, desc: 'Gol kovalar, boşluk verir' },
  dengeli: { label: 'Dengeli', atk: 1.0, def: 1.0, desc: 'Dengeli oyun planı' },
  defans: { label: 'Defans', atk: 0.88, def: 1.15, desc: 'Savunma prioritesi, kontratak' }
};

const RIVAL_NAMES = [
  'Anadolu FK', 'Yıldızspor', 'Kuzey İdmanyurdu', 'Demir Elspor', 'Vatan Gücü',
  'Ege Gençlerbirliği', 'Bozkırspor', 'Karadeniz FK', 'Doğu Gücü', 'Akdeniz SK',
  'Işıkspor', 'Orhangazi FK', 'Çelikspor', 'Deniz Feneri SK', 'Tayfa FK'
];

const SPONSOR_BRANDS = [
  'Yıldız Enerji', 'Marmara Tekstil', 'Boğaziçi Telekom', 'Anadolu Sigorta',
  'Kuzey Gıda', 'Ege Yapı', 'Demir Lojistik', 'Atlas Spor Giyim',
  'Pratik Market', 'Güneş Bankası', 'Trakya Makine', 'Ufuk Havayolları'
];

// ---------- taktik tahtası (formasyon) ----------
const UNLOCK_FORM_LVL = 2;        // taktik tahtası seviye2'de açılır
const FORMATIONS = {
  '4-4-2':   { atk: 1.00, def: 1.00, desc: 'Klasik dengeli düzen' },
  '4-3-3':   { atk: 1.14, def: 0.90, desc: 'Hücum ağırlıklı kanat oyunu' },
  '3-5-2':   { atk: 1.07, def: 1.02, desc: 'Orta saha hakimiyeti' },
  '5-3-2':   { atk: 0.88, def: 1.16, desc: 'Savunma duvarı + kontratak' },
  '4-2-3-1': { atk: 1.05, def: 1.06, desc: 'Modern denge düzeni' }
};
// Dizilişteki11 mevki (her formasyonda sıra: KL, DF..., OS..., FV...)
const LINEUP_SLOTS = {
  '4-4-2':   ['KL','DF','DF','DF','DF','OS','OS','OS','OS','FV','FV'],
  '4-3-3':   ['KL','DF','DF','DF','DF','OS','OS','OS','FV','FV','FV'],
  '3-5-2':   ['KL','DF','DF','DF','OS','OS','OS','OS','OS','FV','FV'],
  '5-3-2':   ['KL','DF','DF','DF','DF','DF','OS','OS','OS','FV','FV'],
  '4-2-3-1': ['KL','DF','DF','DF','DF','OS','OS','OS','OS','OS','FV']
};

const FORM_DOTS = {
  '4-4-2':   [[50],[18,38,62,82],[18,38,62,82],[36,64]],
  '4-3-3':   [[50],[18,38,62,82],[30,50,70],[20,50,80]],
  '3-5-2':   [[50],[28,50,72],[14,32,50,68,86],[38,62]],
  '5-3-2':   [[50],[10,30,50,70,90],[30,50,70],[38,62]],
  '4-2-3-1': [[50],[18,38,62,82],[36,64],[22,50,78],[50]]
};
const ROUND_NAMES = ['ÇEYREK FİNAL', 'YARI FİNAL', 'FİNAL'];
const TEAM_COLORS = ['#3fa34d', '#f4b942', '#00e5ff', '#ff2fd6', '#f5f5f0', '#c14b3a'];

const CONTRACTS = {
  maas: { label: 'Maaşlı', desc: 'Sabit saatlik maaş, gelirin tamamı tesisin' },
  yuzde: { label: 'Yüzdelik', desc: 'Maaş yok, gelirin %35\'i oyuncuya' },
  kiraci: { label: 'Kiracı', desc: 'Düşük maaş + gelirin %15\'i oyuncuya' }
};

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
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
function dayType(st) { return DAY_TYPES[((st.day || 1) - 1) % 3]; }
function isMatchDay(st) { return dayType(st) === 'mac'; }
function advanceDays(st, now) {
  if (!st.dayStartedAt) { st.dayStartedAt = now; st.day = st.day || 1; return 0; }
  let n = 0;
  while (now - st.dayStartedAt >= DAY_LEN_MS && n < 10000) {
    st.dayStartedAt += DAY_LEN_MS;
    st.day = (st.day || 1) + 1;
    n++;
  }
  return n;
}
function nextMatchDaySec(st, now) {
  const t = dayType(st);
  const left = Math.max(0, st.dayStartedAt + DAY_LEN_MS - now) / 1000;
  if (t === 'mac') return left;
  const daysAhead = t === 'antrenman' ? 2 : 1;
  return left + daysAhead * (DAY_LEN_MS / 1000);
}
function requireMatchDay(st, now) {
  if (isMatchDay(st)) return null;
  return 'Bugün ' + DAY_NAMES[dayType(st)] + ' — maç gününe ' + Math.ceil(nextMatchDaySec(st, now)) + ' sn var';
}

const FIRST = ['Emre', 'Kerem', 'Arda', 'Berk', 'Can', 'Deniz', 'Efe', 'Furkan', 'Görkem', 'Hakan', 'Kaan', 'Levent', 'Mert', 'Murat', 'Oğuz', 'Ozan', 'Serkan', 'Tolga', 'Umut', 'Volkan', 'Yusuf', 'Zeki', 'Barış', 'Cem', 'Doruk', 'Eren', 'Fatih', 'Güneş', 'İsmail', 'Onur'];
const LAST = ['Yılmaz', 'Kaya', 'Demir', 'Şahin', 'Çelik', 'Yıldız', 'Aydın', 'Öztürk', 'Arslan', 'Doğan', 'Kılıç', 'Aslan', 'Çetin', 'Kara', 'Koç', 'Kurt', 'Özdemir', 'Polat', 'Sönmez', 'Ateş', 'Bulut', 'Erdem', 'Tekin', 'Uçar'];
const POS = [
  { k: 'KL', n: 'Kaleci' },
  { k: 'DF', n: 'Defans' },
  { k: 'OS', n: 'Orta Saha' },
  { k: 'FV', n: 'Forvet' }
];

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
    migrate(st.users[k]);
    Persist.save(KEY, FILENAME, cache);
  } else {
    migrate(st.users[k]);
  }
  return st.users[k];
}

// ---------- admin: kullanıcının tesis ilerlemesini sıfırla ----------
function resetUser(username) {
  const k = String(username || '').trim().toLowerCase();
  if (!k) return { error: 'Kullanıcı adı gerekli' };
  const st = ensureLoaded();
  delete st.users[k];
  const fresh = getUser(k); // tertemiz yeni kayıt
  fresh.resetAt = Date.now();
  save();
  return { ok: true, username: k, resetAt: fresh.resetAt };
}

// ---------- göç (eski kayıtları yeni alanlarla tamamla) ----------
function migrate(st) {
  if (!st.sections) st.sections = { saha: 1, salon: 1, kamp: 1 };
  if (!Array.isArray(st.players)) st.players = [];
  if (!Array.isArray(st.candidates)) st.candidates = [];
  if (!st.ledger) st.ledger = [];
  if (!st.stats) st.stats = { matches: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0, seasons: 0, best: 0, prizes: 0 };
  if (!st.academy) st.academy = { lastYouth: Date.now() };
  if (!st.sponsor) st.sponsor = { active: null, offer: null, offerAt: 0 };
  if (!st.season) st.season = null;          // ilk erişimde kurulur
  if (!st.team) st.team = { name: 'SENİN TESİS', color: '#3fa34d' };
  if (!st.formation) st.formation = '4-4-2';
  if (st.cup === undefined) st.cup = null;
  if (!st.day) st.day = 1;
  if (!st.dayStartedAt) st.dayStartedAt = Date.now();
  if (!st.assets) st.assets = { stadium: 1, shop: 0, bus: 1 }; // mağaza kapalı başlar
  if (st.stats.cups == null) st.stats.cups = 0;
  if (st.tactic == null) st.tactic = 'dengeli';
  if (!Array.isArray(st.xi) || st.xi.length !== 11) autoXi(st);
  if (st.pendingMatch === undefined) st.pendingMatch = null;
  if (st.resetAt == null) st.resetAt = 0;
  if (st.ticketPrice == null) st.ticketPrice = 15;
  if (st.matchReadyAt == null) st.matchReadyAt = 0;
  if (st.streak == null) st.streak = 0;
  if (st.bestStreak == null) st.bestStreak = 0;
  if (st.seasonNo == null) st.seasonNo = 1;
  if (st.tier == null) st.tier = 0;
  // oyuncu alanları
  const rng = mulberry32(hashStr('mig-' + st.created));
  st.players.forEach((p) => {
    if (p.age == null) p.age = 18 + Math.floor(rng() * 13);        // 18-30
    if (p.fatigue == null) p.fatigue = 0;
    if (p.morale == null) p.morale = 70;
    if (p.injuryUntil == null) p.injuryUntil = 0;
    if (p.youth == null) p.youth = false;
  });
}

// ---------- türetilmiş değerler ----------
function offlineCapSec(st) { return Math.min(12, 3 + st.sections.kamp) * 3600; }
function capacity(st) { return CAP_BASE + Math.floor(st.sections.kamp / 2); }
function seats(st) {
  return SEATS_BASE + st.sections.saha * SEATS_SAHA + (st.assets.stadium || 1) * SEATS_STADIUM;
}
function assetCost(st, key) {
  const a = ASSETS[key];
  const lvl = (st.assets && st.assets[key]) || 0;
  return Math.round(a.base * Math.pow(a.growth, lvl));
}
function merchPerMin(st) {
  const lvl = (st.assets && st.assets.shop) || 0;
  if (lvl <= 0) return 0;
  const base = lvl * SHOP_PER_LVL * (1 + (st.sections.saha - 1) * 0.05);
  return isMatchDay(st) ? base * 2 : base; // maç günü kalabalık forma alır
}
function busFatigueFactor(st) {
  return 1 - Math.min(0.6, ((st.assets && st.assets.bus) || 1) * BUS_FATIGUE);
}
function secCost(section, lvl) {
  const base = { saha: 1400, salon: 1200, kamp: 1800 }[section]; // fiyat ×4 (para kolay)
  return Math.round(base * Math.pow(1.7, lvl - 1));
}
function levelInfo(st) {
  let lvl = 1, spent = 0, need = LEVEL_STEP;
  while (lvl < MAX_LEVEL && st.invested >= spent + need) {
    spent += need; lvl++; need = Math.round(need * LVL_GROW);
  }
  return { lvl: lvl, nextAt: spent + need };
}
function levelOf(st) { return levelInfo(st).lvl; }
function trainCost(st) { return TRAIN_BASE + levelOf(st) * TRAIN_LVL_K; }
function powerOf(st) {
  return Math.round((levelOf(st) * 50
    + st.players.reduce((s, p) => s + p.skill, 0)
    + (st.sections.saha + st.sections.salon + st.sections.kamp) * 10)
    * (1 + ((st.assets && st.assets.bus) || 1) * BUS_POWER)); // deplasman formu: otobüs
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

// ---------- finans defteri ----------
function ledger(st, kind, amount, note) {
  st.ledger.unshift({ t: Date.now(), kind: kind, amount: Math.round(amount), note: note || '' });
  if (st.ledger.length > 30) st.ledger.length = 30;
}

// ---------- aradaki süreyi işle ----------
function settle(st, now) {
  advanceDays(st, now); // gün döngüsü her zaman ilerler
  const elapsed = Math.max(0, (now - (st.lastTick || now)) / 1000);
  if (elapsed < 1) return { seconds: 0, gross: 0, salary: 0, share: 0, net: 0 };
  const T = Math.min(elapsed, offlineCapSec(st));
  // form bozulması (aradan geçen tam süre kadar)
  const decay = FORM_DECAY_H * (1 - SALON_FORM_PERC * (st.sections.salon - 1)) * (elapsed / 3600);
  // yorgunluk dinlenmesi + sakatlık iyileşmesi + moral dengeleme
  const rec = FATIGUE_RECOVER_H * (elapsed / 3600);
  st.players.forEach((p) => {
    p.form = Math.max(0, Math.round((p.form - decay) * 10) / 10);
    p.fatigue = Math.max(0, Math.round((p.fatigue - rec) * 10) / 10);
    if (p.injuryUntil && now >= p.injuryUntil) p.injuryUntil = 0;
    // moral yavaşça 70'e yaklaşır
    const drift = 1.2 * (elapsed / 3600);
    p.morale = clamp(p.morale + (p.morale < 70 ? drift : -drift), 30, 100);
  });
  const ipm = incomePerMin(st);
  const gross = ipm * (T / 60);
  const merch = merchPerMin(st) * (T / 60); // mağaza satışı (ayrı kalem)
  const salary = fixedSalPerH(st) * (T / 3600);
  const share = (ipm * 60) * shareWeight(st) * (T / 3600);
  const net = Math.max(0, gross + merch - salary - share);
  st.pending += net;
  st.lastTick = now;
  // altyapı: kamp yeterliyse genç yetenek yetişir
  youthCheck(st, now);
  // sponsor teklif tazeleme
  sponsorCheck(st, now);
  return { seconds: T, gross, merch, salary, share, net };
}

// ---------- altyapı (altyapıdan yetişen genç) ----------
function youthIntervalMs(st) {
  // kamp seviyesi arttıkça daha sık:2 sa → kamp10'da ~50 dk
  return Math.max(0.8 * 3600 * 1000, YOUTH_MS - st.sections.kamp * 4.8 * 60 * 1000);
}
function youthCheck(st, now) {
  if (st.sections.kamp < YOUTH_MIN_KAMP) return;
  if (now - (st.academy.lastYouth || 0) < youthIntervalMs(st)) return;
  st.academy.lastYouth = now;
  // genç yetenek: düşük bonservis, yaş17-19, potansiyelli
  const rng = mulberry32(hashStr('youth-' + st.created + '-' + Math.floor(now / 60000)));
  const pos = POS[Math.floor(rng() * POS.length)];
  const name = FIRST[Math.floor(rng() * FIRST.length)] + ' ' + LAST[Math.floor(rng() * LAST.length)];
  const skill = Math.round(38 + levelOf(st) * 1.2 + st.tier * 3 + rng() * 14);
  const youth = {
    id: 'y' + now.toString(36),
    name: name, pos: pos.k, posName: pos.n,
    skill: clamp(skill, 30, 62),
    fee: Math.round(skill * FEE_K * 0.45), // %55 indirim
    youth: true, age: 17 + Math.floor(rng() * 3),
    note: 'Altyapıdan yetişti'
  };
  st.candidates.push(youth);
  if (st.candidates.length > 4) st.candidates.splice(3, 1); // en fazla1 altyapı slotu
  ledger(st, 'youth', 0, name + ' altyapıdan yetişti');
}

// ---------- sponsor ----------
function sponsorCheck(st, now) {
  // eski kayıtlarda zaman aşımı vardı; yenilerde süre maç sayısına bağlı
  if (st.sponsor.active && st.sponsor.active.endsAt && now >= st.sponsor.active.endsAt) {
    st.sponsor.active = null;
  }
  // teklif sıklığı: ilk teklif hemen, sonrakiler10 dakika arayla
  const offerCd = st.sponsor.offerAt ? SPONSOR_OFFER_CD_MS : 90000;
  if (!st.sponsor.active && !st.sponsor.offer && now - (st.sponsor.offerAt || 0) > offerCd) {
    const rng = mulberry32(hashStr('sp-' + st.created + '-' + Math.floor(now / 300000)));
    const power = powerOf(st);
    const weekly = Math.round((140 + power * 0.30) * (1 + st.tier * 0.45) * (0.85 + rng() * 0.5) / 10) * 10;
    st.sponsor.offer = {
      id: 'sp' + Math.floor(rng() * 1e9).toString(36),
      brand: SPONSOR_BRANDS[Math.floor(rng() * SPONSOR_BRANDS.length)],
      weekly: weekly,
      weeks: 4,
      req: st.tier >= 3 ? 'Süper Lig kulübüne özel teklif' : 'Güç ' + Math.round(power) + ' ve üzeri kulüpler için'
    };
    st.sponsor.offerAt = now;
  }
}

// ---------- sezon / lig ----------
function ensureSeason(st, now) {
  if (st.season && st.season.week < SEASON_WEEKS) return st.season;
  if (st.season && st.season.week >= SEASON_WEEKS && !st.season.finished) {
    finishSeason(st, now); // normalde playMatch kapatır; güvenlik
    return st.season;
  }
  // yeni sezon kur
  const rng = mulberry32(hashStr('season-' + st.created + '-' + st.seasonNo));
  const myPower = powerOf(st);
  const base = RIVAL_BASE[st.tier];
  const used = {};
  const rivals = [];
  const pool = RIVAL_NAMES.slice();
  for (let i = 0; i < SEASON_WEEKS; i++) {
    let idx = Math.floor(rng() * pool.length);
    let name = pool.splice(idx, 1)[0];
    used[name] = 1;
    rivals.push({
      id: 'r' + i,
      name: name,
      power: Math.round(base * (0.82 + rng() * 0.40) * (1 + 0.06 * (st.seasonNo - 1)))
    });
  }
  const table = {};
  table.me = { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 };
  rivals.forEach((r) => { table[r.id] = { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }; });
  st.season = {
    no: st.seasonNo, tier: st.tier, week: 0,
    rivals: rivals, table: table, results: [],
    finished: false, powerAtStart: myPower
  };
  st.cup = null; // yeni sezon → yeni kupa
  return st.season;
}

function sortTable(season, myName) {
  const rows = [];
  rows.push({ id: 'me', name: myName || 'SENİN TESİS', t: season.table.me });
  season.rivals.forEach((r) => rows.push({ id: r.id, name: r.name, t: season.table[r.id] }));
  rows.sort((a, b) => (b.t.pts - a.t.pts) || ((b.t.gf - b.t.ga) - (a.t.gf - a.t.ga)) || (b.t.gf - a.t.gf));
  return rows;
}

function applyResult(table, hg, ag) {
  table.p += 1; table.gf += hg; table.ga += ag;
  if (hg > ag) { table.w += 1; table.pts += 3; }
  else if (hg === ag) { table.d += 1; table.pts += 1; }
  else { table.l += 1; }
}

// diğer4 maç (botlar arası) — tabloyu gerçekçi tutar
function simBotWeek(season, weekNo, rng) {
  const ids = season.rivals.map((r) => r.id);
  // basit fikstür: hafta i için çiftleştirme (round-robin)
  const pairs = roundRobinPairs(ids, weekNo);
  const out = [];
  pairs.forEach(([a, b]) => {
    const pa = season.rivals.find((r) => r.id === a).power * (1 + RIVAL_GROWTH_WK * weekNo);
    const pb = season.rivals.find((r) => r.id === b).power * (1 + RIVAL_GROWTH_WK * weekNo);
    // lig kızışsın: güç farkı %62'ye sıkıştırılır → beraberlik + sürpriz artar
    const share = 0.5 + (pa / (pa + pb) - 0.5) * 0.62;
    const ga = poisson(1.35 * share * 2 * 0.75, rng);
    const gb = poisson(1.35 * (1 - share) * 2 * 0.75, rng);
    applyResult(season.table[a], ga, gb);
    applyResult(season.table[b], gb, ga);
    out.push({ home: a, away: b, hg: ga, ag: gb });
  });
  return out;
}

function roundRobinPairs(ids, weekNo) {
  //9 bot: çember (circle) yöntemi — her hafta farklı eşleşme, herkes bir kez karşılaşır
  const n = ids.length;
  const rot = ((weekNo % (n - 1)) + (n - 1)) % (n - 1);
  const rotated = [ids[0], ...ids.slice(1 + rot), ...ids.slice(1, 1 + rot)];
  const pairs = [];
  for (let i = 0; i < Math.floor(n / 2); i++) pairs.push([rotated[i], rotated[n - 1 - i]]);
  return pairs;
}

function poisson(lambda, rng) {
  const L = Math.exp(-lambda);
  let k = 0, p = 1;
  do { k++; p *= rng(); } while (p > L && k < 8);
  return k - 1;
}

// ---------- Şampiyonlar Kupası (8'li eleme) ----------
function ensureCup(st, now) {
  if (st.cup) return st.cup;
  const season = ensureSeason(st, now);
  const entries = [{ id: 'me', name: st.team.name, power: powerOf(st) }];
  season.rivals.slice().sort((a, b) => b.power - a.power).slice(0, 7)
    .forEach((r) => entries.push({ id: r.id, name: r.name, power: r.power }));
  entries.sort((a, b) => b.power - a.power);
  const pairs = [];
  for (let i = 0; i < 4; i++) {
    pairs.push({ a: entries[i].id, b: entries[7 - i].id, hg: null, ag: null, winner: null, pens: null });
  }
  st.cup = { round: 0, rounds: [pairs], entries: entries, alive: true, champion: false, created: now };
  return st.cup;
}
function cupEntry(cup, id) {
  if (id === 'me') return cup.entries.find((e) => e.id === 'me') || { id: 'me', name: 'SENİN TESİS', power: 0 };
  return cup.entries.find((e) => e.id === id) || { id: id, name: id, power: 500 };
}
function myCupPair(cup) {
  if (cup.round >= cup.rounds.length) return null;
  return cup.rounds[cup.round].find((p) => p.a === 'me' || p.b === 'me') || null;
}
function cupView(st) {
  const cup = st.cup;
  if (!cup) return null;
  const pair = myCupPair(cup);
  const oppId = pair ? (pair.a === 'me' ? pair.b : pair.a) : null;
  return {
    alive: cup.alive, champion: cup.champion,
    out: !cup.alive && !cup.champion,
    round: cup.round, roundName: cup.round < 3 ? ROUND_NAMES[cup.round] : 'ŞAMPİYON',
    opp: oppId ? { id: oppId, name: cupEntry(cup, oppId).name, power: cupEntry(cup, oppId).power } : null,
    played: pair ? pair.winner != null : false,
    myResult: pair && pair.winner != null ? { hg: pair.hg, ag: pair.ag, winner: pair.winner, pens: pair.pens } : null,
    brackets: cup.rounds.map((r) => r.map((pr) => ({
      a: cupEntry(cup, pr.a).name, b: cupEntry(cup, pr.b).name,
      hg: pr.hg, ag: pr.ag, winner: pr.winner, pens: pr.pens
    }))),
    trophies: st.stats.cups
  };
}

function finishSeason(st, now) {
  const season = st.season;
  season.finished = true;
  const rows = sortTable(season, st.team && st.team.name);
  const myIdx = rows.findIndex((r) => r.id === 'me');
  const pos = myIdx + 1;
  const tierIdx = season.tier;
  // prim: şampiyon TIER_PRIZE, diğerleri kademeli
  let prize = Math.round(TIER_PRIZE[tierIdx] * [1, 0.55, 0.35, 0.2, 0.14, 0.1, 0.07, 0.05, 0.03, 0.02][pos - 1]);
  st.money += prize;
  st.totalEarned += prize;
  st.stats.prizes += prize;
  st.stats.seasons += 1;
  st.stats.best = Math.min(st.stats.best || 99, pos);
  ledger(st, 'prize', prize, 'Sezon ' + pos + '. sıra primi');
  // yükselme / düşme
  let tierChange = 0;
  if (pos <= PROMOTION_SPOT && st.tier < TIER_NAMES.length - 1) { st.tier += 1; tierChange = 1; }
  else if (pos > SEASON_WEEKS - PROMOTION_SPOT && st.tier > 0) { st.tier -= 1; tierChange = -1; }
  st.seasonNo += 1;
  st.season.finalPos = pos;
  st.season.prize = prize;
  st.season.tierChange = tierChange;
  return { pos, prize, tierChange };
}

// ---------- maç simülasyonu ----------
// ---------- İLK ON BİR (11 oyuncu / 11 mevki) ----------
function lineupSlots(st) { return LINEUP_SLOTS[st.formation] || LINEUP_SLOTS['4-4-2']; }

function autoXi(st) {
  const slots = lineupSlots(st);
  st.xi = new Array(11).fill(null);
  const used = {};
  slots.forEach((slotPos, i) => {
    let best = null, bestScore = -1e9;
    st.players.forEach((p) => {
      if (used[p.id]) return;
      let s = p.skill;
      if (p.pos === slotPos) s += 1000;
      else if (slotPos === 'KL') s -= 600;   // kaleci olmayanı kaleciye koyma (son çare)
      else if (p.pos !== 'KL') s += 250;     // saha oyuncusu uyumu
      if (s > bestScore) { bestScore = s; best = p; }
    });
    if (best) { st.xi[i] = best.id; used[best.id] = 1; }
  });
}

function fillEmptyXi(st) {
  const slots = lineupSlots(st);
  if (!Array.isArray(st.xi) || st.xi.length !== 11) { autoXi(st); return; }
  const byId = {};
  st.players.forEach((p) => { byId[p.id] = p; });
  const used = {};
  for (let i = 0; i < 11; i++) {
    if (st.xi[i] && !byId[st.xi[i]]) st.xi[i] = null; // kadrodan çıkmış
    if (st.xi[i]) used[st.xi[i]] = 1;
  }
  for (let i = 0; i < 11; i++) {
    if (st.xi[i]) continue;
    let best = null, bestScore = -1e9;
    st.players.forEach((p) => {
      if (used[p.id]) return;
      let s = p.skill;
      if (p.pos === slots[i]) s += 1000;
      else if (slots[i] === 'KL') s -= 600;
      else if (p.pos !== 'KL') s += 250;
      if (s > bestScore) { bestScore = s; best = p; }
    });
    if (best) { st.xi[i] = best.id; used[best.id] = 1; }
  }
}

function validateXi(st, now) {
  const slots = lineupSlots(st);
  if (!Array.isArray(st.xi) || st.xi.length !== 11) return 'İlk on bir kurulmadı — TAKIMIM sekmesinden diz';
  const byId = {};
  st.players.forEach((p) => { byId[p.id] = p; });
  const used = {};
  for (let i = 0; i < 11; i++) {
    const id = st.xi[i];
    if (!id) return 'İlk on bir eksik (' + slots[i] + ' boş) — TAKIMIM sekmesinden diz';
    const p = byId[id];
    if (!p) return 'Kadroda olmayan oyuncu ilk on birde — TAKIMIM sekmesinden düzelt';
    if (used[id]) return 'Aynı oyuncu iki mevkide — TAKIMIM sekmesinden düzelt';
    used[id] = 1;
    if (p.injuryUntil > now) return p.name + ' sakat — TAKIMIM sekmesinden değiştir';
  }
  const gk = byId[st.xi[0]];
  if (!gk || gk.pos !== 'KL') return 'Kaleci mevkisine gerçek bir kaleci koy — TAKIMIM sekmesinden diz';
  return null;
}

function squadPower(st, tactic, opts) {
  const tac = TACTICS[tactic] || TACTICS.dengeli;
  // güç SAHADAKİ ilk on birden gelir (11 oyuncu / 11 mevki)
  const slots = lineupSlots(st);
  const byId = {};
  st.players.forEach((p) => { byId[p.id] = p; });
  const used = {};
  let atk = 0, def = 0, hasGK = false, onPitch = 0;
  for (let i = 0; i < 11; i++) {
    const id = Array.isArray(st.xi) ? st.xi[i] : null;
    const p = id ? byId[id] : null;
    if (!p || used[p.id] || p.injuryUntil > (opts && opts.now)) continue;
    used[p.id] = 1;
    onPitch++;
    const mm = p.pos === slots[i] ? 1 : 0.9; // mevki uyumsuzluğu hafif ceza
    const eff = p.skill * (0.55 + 0.45 * p.form / 100)
      * (1 - clamp(p.fatigue, 0, 90) / 250)
      * (0.90 + 0.10 * clamp(p.morale, 30, 100) / 100) * mm;
    if (slots[i] === 'KL') { hasGK = true; def += eff * 1.5; }
    else if (slots[i] === 'DF') def += eff * 1.2;
    else if (slots[i] === 'OS') { atk += eff * 0.9; def += eff * 0.5; }
    else { atk += eff * 1.3; def += eff * 0.25; }
  }
  if (!hasGK && onPitch) def *= 0.82; // kalecisiz oyun cezası
  const f = FORMATIONS[st.formation] || FORMATIONS['4-4-2'];
  const secBonus = (1 + (st.sections.saha - 1) * 0.02 + (st.sections.salon - 1) * 0.01)
    * (1 + ((st.assets && st.assets.bus) || 1) * BUS_POWER); // otobüs = deplasman formu
  return {
    atk: atk * tac.atk * f.atk * secBonus, def: def * tac.def * f.def * secBonus,
    hasGK: hasGK, fitCount: onPitch, tac: tac, form: f
  };
}

function demandAt(st, price) {
  const season = st.season;
  const tier = season ? season.tier : st.tier;
  const pts = season ? season.table.me.pts : 0;
  let base = TIER_DEMAND[tier];
  if (isMatchDay(st)) base = Math.round(base * MATCH_DAY_MULT); // maç günü taraftar akını
  const powerF = 1 + powerOf(st) / 4000;
  const formF = 1 + pts / 180;
  const elasticity = clamp(1 - (price - 10) / 80, 0.25, 1.15); //10₺ tam talep, artan fiyat düşürür
  return Math.round(base * powerF * formF * elasticity);
}

function ticketIncome(st, price) {
  const cap = seats(st);
  const dem = demandAt(st, price);
  const fans = Math.min(cap, dem);
  const stadiumBonus = 1 + ((st.assets && st.assets.stadium) || 1) * STADIUM_GATE_BONUS;
  return { fans: fans, gross: Math.round(fans * price * stadiumBonus), cap: cap, demand: dem };
}

// dakika bazlı olay üretimi (sunucu anlatımı)
function simMatch(st, season, rival, rng, now, opts) {
  opts = opts || {};
  const half = opts.half || 0; // 0 = tam maç, 1 = ilk yarı, 2 = ikinci yarı
  const carry = opts.carry || { hg: 0, ag: 0, events: [] };
  const shout = opts.shout || null; // maç içi emir: attack | press | lock

  const my = squadPower(st, st.tactic, { now: now });
  const oppBase = rival.power * (1 + RIVAL_GROWTH_WK * season.week) * (0.92 + rng() * 0.16);
  // --- SÜRPRİZ KAOSU: her maç iki taraf da ~±%25 oynar; zayıf takım yenebilir ---
  const chaosMe = 0.78 + rng() * 0.46;
  const chaosOpp = 0.78 + rng() * 0.46;
  const myScore = (my.atk + my.def) * chaosMe;
  const oppScore = oppBase * 1.9 * chaosOpp;
  const myShare = myScore / (myScore + oppScore);
  let xgMe = clamp(1.55 * myShare * (my.atk / Math.max(1, my.atk + my.def) * 1.6 + 0.55), 0.25, 3.6);
  let xgOpp = clamp(1.55 * (1 - myShare) * 1.1, 0.15, 3.2);
  // --- BERABERLİK BANDI: beklenen golleri birbirine yaklaştır (lig kızışır) ---
  const xm = xgMe, xo = xgOpp;
  xgMe = xm * 0.62 + xo * 0.38;
  xgOpp = xo * 0.62 + xm * 0.38;
  // --- MAÇ İÇİ EMİR (2. yarı) ---
  if (shout === 'attack') { xgMe *= 1.30; xgOpp *= 1.15; }
  else if (shout === 'press') { xgMe *= 1.08; xgOpp *= 0.90; }
  else if (shout === 'lock') { xgMe *= 0.85; xgOpp *= 0.75; }

  const mFrom = half === 2 ? 46 : 1;
  const mTo = half === 1 ? 45 : 90;

  let hg = carry.hg, ag = carry.ag;
  const events = (carry.events || []).slice();
  const fit = st.players.filter((p) => !(p.injuryUntil > now));
  const scorerPool = fit.filter((p) => p.pos !== 'KL');
  const goalMinutes = [];
  for (let m = mFrom; m <= mTo; m++) {
    if (rng() < xgMe / 90) goalMinutes.push({ min: m, side: 'me' });
    if (rng() < xgOpp / 90) goalMinutes.push({ min: m, side: 'opp' });
  }
  goalMinutes.sort((a, b) => a.min - b.min);
  goalMinutes.forEach((g) => {
    if (g.side === 'me') hg++; else ag++;
    let scorer = 'Takım';
    if (g.side === 'me' && scorerPool.length) {
      const w = scorerPool.map((p) => (p.pos === 'FV' ? 4 : p.pos === 'OS' ? 2.2 : p.pos === 'DF' ? 1 : 0.2) * (0.5 + p.skill / 100));
      const tot = w.reduce((s, x) => s + x, 0);
      let r = rng() * tot;
      for (let i = 0; i < scorerPool.length; i++) { r -= w[i]; if (r <= 0) { scorer = scorerPool[i].name; break; } }
    }
    events.push({
      min: g.min, type: 'goal', side: g.side,
      text: (g.side === 'me'
        ? hg + '-' + ag + ' — GOL! ' + scorer + ' ağları havalandırdı!'
        : hg + '-' + ag + ' — ' + rival.name + ' golü buldu.')
    });
  });
  // tatlı olaylar (kaçırılan fırsatlar, kurtarışlar)
  const flavor = [
    { type: 'chance', text: 'fırsatı değerlendiremedi' },
    { type: 'save', text: 'kaleci gole izin vermedi' },
    { type: 'corner', text: 'korner kazandı' },
    { type: 'foul', text: 'sert müdahale, faul' }
  ];
  const nFlavor = (half === 0 ? 6 : 3) + Math.floor(rng() * (half === 0 ? 4 : 3));
  for (let i = 0; i < nFlavor; i++) {
    const f = flavor[Math.floor(rng() * flavor.length)];
    const mine = rng() < 0.5;
    const who = mine && scorerPool.length ? scorerPool[Math.floor(rng() * scorerPool.length)].name : (mine ? 'Takım' : rival.name);
    events.push({
      min: mFrom + Math.floor(rng() * (mTo - mFrom + 1)), type: f.type, side: mine ? 'me' : 'opp',
      text: who + ' ' + f.text
    });
  }
  events.sort((a, b) => a.min - b.min);
  return { hg, ag, events, my, oppPower: Math.round(oppBase) };
}

// ---------- adaylar ----------
function genCandidates(st, seedKey) {
  const rng = mulberry32(hashStr('tesis-' + seedKey + '-' + Math.floor(Date.now() / 60000)));
  const used = {};
  st.candidates = [];
  const count = 3;
  for (let i = 0; i < count; i++) {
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
  advanceDays(st, now); // gün döngüsü her zaman güncel
  fillEmptyXi(st);      // ilk on biri boşlukları kadar tamamla
  const lvl = levelOf(st);
  const season = ensureSeason(st, now);
  ensureCup(st, now);
  const rows = sortTable(season, st.team && st.team.name);
  const myIdx = rows.findIndex((r) => r.id === 'me');
  const nextRival = season.week < SEASON_WEEKS
    ? season.rivals[season.week % season.rivals.length] : null;
  const tt = ticketIncome(st, st.ticketPrice);
  const injuryCount = st.players.filter((p) => p.injuryUntil > now).length;

  return {
    money: Math.round(st.money),
    pending: Math.round(st.pending),
    sections: { saha: st.sections.saha, salon: st.sections.salon, kamp: st.sections.kamp },
    players: st.players.map((p) => ({
      id: p.id, name: p.name, pos: p.pos, posName: p.posName,
      skill: p.skill, form: Math.round(p.form), contract: p.contract,
      age: p.age, fatigue: Math.round(p.fatigue), morale: Math.round(p.morale),
      injurySec: p.injuryUntil > now ? Math.ceil((p.injuryUntil - now) / 1000) : 0,
      youth: !!p.youth
    })),
    level: lvl,
    power: powerOf(st),
    capacity: capacity(st),
    seats: seats(st),
    incomePerMin: Math.round(incomePerMin(st) * 10) / 10,
    salaryPerHour: Math.round(fixedSalPerH(st) * 10) / 10,
    shareRate: Math.round(shareWeight(st) * 1000) / 1000,
    trainCost: trainCost(st),
    offlineCapH: offlineCapSec(st) / 3600,
    nextLevelAt: levelInfo(st).nextAt,
    invested: Math.round(st.invested),
    totalEarned: Math.round(st.totalEarned),
    hired: st.hired, trains: st.trains, collects: st.collects,
    lastTrain: st.lastTrain || 0,
    lastRefresh: st.lastRefresh || 0,
    maxSec: MAX_SEC,
    contracts: CONTRACTS,
    // ---- maç / lig ----
    tactic: st.tactic,
    tactics: TACTICS,
    ticket: {
      price: st.ticketPrice,
      fans: tt.fans, gross: tt.gross, cap: tt.cap, demand: tt.demand,
      optimum: optimumPrice(st)
    },
    matchReadyAt: st.matchReadyAt || 0,
    matchCdSec: Math.ceil(MATCH_CD_MS / 1000),
    xi: lineupSlots(st).map((pos, i) => {
      const id = Array.isArray(st.xi) ? st.xi[i] : null;
      const p = id ? st.players.find((x) => x.id === id) : null;
      return {
        pos: pos,
        player: p ? {
          id: p.id, name: p.name, pos: p.pos, skill: p.skill,
          form: Math.round(p.form), fatigue: Math.round(p.fatigue), morale: Math.round(p.morale),
          injured: p.injuryUntil > now
        } : null
      };
    }),
    xiReady: validateXi(st, now) === null,
    xiError: validateXi(st, now),
    pendingMatch: st.pendingMatch ? {
      opp: st.pendingMatch.rivalName, hg: st.pendingMatch.hg, ag: st.pendingMatch.ag,
      week: st.pendingMatch.week + 1, events: st.pendingMatch.events,
      oppPower: st.pendingMatch.oppPower, tactic: st.pendingMatch.tactic
    } : null,
    resetAt: st.resetAt || 0,
    season: {
      no: season.no, tier: season.tier, tierName: TIER_NAMES[season.tier],
      week: season.week, weeks: SEASON_WEEKS,
      finished: !!season.finished, finalPos: season.finalPos || null,
      prize: season.prize || 0, tierChange: season.tierChange || 0,
      rows: rows.map((r, i) => ({
        pos: i + 1, id: r.id, name: r.name, me: r.id === 'me', t: r.t,
        power: r.id === 'me' ? powerOf(st) : (season.rivals.find((x) => x.id === r.id) || {}).power || 0
      })),
      myPos: myIdx + 1,
      next: nextRival ? { id: nextRival.id, name: nextRival.name, power: nextRival.power } : null,
      results: season.results.slice(-5)
    },
    streak: st.streak, bestStreak: st.bestStreak,
    stats: st.stats,
    sponsor: {
      active: st.sponsor.active,
      offer: st.sponsor.offer
    },
    academy: {
      unlocked: st.sections.kamp >= YOUTH_MIN_KAMP,
      intervalMin: Math.round(youthIntervalMs(st) / 60000),
      progress: academyProgress(st, now)
    },
    ledger: st.ledger.slice(0, 12),
    team: st.team,
    day: (function () {
      const dt = dayType(st);
      const leftMs = Math.max(0, st.dayStartedAt + DAY_LEN_MS - now);
      const nextT = DAY_TYPES[(DAY_TYPES.indexOf(dt) + 1) % 3];
      return {
        no: st.day || 1, type: dt, name: DAY_NAMES[dt],
        nextName: DAY_NAMES[nextT],
        leftMs: leftMs, dayLen: DAY_LEN_MS,
        progress: Math.round((1 - leftMs / DAY_LEN_MS) * 1000) / 1000,
        matchDay: dt === 'mac',
        nextMatchInSec: Math.ceil(nextMatchDaySec(st, now))
      };
    })(),
    dayEffects: {
      trainDiscount: TRAIN_DAY_DISCOUNT, trainSkill: TRAIN_DAY_SKILL,
      collectBonus: COLLECT_DAY_BONUS, matchDemand: MATCH_DAY_MULT
    },
    assets: {
      stadium: {
        lvl: (st.assets && st.assets.stadium) || 1, cost: assetCost(st, 'stadium'), max: ASSETS.stadium.max,
        seats: seats(st), bonus: '+' + Math.round(((st.assets && st.assets.stadium) || 1) * STADIUM_GATE_BONUS * 100) + '% gişe'
      },
      shop: {
        lvl: (st.assets && st.assets.shop) || 0, cost: assetCost(st, 'shop'), max: ASSETS.shop.max,
        perMin: Math.round(merchPerMin(st) * 10) / 10,
        bonus: merchPerMin(st) > 0 ? Math.round(merchPerMin(st) * 10) / 10 + ' ₺/dk satış' : 'Kapalı — ilk seviyeyi aç'
      },
      bus: {
        lvl: (st.assets && st.assets.bus) || 1, cost: assetCost(st, 'bus'), max: ASSETS.bus.max,
        bonus: '+' + (Math.round(((st.assets && st.assets.bus) || 1) * BUS_POWER * 1000) / 10) + '% güç · -%'
          + Math.round(Math.min(60, ((st.assets && st.assets.bus) || 1) * BUS_FATIGUE * 100)) + '% yorgunluk'
      }
    },
    merchPerMin: Math.round(merchPerMin(st) * 10) / 10,
    formation: st.formation,
    formations: FORMATIONS,
    formDots: FORM_DOTS,
    formationUnlockLvl: UNLOCK_FORM_LVL,
    cup: cupView(st),
    injuryCount: injuryCount,
    now: now
  };
}

function academyProgress(st, now) {
  if (st.sections.kamp < YOUTH_MIN_KAMP) return 0;
  const iv = youthIntervalMs(st);
  const el = now - (st.academy.lastYouth || 0);
  return Math.round(clamp(el / iv, 0, 1) * 100);
}

function optimumPrice(st) {
  // basit tarama:5-60₺ arası gelir maksimumu
  let best = 15, bestG = -1;
  for (let p = 5; p <= 60; p += 5) {
    const g = ticketIncome(st, p).gross;
    if (g > bestG) { bestG = g; best = p; }
  }
  return best;
}

// ---------- aksiyonlar ----------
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
    const fee = c.youth ? c.fee : c.skill * FEE_K;
    if (st.money < fee) return { error: 'Kasa yetersiz (bonservis: ' + fee + ' ₺)' };
    st.money -= fee;
    st.invested += fee;
    st.hired += 1;
    ledger(st, 'hire', -fee, c.name + ' bonservisi');
    st.players.push({
      id: 'p' + now.toString(36) + Math.floor(Math.random() * 1e4).toString(36),
      name: c.name, pos: c.pos, posName: c.posName,
      skill: c.skill, form: FORM_START, contract: contract, signedAt: now,
      age: c.age != null ? c.age : 18 + Math.floor(Math.random() * 13),
      fatigue: 0, morale: 70, injuryUntil: 0, youth: !!c.youth
    });
    st.candidates.splice(slot, 1);
    fillEmptyXi(st);
    if (st.candidates.length < 3) genCandidates(st, username + '-' + st.hired);
    save();
    return { ok: true, result: { hired: c.name, fee: fee, contract: contract, youth: !!c.youth } };
  }

  if (action === 'fire') {
    const id = String(body.playerId || '');
    const i = st.players.findIndex((p) => p.id === id);
    if (i < 0) return { error: 'Oyuncu bulunamadı' };
    const p = st.players[i];
    st.players.splice(i, 1);
    ledger(st, 'fire', 0, p.name + ' takımdan ayrıldı');
    save();
    return { ok: true, result: { released: p.name } };
  }

  if (action === 'train') {
    const id = String(body.playerId || '');
    const p = st.players.find((x) => x.id === id);
    if (!p) return { error: 'Oyuncu bulunamadı' };
    if (now - (st.lastTrain || 0) < TRAIN_CD_MS) return { error: 'Antrenman ara veriyor, biraz bekle' };
    if (p.skill >= SKILL_MAX) return { error: 'Bu oyuncu artık zirvede (95)' };
    const trainDay = dayType(st) === 'antrenman';
    const cost = trainDay ? Math.round(trainCost(st) * TRAIN_DAY_DISCOUNT) : trainCost(st);
    if (st.money < cost) return { error: 'Kasa yetersiz (antrenman: ' + cost + ' ₺)' };
    st.money -= cost;
    st.invested += cost;
    st.trains += 1;
    st.lastTrain = now;
    const gain = (trainDay && p.skill + TRAIN_DAY_SKILL <= SKILL_MAX) ? TRAIN_DAY_SKILL : 1;
    p.skill = Math.min(SKILL_MAX, p.skill + gain);
    p.form = Math.min(100, Math.round((p.form + (trainDay ? 18 : 12)) * 10) / 10);
    p.fatigue = Math.min(100, Math.round((p.fatigue + 5) * 10) / 10);
    p.morale = clamp(p.morale + 3, 30, 100);
    ledger(st, 'train', -cost, p.name + ' antrenmanı' + (trainDay ? ' (gün bonusu)' : ''));
    save();
    return { ok: true, result: { trained: p.name, cost: cost, skill: p.skill, gain: gain, trainDay: trainDay } };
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
    ledger(st, 'upgrade', -cost, section.toUpperCase() + ' → seviye ' + (lvl + 1));
    save();
    return { ok: true, result: { section: section, level: lvl + 1, cost: cost } };
  }

  if (action === 'collect') {
    const collected = Math.round(st.pending);
    if (collected <= 0) return { error: 'Toplanacak gelir yok' };
    const collectDay = dayType(st) === 'toplama';
    const bonus = collectDay ? Math.round(collected * COLLECT_DAY_BONUS) : 0;
    st.money += collected + bonus;
    st.totalEarned += collected + bonus;
    st.pending = 0;
    st.collects += 1;
    ledger(st, 'collect', collected + bonus, 'Bekleyen gelir toplandı' + (collectDay ? ' (gün bonusu +%10)' : ''));
    save();
    return { ok: true, result: { collected: collected, bonus: bonus, collectDay: collectDay } };
  }

  if (action === 'refresh') {
    if (now - (st.lastRefresh || 0) < REFRESH_CD_MS) return { error: 'Liste daha yeni yenilendi' };
    st.lastRefresh = now;
    genCandidates(st, username + '-r' + now);
    save();
    return { ok: true, result: { refreshed: true } };
  }

  // ================= YENİ: maç / lig / sponsor =================

  if (action === 'setTactic') {
    const t = String(body.tactic || '');
    if (!TACTICS[t]) return { error: 'Geçersiz taktik' };
    st.tactic = t;
    save();
    return { ok: true, result: { tactic: t } };
  }

  if (action === 'setTicket') {
    const p = clamp(Math.round(Number(body.price)), 5, 60);
    if (!isFinite(p)) return { error: 'Geçersiz fiyat' };
    st.ticketPrice = p;
    save();
    return { ok: true, result: { price: p, ...ticketIncome(st, p) } };
  }

  if (action === 'playMatch') {
    const season = ensureSeason(st, now);
    if (season.finished || season.week >= SEASON_WEEKS) {
      // yeni sezon başlat
      const fin = season.finished ? { pos: season.finalPos, prize: season.prize, tierChange: season.tierChange } : null;
      st.season = null;
      st.pendingMatch = null;
      ensureSeason(st, now);
      save();
      return { ok: true, result: { newSeason: true, fin: fin }, state: getState(st, now) };
    }

    const fast = !!body.fast;
    const shout = (body.shout === 'attack' || body.shout === 'press' || body.shout === 'lock') ? body.shout : null;
    let pending = st.pendingMatch || null;
    if (pending && pending.no !== season.no) { st.pendingMatch = null; pending = null; }

    function matchChecks() {
      if (!pending) {
        const dayErr = requireMatchDay(st, now);
        if (dayErr) return dayErr;
        if (now < (st.matchReadyAt || 0)) {
          return 'Maç için daha ' + Math.ceil(((st.matchReadyAt - now) / 1000)) + ' saniye var';
        }
        const xiErr = validateXi(st, now);
        if (xiErr) return xiErr;
      }
      return null;
    }

    // ---- FAZ1: ilk yarı (hızlı değil ve bekleyen maç yok) ----
    if (!pending && !fast) {
      const err = matchChecks();
      if (err) return { error: err };
      const weekNo = season.week;
      const rival = season.rivals[weekNo % season.rivals.length];
      const rng = mulberry32(hashStr(username + '-m' + season.no + '-' + weekNo) ^ (now & 0xffff));
      const sim = simMatch(st, season, rival, rng, now, { half: 1 });
      st.pendingMatch = {
        no: season.no, week: weekNo, rivalId: rival.id, rivalName: rival.name,
        oppPower: sim.oppPower, hg: sim.hg, ag: sim.ag, events: sim.events,
        tactic: st.tactic, at: now
      };
      save();
      return {
        ok: true,
        result: {
          half: 1,
          match: {
            week: weekNo + 1, opp: rival.name, oppPower: sim.oppPower,
            hg: sim.hg, ag: sim.ag, events: sim.events, tactic: st.tactic, half: 1
          }
        },
        state: getState(st, now)
      };
    }

    // ---- RESUME: bekleyen maç var ama emir verilmedi (sayfa yenilendi vs.) ----
    if (pending && !shout && !fast) {
      return {
        ok: true,
        result: {
          half: 1, resume: true,
          match: {
            week: pending.week + 1, opp: pending.rivalName, oppPower: pending.oppPower,
            hg: pending.hg, ag: pending.ag, events: pending.events, tactic: pending.tactic, half: 1
          }
        },
        state: getState(st, now)
      };
    }

    // ---- FAZ2 (emir geldi) veya HIZLI SIMÜLE: maçı bitir ----
    const err = matchChecks();
    if (err) return { error: err };

    let weekNo, rival, rng, sim;
    if (pending) {
      weekNo = pending.week;
      rival = season.rivals.find((r) => r.id === pending.rivalId) || season.rivals[weekNo % season.rivals.length];
      rng = mulberry32(hashStr(username + '-m' + season.no + '-' + weekNo) ^ ((pending.at || now) & 0xffff));
      sim = simMatch(st, season, rival, rng, now, {
        half: 2, shout: shout,
        carry: { hg: pending.hg, ag: pending.ag, events: pending.events }
      });
    } else {
      weekNo = season.week;
      rival = season.rivals[weekNo % season.rivals.length];
      rng = mulberry32(hashStr(username + '-m' + season.no + '-' + weekNo) ^ (now & 0xffff));
      sim = simMatch(st, season, rival, rng, now, { half: 0 });
    }
    st.pendingMatch = null;

    // tablo: benim maçım
    applyResult(season.table.me, sim.hg, sim.ag);
    // botların maçı
    const botResults = simBotWeek(season, weekNo, rng);
    botResults.forEach((b) => {
      season.results.push({ week: weekNo + 1, home: b.home, away: b.away, hg: b.hg, ag: b.ag });
    });
    season.week += 1;
    season.results.push({
      week: weekNo + 1, home: 'me', away: rival.id,
      hg: sim.hg, ag: sim.ag, opp: rival.name,
      events: sim.events
    });

    // oyuncu etkileri: oynayanlar (sakat olmayanlar) yorgunluk + moral
    const fit = st.players.filter((p) => !(p.injuryUntil > now));
    const busF = busFatigueFactor(st);
    fit.forEach((p) => {
      p.fatigue = Math.min(100, Math.round((p.fatigue + (FATIGUE_PLAY + rng() * 8) * busF) * 10) / 10);
      // sakatlık riski: yorgunluk yüksekse
      if (p.fatigue > 75 && rng() < 0.14) {
        p.injuryUntil = now + INJURY_BASE_MS + Math.floor(rng() * 5) * 60000;
      }
    });
    const win = sim.hg > sim.ag, draw = sim.hg === sim.ag;
    const dm = win ? MORALE_WIN : draw ? MORALE_DRAW : MORALE_LOSS;
    st.players.forEach((p) => { p.morale = clamp(p.morale + dm, 30, 100); });
    st.streak = win ? st.streak + 1 : 0;
    st.bestStreak = Math.max(st.bestStreak, st.streak);

    // gelir: bilet + sponsor
    const ti = ticketIncome(st, st.ticketPrice);
    let income = ti.gross;
    let sponsorPay = 0;
    if (st.sponsor.active) {
      sponsorPay = st.sponsor.active.weekly;
      income += sponsorPay;
      st.sponsor.active.weeksLeft = (st.sponsor.active.weeksLeft || st.sponsor.active.weeks) - 1;
      if (st.sponsor.active.weeksLeft <= 0) st.sponsor.active = null;
    }
    st.pending += income;
    ledger(st, 'match', income, 'Maç günü: ' + ti.fans + ' taraftar × ' + st.ticketPrice + ' ₺'
      + (sponsorPay ? ' + sponsor ' + sponsorPay : ''));

    // istatistikler
    st.stats.matches += 1;
    if (win) st.stats.wins += 1; else if (draw) st.stats.draws += 1; else st.stats.losses += 1;
    st.stats.gf += sim.hg; st.stats.ga += sim.ag;

    // sezon sonu?
    let seasonEnd = null;
    if (season.week >= SEASON_WEEKS) {
      seasonEnd = finishSeason(st, now);
    }

    st.matchReadyAt = now + MATCH_CD_MS;
    save();

    const rows = sortTable(season, st.team && st.team.name);
    const myIdx = rows.findIndex((r) => r.id === 'me');
    return {
      ok: true,
      result: {
        half: 2,
        match: {
          week: weekNo + 1, opp: rival.name, oppPower: sim.oppPower,
          hg: sim.hg, ag: sim.ag, win: win, draw: draw,
          events: sim.events, tactic: st.tactic,
          fans: ti.fans, ticketPrice: st.ticketPrice,
          gate: ti.gross, sponsorPay: sponsorPay, income: income,
          injuries: fit.filter((p) => p.injuryUntil > now).length
        },
        table: rows.map((r, i) => ({ pos: i + 1, name: r.name, me: r.id === 'me', t: r.t })),
        myPos: myIdx + 1,
        botResults: botResults,
        seasonEnd: seasonEnd
      },
      state: getState(st, now)
    };
  }

  if (action === 'sponsorAccept') {
    if (!st.sponsor.offer) return { error: 'Bekleyen sponsor teklifi yok' };
    st.sponsor.active = {
      brand: st.sponsor.offer.brand,
      weekly: st.sponsor.offer.weekly,
      weeks: st.sponsor.offer.weeks,
      weeksLeft: st.sponsor.offer.weeks //4 lig maçında biter — zamana bağlı değil
    };
    st.sponsor.offer = null;
    ledger(st, 'sponsor', 0, st.sponsor.active.brand + ' sponsorluğu başladı (' + st.sponsor.active.weekly + ' ₺/hafta)');
    save();
    return { ok: true, result: { sponsor: st.sponsor.active } };
  }

  if (action === 'sponsorDecline') {
    if (!st.sponsor.offer) return { error: 'Bekleyen sponsor teklifi yok' };
    const b = st.sponsor.offer.brand;
    st.sponsor.offer = null;
    st.sponsor.offerAt = now;
    save();
    return { ok: true, result: { declined: b } };
  }

  if (action === 'rest') {
    // tüm takımı dinlendir: yorgunluğu yarıya indir (küçük gelir kaybı yok, antrenman CD ile)
    const tired = st.players.filter((p) => p.fatigue > 20);
    if (!tired.length) return { error: 'Takım zaten dinç' };
    if (now - (st.lastTrain || 0) < TRAIN_CD_MS) return { error: 'Dinlenme tesisleri meşgul, biraz bekle' };
    st.lastTrain = now;
    tired.forEach((p) => { p.fatigue = Math.max(0, Math.round(p.fatigue * 0.5)); });
    save();
    return { ok: true, result: { rested: tired.length } };
  }

  // ================= takım özelleştirme / taktik tahtası / kupa =================

  if (action === 'upgradeAsset') {
    const key = String(body.asset || '');
    if (!ASSETS[key]) return { error: 'Böyle bir yatırım yok' };
    if (!st.assets) st.assets = { stadium: 1, shop: 0, bus: 1 };
    const lvl = st.assets[key] || 0;
    if (lvl >= ASSETS[key].max) return { error: ASSETS[key].name + ' zaten maksimum seviyede' };
    const cost = assetCost(st, key);
    if (st.money < cost) return { error: 'Kasa yetersiz (' + ASSETS[key].name + ': ' + cost + ' ₺)' };
    st.money -= cost;
    st.invested += cost;
    st.assets[key] = lvl + 1;
    ledger(st, 'asset', -cost, ASSETS[key].name + ' → seviye ' + (lvl + 1));
    save();
    const effects = {
      stadium: 'Kapasite +' + SEATS_STADIUM + ' koltuk · gişe +%3',
      shop: (lvl + 1 === 1 ? 'MAĞAZA AÇILDI! ' : '') + 'Satış geliri +' + SHOP_PER_LVL + ' ₺/dk',
      bus: 'Güç +1,5% · yorgunluk -4%'
    };
    return { ok: true, result: { asset: key, level: lvl + 1, cost: cost, effect: effects[key] } };
  }

  if (action === 'setTeam') {
    const name = String(body.name || '').replace(/[<>]/g, '').trim().slice(0, 24);
    if (name.length < 2) return { error: 'Takım adı en az2 karakter olsun' };
    if (!st.team) st.team = { name: 'SENİN TESİS', color: '#3fa34d' };
    st.team.name = name;
    const color = String(body.color || '');
    if (TEAM_COLORS.indexOf(color) >= 0) st.team.color = color;
    save();
    return { ok: true, result: { team: st.team } };
  }

  if (action === 'setFormation') {
    const f = String(body.formation || '');
    if (!FORMATIONS[f]) return { error: 'Geçersiz formasyon' };
    if (levelOf(st) < UNLOCK_FORM_LVL) return { error: 'Taktik Tahtası Tesis seviye ' + UNLOCK_FORM_LVL + 'de açılır' };
    st.formation = f;
    autoXi(st); // yeni dizilişe göre ilk on biri kur
    save();
    return { ok: true, result: { formation: f, bonus: FORMATIONS[f], xi: st.xi } };
  }

  if (action === 'setXiSlot') {
    const idx = Number(body.slot);
    if (!(idx >= 0 && idx < 11)) return { error: 'Geçersiz mevki' };
    const pid = String(body.playerId || '');
    const p = st.players.find((x) => x.id === pid);
    if (!p) return { error: 'Oyuncu bulunamadı' };
    fillEmptyXi(st);
    const cur = st.xi.indexOf(pid);
    const prev = st.xi[idx];
    st.xi[idx] = pid;
    if (cur >= 0 && cur !== idx) st.xi[cur] = prev; // iki mevki arası takas
    save();
    return { ok: true, result: { slot: idx, player: p.name } };
  }

  if (action === 'autoXi') {
    autoXi(st);
    save();
    return { ok: true, result: { xi: st.xi } };
  }

  if (action === 'playCupMatch') {
    const cup = ensureCup(st, now);
    if (!cup.alive) return { error: cup.champion ? 'Bu sezon kupayı zaten kazandın!' : 'Kupada elendin' };
    if (cup.round >= ROUND_NAMES.length) return { error: 'Kupa tamamlandı' };
    const pair = myCupPair(cup);
    if (!pair) return { error: 'Kupa eşleşmesi bulunamadı' };
    if (pair.winner != null) return { error: 'Bu turu zaten oynadın' };
    const dayErrC = requireMatchDay(st, now);
    if (dayErrC) return { error: dayErrC };
    if (now < (st.matchReadyAt || 0)) return { error: 'Maç için daha ' + Math.ceil((st.matchReadyAt - now) / 1000) + ' saniye var' };
    const xiErrC = validateXi(st, now);
    if (xiErrC) return { error: xiErrC };

    const oppId = pair.a === 'me' ? pair.b : pair.a;
    const opp = cupEntry(cup, oppId);
    const rng = mulberry32(hashStr(username + '-cup' + cup.created + '-' + cup.round) ^ (now & 0xffff));
    const sim = simMatch(st, { week: 0 }, { name: opp.name, power: opp.power }, rng, now);
    let hg = sim.hg, ag = sim.ag, pens = null;

    const myPow = powerOf(st);
    const share = myPow / (myPow + opp.power);
    let winner;
    if (hg === ag) {
      // penaltılar
      winner = rng() < share ? 'me' : oppId;
      const w = 3 + Math.floor(rng() * 3);
      const l = Math.min(w - 1, Math.floor(rng() * 3));
      pens = winner === 'me' ? { me: w, opp: l } : { me: l, opp: w };
      sim.events.push({ min: 91, type: 'chance', side: 'me', text: 'Uzatmalar da0-0 — penaltı serisine geçildi!' });
      sim.events.push({
        min: 95, type: 'goal', side: winner === 'me' ? 'me' : 'opp',
        text: 'Penaltılarda ' + (winner === 'me' ? st.team.name : opp.name) + ' üstünlük! (' + pens.me + '-' + pens.opp + ')'
      });
    } else {
      winner = hg > ag ? 'me' : oppId;
    }
    pair.hg = hg; pair.ag = ag; pair.winner = winner; pair.pens = pens;

    // oyuncu etkileri (lig maçındaki gibi)
    const fit = st.players.filter((p) => !(p.injuryUntil > now));
    const busFC = busFatigueFactor(st);
    fit.forEach((p) => {
      p.fatigue = Math.min(100, Math.round((p.fatigue + (FATIGUE_PLAY + rng() * 8) * busFC) * 10) / 10);
      if (p.fatigue > 75 && rng() < 0.14) p.injuryUntil = now + INJURY_BASE_MS + Math.floor(rng() * 5) * 60000;
    });
    const won = winner === 'me';
    const dm = won ? (pens ? MORALE_WIN - 2 : MORALE_WIN) : MORALE_LOSS - 3;
    st.players.forEach((p) => { p.morale = clamp(p.morale + dm, 30, 100); });

    // bu turdaki diğer eşleşmeleri de simüle et + turları ilerlet
    const round = cup.rounds[cup.round];
    round.forEach((pr) => {
      if (pr.winner == null) {
        const A = cupEntry(cup, pr.a), B = cupEntry(cup, pr.b);
        const sh = A.power / (A.power + B.power);
        const gA = poisson(1.4 * sh, rng), gB = poisson(1.4 * (1 - sh), rng);
        pr.hg = gA; pr.ag = gB;
        pr.winner = gA > gB ? pr.a : gB > gA ? pr.b : (rng() < sh ? pr.a : pr.b);
      }
    });

    const wasFinal = cup.round === ROUND_NAMES.length - 1;
    let prize = 0, champion = false;
    if (!won) {
      cup.alive = false;
      ledger(st, 'cup', 0, ROUND_NAMES[cup.round] + ' elenme');
    } else if (wasFinal) {
      cup.champion = true;
      st.stats.cups += 1;
      champion = true;
      prize = Math.round(TIER_PRIZE[st.tier] * 0.8);
      st.money += prize;
      st.totalEarned += prize;
      ledger(st, 'cup', prize, 'ŞAMPİYONLAR KUPASI şampiyonluğu!');
    } else {
      prize = (cup.round + 1) * 700 * (st.tier + 1);
      st.pending += prize;
      ledger(st, 'cup', prize, ROUND_NAMES[cup.round] + ' galibiyeti');
      // sonraki turu kur
      const winners = round.map((pr) => pr.winner);
      const next = [];
      for (let i = 0; i < winners.length; i += 2) {
        next.push({ a: winners[i], b: winners[i + 1], hg: null, ag: null, winner: null, pens: null });
      }
      cup.rounds.push(next);
      cup.round += 1;
    }

    st.matchReadyAt = now + MATCH_CD_MS;
    save();

    return {
      ok: true,
      result: {
        cupMatch: {
          roundName: ROUND_NAMES[wasFinal ? cup.round : (won ? cup.round - (won && !wasFinal ? 1 : 0) : cup.round)],
          opp: opp.name, hg: hg, ag: ag, pens: pens, won: won,
          events: sim.events, prize: prize, champion: champion,
          fans: 0, gate: 0, sponsorPay: 0, income: prize,
          ticketPrice: st.ticketPrice, streak: st.streak, week: 0
        },
        cup: cupView(st),
        champion: champion
      },
      state: getState(st, now)
    };
  }

  return { error: 'Bilinmeyen işlem' };
}

module.exports = {
  init: async function () {
    cache = await Persist.load(KEY, FILENAME, JSON.parse(JSON.stringify(DEFAULT)));
    return cache;
  },
  getUser, getState, settle, act, save, resetUser,
  genCandidates,
  _helpers: {
    levelOf, powerOf, incomePerMin, capacity, secCost, trainCost, offlineCapSec,
    CONTRACTS, TACTICS, TIER_NAMES, demandAt, ticketIncome, ensureSeason, sortTable,
    seats, optimumPrice, migrate
  }
};
