// ============================================================
// UpdatesStore — Haftalık oyun güncelleme yayinlari.
// Admin panelinden girilir; oyun sitesi "Ne Yenilik?" bolumunde
// /api/updates uzerinden public gosterir.
// Kayit: { id, version, title, notes, platform, status, date }
// ============================================================
const Persist = require('./persist');

const KEY = 'updates';
const FILENAME = 'updates-data.json';
const MAX_ITEMS = 200;
const MAX_NOTES = 5000;

let cache = null;

async function init() {
  cache = await Persist.load(KEY, FILENAME, []);
  if (!Array.isArray(cache)) cache = [];
  return cache;
}

function list(publicOnly) {
  const arr = Array.isArray(cache) ? cache.slice() : [];
  arr.sort((a, b) => (b.id || 0) - (a.id || 0));
  return publicOnly ? arr.filter((u) => u && u.status === 'yayinda') : arr;
}

function validate(data, partial) {
  const out = {};
  if (!partial || data.version !== undefined) {
    const version = String(data.version || '').trim();
    if (!version) throw new Error('Sürüm alanı zorunlu (örn: v1.5)');
    if (version.length > 40) throw new Error('Sürüm çok uzun (en fazla 40 karakter)');
    out.version = version;
  }
  if (!partial || data.title !== undefined) {
    const title = String(data.title || '').trim();
    if (!title) throw new Error('Başlık alanı zorunlu');
    if (title.length > 140) throw new Error('Başlık çok uzun (en fazla 140 karakter)');
    out.title = title;
  }
  if (data.notes !== undefined) {
    const notes = String(data.notes || '').trim();
    if (notes.length > MAX_NOTES) throw new Error('Notlar çok uzun (en fazla ' + MAX_NOTES + ' karakter)');
    out.notes = notes;
  }
  if (data.platform !== undefined) {
    const p = String(data.platform || '');
    if (['web', 'mobil', 'her-ikisi'].indexOf(p) < 0) throw new Error('Geçersiz platform');
    out.platform = p;
  }
  if (data.status !== undefined) {
    const s = String(data.status || '');
    if (['yayinda', 'taslak'].indexOf(s) < 0) throw new Error('Geçersiz durum');
    out.status = s;
  }
  return out;
}

function create(data) {
  if (!Array.isArray(cache)) cache = [];
  if (cache.length >= MAX_ITEMS) throw new Error('Güncelleme kaydı limiti doldu (' + MAX_ITEMS + ')');
  const fields = validate(data || {}, false);
  const maxId = cache.reduce((m, u) => Math.max(m, (u && u.id) || 0), 0);
  const item = Object.assign(
    {
      id: maxId + 1,
      platform: 'web',
      status: 'yayinda',
      notes: '',
      date: new Date().toISOString()
    },
    fields
  );
  cache.push(item);
  Persist.save(KEY, FILENAME, cache);
  return item;
}

function update(id, data) {
  if (!Array.isArray(cache)) cache = [];
  const item = cache.find((u) => u && u.id === id);
  if (!item) throw new Error('Güncelleme bulunamadı');
  Object.assign(item, validate(data || {}, true));
  Persist.save(KEY, FILENAME, cache);
  return item;
}

function remove(id) {
  if (!Array.isArray(cache)) cache = [];
  const before = cache.length;
  cache = cache.filter((u) => !(u && u.id === id));
  if (cache.length === before) throw new Error('Güncelleme bulunamadı');
  Persist.save(KEY, FILENAME, cache);
  return true;
}

module.exports = { init, list, create, update, remove };
