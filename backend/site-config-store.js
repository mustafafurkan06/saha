// ============================================================
// SiteConfigStore — Oyun sitesi gorunumu (baslik, alt baslik,
// banner/duyurular). index.html loadSiteConfig() bunu okur.
// Kayit: { siteTitle, siteSubtitle, banners: [{ type, text }] }
// ============================================================
const Persist = require('./persist');

const KEY = 'site_config';
const FILENAME = 'site-config-data.json';
const DEFAULTS = { siteTitle: 'SAHA', siteSubtitle: '', banners: [] };

let cache = null;

async function init() {
  cache = await Persist.load(KEY, FILENAME, Object.assign({}, DEFAULTS));
  if (!cache || typeof cache !== 'object' || Array.isArray(cache)) cache = Object.assign({}, DEFAULTS);
  return cache;
}

function get() {
  return Object.assign({}, DEFAULTS, cache || {});
}

function set(data) {
  const out = get();
  if (data.siteTitle !== undefined) {
    const t = String(data.siteTitle || '').trim();
    if (t.length > 60) throw new Error('Başlık çok uzun (en fazla 60 karakter)');
    out.siteTitle = t || 'SAHA';
  }
  if (data.siteSubtitle !== undefined) {
    const s = String(data.siteSubtitle || '').trim();
    if (s.length > 160) throw new Error('Alt başlık çok uzun (en fazla 160 karakter)');
    out.siteSubtitle = s;
  }
  if (data.banners !== undefined) {
    if (!Array.isArray(data.banners)) throw new Error('banners bir dizi olmalı');
    if (data.banners.length > 6) throw new Error('En fazla 6 duyuru');
    out.banners = data.banners.map((b) => {
      const type = ['info', 'success', 'warn'].indexOf(b && b.type) >= 0 ? b.type : 'info';
      const text = String((b && b.text) || '').trim();
      if (!text) throw new Error('Boş duyuru metni');
      if (text.length > 300) throw new Error('Duyuru metni çok uzun (en fazla 300 karakter)');
      return { type, text };
    });
  }
  cache = out;
  Persist.save(KEY, FILENAME, cache);
  return get();
}

module.exports = { init, get, set };
