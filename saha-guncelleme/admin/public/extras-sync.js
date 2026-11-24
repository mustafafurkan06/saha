// SAHA Admin — oyun ekstra içeriklerini sunucuyla eşler.
// static-app.js içeriği localStorage'a yazar; bu betik yazımları yakalayıp sunucuya da gönderir
// ve giriş yapılınca sunucudaki içeriği alır. static-app.js'e dokunulmaz.
(function () {
  'use strict';
  var MAP = { rota: 'rota_extra', common: 'common_extra', draft: 'draft_extra', kariyer: 'kariyer_extra', izgara9: 'izgara9_extra', anagram: 'anagram_extra', kayip11: 'kayip11_extra' };
  var REV = {}; Object.keys(MAP).forEach(function (g) { REV[MAP[g]] = g; });
  var NAMES = { rota: 'Rota', common: 'Ortak Futbolcu', draft: 'Draft', kariyer: 'Kariyer Yolu', izgara9: 'Izgara 9', anagram: 'Anagram', kayip11: 'Kayıp 11' };
  var TOKEN_KEY = 'saha_admin_token';
  var origSet = Storage.prototype.setItem, origRem = Storage.prototype.removeItem;
  var timers = {}, suppress = false;

  function banner(msg, isErr) {
    var b = document.getElementById('extras-sync-banner');
    if (!b) { b = document.createElement('div'); b.id = 'extras-sync-banner'; b.setAttribute('role', 'status');
      b.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:99999;max-width:92%;padding:10px 16px;border-radius:10px;font:14px/1.4 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.4)';
      document.body.appendChild(b); }
    b.textContent = msg; b.style.background = isErr ? '#e5534b' : '#3cb34a'; b.style.color = isErr ? '#fff' : '#04130a'; b.style.display = 'block';
    clearTimeout(banner._t); if (!isErr) banner._t = setTimeout(function () { b.style.display = 'none'; }, 3000);
  }
  function readLocal(g) { try { var v = JSON.parse(localStorage.getItem(MAP[g]) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function put(g, items) {
    return fetch('/api/admin/game-extras/' + g, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'x-admin-token': sessionStorage.getItem(TOKEN_KEY) || '' }, body: JSON.stringify({ items: items }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || ('Hata ' + r.status)); return d; }); });
  }
  function push(g) {
    clearTimeout(timers[g]);
    timers[g] = setTimeout(function () {
      var items = readLocal(g);
      put(g, items).then(function (d) { origSet.call(localStorage, 'saha_extras_srv_' + g, '1'); banner('Sunucuya kaydedildi: ' + NAMES[g] + ' (' + d.count + ' kayıt)'); })
        .catch(function (e) { banner('⚠ SUNUCUYA KAYDEDİLEMEDİ (' + NAMES[g] + '): ' + e.message + '. Değişiklik yalnızca bu tarayıcıda, oyuncular görmez.', true); });
    }, 400);
  }
  Storage.prototype.setItem = function (k) { origSet.apply(this, arguments); if (this === window.localStorage && REV[k] && !suppress) push(REV[k]); };
  Storage.prototype.removeItem = function (k) { origRem.apply(this, arguments); if (this === window.localStorage && REV[k] && !suppress) push(REV[k]); };

  function syncDown() {
    fetch('/api/game-extras', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (srv) {
      var migrate = [], changed = false;
      Object.keys(MAP).forEach(function (g) {
        var server = Array.isArray(srv[g]) ? srv[g] : [], local = readLocal(g), synced = !!localStorage.getItem('saha_extras_srv_' + g);
        if (server.length === 0 && local.length > 0 && !synced) { migrate.push(g); return; }
        if (JSON.stringify(server) !== JSON.stringify(local)) {
          if (local.length > 0 && !synced) origSet.call(localStorage, 'saha_extras_backup_' + g + '_' + Date.now(), JSON.stringify(local)); // yerel kopyayı yedekle
          suppress = true; origSet.call(localStorage, MAP[g], JSON.stringify(server)); suppress = false; changed = true;
        }
        origSet.call(localStorage, 'saha_extras_srv_' + g, '1');
      });
      var chain = Promise.resolve();
      if (migrate.length) {
        var msg = 'Bu tarayıcıda sunucuda olmayan oyun içerikleri var:\n' + migrate.map(function (g) { return '• ' + NAMES[g] + ': ' + readLocal(g).length + ' kayıt'; }).join('\n') + '\n\nSunucuya aktarılsın mı? Aktarılırsa TÜM OYUNCULAR görür.';
        if (confirm(msg)) {
          migrate.forEach(function (g) { chain = chain.then(function () { return put(g, readLocal(g)).then(function () { origSet.call(localStorage, 'saha_extras_srv_' + g, '1'); }); }); });
          chain = chain.then(function () { banner('Aktarıldı: ' + migrate.map(function (g) { return NAMES[g]; }).join(', ')); });
        } else banner('Aktarılmadı. Bu içerikler yalnızca bu tarayıcıda; oyuncular görmez.', true);
      }
      chain.then(function () { if (changed && !sessionStorage.getItem('saha_extras_reloaded')) { sessionStorage.setItem('saha_extras_reloaded', '1'); location.reload(); } })
        .catch(function (e) { banner('Aktarım hatası: ' + e.message, true); });
    }).catch(function () { banner('Sunucudaki oyun içerikleri alınamadı; yerel içerikle devam ediliyor.', true); });
  }
  // Giriş kontrolü bu betik yüklenmeden bitmiş olabilir (yarış), bu yüzden iki yoldan başlatılır:
  // 1) Sayfa açıldığında oturum zaten geçerliyse  2) Sonradan giriş formuyla giriş yapılırsa
  var ran = false;
  function start() { if (ran) return; ran = true; syncDown(); }
  var prev = window.onAdminAuthenticated;
  window.onAdminAuthenticated = function () { if (typeof prev === 'function') prev.apply(this, arguments); start(); };
  var t = sessionStorage.getItem(TOKEN_KEY);
  if (t) {
    fetch('/api/admin/check', { headers: { 'x-admin-token': t } }).then(function (r) { if (r.ok) start(); }).catch(function () {});
  }
})();
