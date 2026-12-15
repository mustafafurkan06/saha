// ============================================================
// SAHA Yönetim Paneli - Statik (Sunucusuz) v4
// ============================================================
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  // Akilli oyuncu metin ayristirici (Smart Parser)
  // Ornek1: "Osimhen | Forvet | 88\nSara | Orta Saha"
  // Ornek2: "Rade Zalad Kaleci 81 Gökhan Gedikali Sağ Bek 78"
  // Ornek3: "Osimhen, Icardi, Sara"
  function smartParsePlayers(text) {
    if (!text) return [];
    text = text.trim();
    if (!text) return [];
    
    // Eger cizgi (|) veya yeni satir varsa (Standart Toplu Ekleme Formati)
    if (text.indexOf('\n') !== -1 || text.indexOf('|') !== -1) {
      var lines = text.split(/[\n,]+/).map(function(s){ return s.trim(); }).filter(Boolean);
      var resultLines = [];
      for (var i=0; i<lines.length; i++) {
        var line = lines[i];
        if (line.indexOf('|') !== -1) {
          var p = line.split('|').map(function(s){ return s.trim(); });
          if (p[0]) resultLines.push({ name: p[0], pos: p[1]||null, ovr: p[2] ? parseInt(p[2],10) : null });
        } else {
          // Alt alta tek isimler listesiyse (veya akilli satirsa)
          // Her satiri akilli parse etmeyi deneyelim
          var parsedLine = smartParsePlayers(line);
          if (parsedLine.length === 1) {
              resultLines.push(parsedLine[0]);
          } else if (parsedLine.length > 1) {
              for(var z=0; z<parsedLine.length; z++) resultLines.push(parsedLine[z]);
          } else {
              resultLines.push({ name: line });
          }
        }
      }
      if (resultLines.length > 0) return resultLines;
    }

    // Eger virgulle ayrilmissa
    if (text.indexOf(',') !== -1 && text.indexOf('\n') === -1 && text.indexOf('|') === -1) {
      return text.split(',').map(function(s) { return { name: s.trim() }; }).filter(function(p) { return p.name; });
    }

    // Akilli formati (Bosluksuz yapistirilmis tablo verisi, sayilar sinir)
    // "Isim Mevki 88 Isim Mevki 77"
    var regex = /([A-Za-zÇŞĞÜÖİçşğüöı\s\-\.]?[A-Za-zÇŞĞÜÖİçşğüöı\s\-]+?)\s*([0-9]{2})/g;
    var matches = [];
    var match;
    while ((match = regex.exec(text)) !== null) {
      matches.push({ rawNameAndPos: match[1].trim(), ovr: parseInt(match[2], 10) });
    }
    
    if (matches.length > 0) {
      var knownPositions = ["Kaleci", "Sağ Bek", "Sol Bek", "Stoper", "Ön Libero", "Merkez Orta Saha", "Orta Saha", "Sol Kanat", "Sağ Kanat", "On Numara", "Santrafor", "Forvet", "Defans", "Kanat"];
      var resultSmart = [];
      for (var j=0; j<matches.length; j++) {
        var raw = matches[j].rawNameAndPos;
        var ovr = matches[j].ovr;
        var pos = null;
        var name = raw;
        for (var k=0; k<knownPositions.length; k++) {
          var p = knownPositions[k];
          var rawLower = raw.toLowerCase();
          var pLower = p.toLowerCase();
          if (rawLower.endsWith(pLower)) {
            pos = p;
            name = raw.substring(0, raw.length - p.length).trim();
            break;
          }
        }
        if (!name) name = raw;
        // Basindaki/sonundaki bosluklari alalim
        name = name.trim();
        resultSmart.push({ name: name, pos: pos, ovr: ovr });
      }
      return resultSmart;
    }

    // Hicbiri degilse, tek oyuncu gibi dondur (isim, pos ve guc icinden cikabilir ama guvenli olsun)
    return [{ name: text }];
  }
  var STORAGE_KEY = 'saha_admin_players';
  var PAGE_SIZE = 20;

  var players = [];
  var currentPage = 1;
  var editingId = null;

  function toast(msg, type) {
    var t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.className = 'toast ' + (type || '');
    t.classList.remove('hidden');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.add('hidden'); }, 3000);
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
  }

  function debounce(fn, ms) {
    var t;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, ms);
    };
  }

  function loadAll() {
    // Tek doğruluk kaynağı: /api/players (sunucudaki birleşik liste).
    // API erişilemezse window.PLAYERS (js/players.js) yedeğine düşülür.
    function apply(source) {
      players = (source || []).map(function (p, i) {
        return Object.assign({}, p, { id: p.id != null ? p.id : i + 1 });
      });
    }
    return fetch('/api/players')
      .then(function (res) { return res.json(); })
      .then(function (data) { apply((data && data.players) || window['PLAYERS'] || []); })
      .catch(function () { apply(window['PLAYERS'] || []); });
  }

  function saveAll() {
    var token = window.getAdminToken ? window.getAdminToken() : null;
    if (!token) {
      toast('Oturum süresi doldu, lütfen tekrar giriş yapın.', 'error');
      return;
    }
    fetch('/api/admin/players', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({ players: players })
    }).then(function (res) {
      if (!res.ok) throw new Error('Sunucu hatası (' + res.status + ')');
      return res.json();
    }).catch(function (err) {
      toast('Sunucuya kaydedilemedi: ' + err.message, 'error');
    });
  }

  function resetData() {
    var token = window.getAdminToken ? window.getAdminToken() : null;
    if (!token) {
      toast('Oturum süresi doldu, lütfen tekrar giriş yapın.', 'error');
      return;
    }
    fetch('/api/admin/players/reset', {
      method: 'POST',
      headers: { 'x-admin-token': token }
    }).then(function (res) {
      if (!res.ok) throw new Error('Sıfırlama başarısız (' + res.status + ')');
      return fetch('/api/players');
    }).then(function (res) { return res.json(); })
      .then(function (data) {
        players = data.players || [];
        currentPage = 1;
        renderAll();
        toast('Veri sıfırlandı.', 'success');
      }).catch(function (err) {
        toast('Sıfırlama hatası: ' + err.message, 'error');
      });
  }

  function loadStats() {
    var total = players.length;
    var avg = total ? (players.reduce(function (s, p) { return s + (p.guc || 0); }, 0) / total) : 0;
    var max = 0;
    for (var i = 0; i < total; i++) { if ((players[i].guc || 0) > max) max = players[i].guc; }
    var teams = new Set(players.map(function (p) { return p.kulup; }).filter(Boolean)).size;
    var mevkiler = new Set(players.map(function (p) { return p.mevki; }).filter(Boolean)).size;
    var ligler = new Set(players.map(function (p) { return p.lig; }).filter(Boolean)).size;
    var avgYas = total ? (players.reduce(function (s, p) { return s + (p.yas || 0); }, 0) / total) : 0;
    var yildiz = players.filter(function (p) { return (p.guc || 0) >= 90; }).length;
    var avgDeger = total ? (players.reduce(function (s, p) { return s + (p.deger || 0); }, 0) / total) : 0;

    if ($('stat-total')) $('stat-total').textContent = total;
    if ($('stat-avg')) $('stat-avg').textContent = avg.toFixed(1);
    if ($('stat-max')) $('stat-max').textContent = max;
    if ($('stat-teams')) $('stat-teams').textContent = teams;
    if ($('stat-mevki')) $('stat-mevki').textContent = mevkiler;
    if ($('stat-avgYas')) $('stat-avgYas').textContent = avgYas.toFixed(1);
    if ($('stat-lig')) $('stat-lig').textContent = ligler;
    if ($('stat-yildiz')) $('stat-yildiz').textContent = yildiz;
    if ($('stat-avgdeger')) $('stat-avgdeger').textContent = avgDeger.toFixed(1) + 'M';

    if (total) {
      var avgBar = $('stat-avg-bar');
      if (avgBar) avgBar.style.width = Math.min(100, avg) + '%';
    }
    renderDashboardExtras();
    renderDashUpdates();
  }

  // ----- Dashboard: son güncellemeler (public /api/updates) -----
  function renderDashUpdates() {
    var el = $('dash-updates');
    if (!el) return;
    fetch('/api/updates?limit=3', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var ups = (d && d.updates) || [];
        if (!ups.length) {
          el.innerHTML = '<div class="empty-msg" style="padding:20px;">Henüz yayınlanmış güncelleme yok. "Güncelleme" sekmesinden ilk haftalık yayını yapın.</div>';
          return;
        }
        el.innerHTML = ups.map(function (u) {
          var first = (u.notes || '').split('\n').filter(Boolean)[0] || '';
          var plat = u.platform === 'mobil' ? 'Mobil' : (u.platform === 'her-ikisi' ? 'Web+Mobil' : 'Web');
          return '<div style="padding:10px 0; border-bottom:1px solid var(--border);">' +
            '<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">' +
              '<b style="color:var(--text-strong);">' + escapeHtml(u.version) + '</b>' +
              '<span style="color:var(--text);">' + escapeHtml(u.title) + '</span>' +
              '<span class="badge badge-muted">' + plat + '</span>' +
              '<span class="text-muted" style="font-size:12px; margin-left:auto;">' + new Date(u.date).toLocaleDateString('tr-TR') + '</span>' +
            '</div>' +
            (first ? '<div class="text-muted" style="font-size:12.5px; margin-top:3px;">' + escapeHtml(first) + '</div>' : '') +
          '</div>';
        }).join('');
      })
      .catch(function () { el.innerHTML = '<div class="empty-msg" style="padding:20px;">Güncellemeler yüklenemedi.</div>'; });
  }

  // ----- Güncelleme Merkezi -----
  function setupUpdates() {
    var listEl = $('upd-list');
    if (!listEl) return;
    var editingId = null;
    var versionEl = $('upd-version');
    var titleEl = $('upd-title');
    var platformEl = $('upd-platform');
    var notesEl = $('upd-notes');
    var statusEl = $('upd-status');
    var saveBtn = $('upd-save');
    var cancelBtn = $('upd-cancel');
    var formTitle = $('upd-form-title');
    var msgEl = $('upd-msg');

    function tk() { return window.getAdminToken ? window.getAdminToken() : null; }

    function load() {
      var t = tk();
      if (!t) { listEl.innerHTML = '<div class="empty-msg">Oturum gerekli.</div>'; return; }
      fetch('/api/admin/updates', { headers: { 'x-admin-token': t }, cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (d) { renderList((d && d.updates) || []); })
        .catch(function (e) { listEl.innerHTML = '<div class="empty-msg">Liste alınamadı: ' + escapeHtml(e.message) + '</div>'; });
    }

    function renderList(items) {
      if (!items.length) {
        listEl.innerHTML = '<div class="empty-msg">Henüz güncelleme yok. İlk haftalık yayını yapın!</div>';
        return;
      }
      listEl.innerHTML = items.map(function (u) {
        var notes = (u.notes || '').split('\n').filter(Boolean)
          .map(function (l) { return '• ' + escapeHtml(l); }).join('<br>') || '<span class="text-muted">—</span>';
        var badge = u.status === 'yayinda'
          ? '<span class="badge badge-success">Yayında</span>'
          : '<span class="badge badge-muted">Taslak</span>';
        var plat = u.platform === 'mobil' ? 'Mobil' : (u.platform === 'her-ikisi' ? 'Web+Mobil' : 'Web');
        return '<div class="mini-stat" style="margin-bottom:10px; min-width:0;">' +
          '<div style="display:flex; justify-content:space-between; gap:8px; align-items:center; flex-wrap:wrap;">' +
            '<div class="m-label">' + escapeHtml(u.version) + ' — ' + escapeHtml(u.title) + '</div>' +
            '<div style="display:flex; gap:6px;">' + badge + '<span class="badge badge-muted">' + plat + '</span></div>' +
          '</div>' +
          '<div class="m-value" style="color:var(--text-muted); font-size:12px;">' + new Date(u.date).toLocaleString('tr-TR') + '</div>' +
          '<div style="margin-top:6px; font-size:13px; line-height:1.5;">' + notes + '</div>' +
          '<div style="margin-top:10px; display:flex; gap:8px;">' +
            '<button class="btn btn-ghost btn-sm" data-updedit="' + u.id + '">Düzenle</button>' +
            '<button class="btn btn-ghost btn-sm" data-upddel="' + u.id + '">Sil</button>' +
          '</div>' +
        '</div>';
      }).join('');

      Array.prototype.forEach.call(listEl.querySelectorAll('[data-updedit]'), function (btn) {
        btn.addEventListener('click', function () {
          var id = parseInt(btn.getAttribute('data-updedit'), 10);
          var u = items.filter(function (x) { return x.id === id; })[0];
          if (!u) return;
          editingId = id;
          versionEl.value = u.version || '';
          titleEl.value = u.title || '';
          platformEl.value = u.platform || 'web';
          notesEl.value = u.notes || '';
          statusEl.value = u.status || 'yayinda';
          formTitle.textContent = 'Güncelleme Düzenle: ' + u.version;
          saveBtn.textContent = 'Kaydet';
          cancelBtn.classList.remove('hidden');
          if (msgEl) msgEl.textContent = '';
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });
      Array.prototype.forEach.call(listEl.querySelectorAll('[data-upddel]'), function (btn) {
        btn.addEventListener('click', function () {
          var id = parseInt(btn.getAttribute('data-upddel'), 10);
          if (!confirm('Bu güncelleme silinsin mi?')) return;
          var t = tk();
          if (!t) { toast('Oturum süresi doldu.', 'error'); return; }
          fetch('/api/admin/updates/' + id, { method: 'DELETE', headers: { 'x-admin-token': t } })
            .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
            .then(function () { toast('Güncelleme silindi.', 'success'); if (editingId === id) resetForm(); load(); })
            .catch(function (e) { toast('Silinemedi: ' + e.message, 'error'); });
        });
      });
    }

    function resetForm() {
      editingId = null;
      versionEl.value = '';
      titleEl.value = '';
      platformEl.value = 'web';
      notesEl.value = '';
      statusEl.value = 'yayinda';
      formTitle.textContent = 'Yeni Güncelleme';
      saveBtn.textContent = 'Yayınla';
      cancelBtn.classList.add('hidden');
      if (msgEl) msgEl.textContent = '';
    }

    saveBtn.addEventListener('click', function () {
      var t = tk();
      if (!t) { toast('Oturum süresi doldu, lütfen tekrar giriş yapın.', 'error'); return; }
      var payload = {
        version: versionEl.value.trim(),
        title: titleEl.value.trim(),
        platform: platformEl.value,
        notes: notesEl.value,
        status: statusEl.value
      };
      if (!payload.version || !payload.title) { if (msgEl) msgEl.textContent = 'Sürüm ve başlık zorunlu.'; return; }
      var url = editingId ? '/api/admin/updates/' + editingId : '/api/admin/updates';
      var method = editingId ? 'PUT' : 'POST';
      saveBtn.disabled = true;
      fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json', 'x-admin-token': t },
        body: JSON.stringify(payload)
      })
        .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || ('HTTP ' + r.status)); return d; }); })
        .then(function () {
          toast(editingId ? 'Güncelleme kaydedildi.' : (payload.status === 'yayinda' ? 'Güncelleme yayınlandı!' : 'Taslak kaydedildi.'), 'success');
          resetForm();
          load();
          renderDashUpdates();
        })
        .catch(function (e) { if (msgEl) msgEl.textContent = 'Hata: ' + e.message; })
        .then(function () { saveBtn.disabled = false; });
    });

    cancelBtn.addEventListener('click', resetForm);
    window._reloadUpdatesList = load;
    load();
  }

  // ----- Veri Durumu (kalıcı Postgres / geçici dosya) -----
  function setupStorageHealth() {
    var el = $('storage-health');
    if (!el) return;
    fetch('/api/data-health', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.persistent) {
          el.innerHTML = '<div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">' +
            '<span class="badge badge-success">Kalıcı — Postgres bağlı</span>' +
            '<span class="text-muted">' + escapeHtml(d.hint || '') + '</span></div>';
        } else {
          el.innerHTML = '<div style="display:flex; gap:10px; align-items:flex-start; flex-wrap:wrap;">' +
            '<span class="badge badge-warn">Geçici — dosya modu</span>' +
            '<div class="text-muted" style="flex:1; min-width:220px;">' + escapeHtml(d.hint || '') +
            '<br><b>Adımlar:</b>1) <a href="https://console.neon.tech" target="_blank" style="color:var(--pitch);">Neon</a>\'da ücretsiz Postgres oluşturun ' +
            '2) Connection string\'i kopyalayın 3) Render → saha-3833 → Environment → <code>DATABASE_URL</code> ekleyip Save deyin ' +
            '(sunucu kendiliğinden yeniden başlar ve "Kalıcı veritabanı" logunu yazarsa başarılıdır).</div></div>';
        }
      })
      .catch(function () { el.innerHTML = '<div class="empty-msg">Durum kontrol edilemedi.</div>'; });
  }

  // ----- Site Görünümü (başlık / duyurular) -----
  function setupSiteConfig() {
    var titleEl = $('sc-title');
    if (!titleEl) return;
    var subtitleEl = $('sc-subtitle');
    var bannersEl = $('sc-banners');
    var saveBtn = $('sc-save');
    var msgEl = $('sc-msg');

    function tk() { return window.getAdminToken ? window.getAdminToken() : null; }

    function fill(cfg) {
      titleEl.value = cfg.siteTitle || 'SAHA';
      subtitleEl.value = cfg.siteSubtitle || '';
      bannersEl.value = (cfg.banners || []).map(function (b) {
        return (b.type === 'warn' ? 'warn: ' : b.type === 'success' ? 'ok: ' : '') + b.text;
      }).join('\n');
    }

    function load() {
      fetch('/api/site-config', { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(fill)
        .catch(function () { if (msgEl) msgEl.textContent = 'Ayarlar yüklenemedi.'; });
    }

    saveBtn.addEventListener('click', function () {
      var t = tk();
      if (!t) { toast('Oturum süresi doldu, lütfen tekrar giriş yapın.', 'error'); return; }
      var lines = bannersEl.value.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
      var banners = lines.map(function (l) {
        var type = 'info';
        if (/^warn:\s*/i.test(l)) { type = 'warn'; l = l.replace(/^warn:\s*/i, ''); }
        else if (/^ok:\s*/i.test(l)) { type = 'success'; l = l.replace(/^ok:\s*/i, ''); }
        return { type: type, text: l };
      });
      saveBtn.disabled = true;
      fetch('/api/admin/site-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-admin-token': t },
        body: JSON.stringify({ siteTitle: titleEl.value, siteSubtitle: subtitleEl.value, banners: banners })
      })
        .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || ('HTTP ' + r.status)); return d; }); })
        .then(function () { toast('Site görünümü kaydedildi.', 'success'); if (msgEl) msgEl.textContent = 'Kaydedildi — siteyi yenileyince görünür.'; })
        .catch(function (e) { if (msgEl) msgEl.textContent = 'Hata: ' + e.message; })
        .then(function () { saveBtn.disabled = false; });
    });

    load();
  }

  function renderDashboardExtras() {
    var mostValuable = null;
    for (var j = 0; j < players.length; j++) {
      if (!mostValuable || (players[j].deger || 0) > (mostValuable.deger || 0)) mostValuable = players[j];
    }
    if (mostValuable && $('stat-valuable')) $('stat-valuable').textContent = mostValuable.name + ' (' + (mostValuable.deger || 0) + 'M)';
    renderPowerHistogram();
    renderTopPlayers();
    renderGameLibrary();
  }

  function renderPowerHistogram() {
    var el = $('guc-histogram');
    if (!el) return;
    var buckets = [ { key: '50-59', min: 50, max: 59 }, { key: '60-69', min: 60, max: 69 },
      { key: '70-79', min: 70, max: 79 }, { key: '80-89', min: 80, max: 89 }, { key: '90-99', min: 90, max: 99 } ];
    var counts = buckets.map(function (b) {
      return { key: b.key, count: players.filter(function (p) { return (p.guc || 0) >= b.min && (p.guc || 0) <= b.max; }).length };
    });
    var max = Math.max.apply(null, counts.map(function (c) { return c.count; }).concat([1]));
    el.innerHTML = '<div class="bar-chart">' + counts.map(function (c) {
      var pct = (c.count / max * 100).toFixed(1);
      return '<div class="bar-row">' +
        '<span class="bar-label">' + c.key + '</span>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%;background:linear-gradient(90deg,#f59e0b,#ef4444);"></div>' +
        '<span class="bar-val">' + c.count + '</span>' +
        '</div>';
    }).join('') + '</div>';
  }

  function renderTopPlayers() {
    var el = $('top-players');
    if (!el) return;
    var top = players.slice().sort(function (a, b) { return (b.guc || 0) - (a.guc || 0); }).slice(0, 10);
    el.innerHTML = top.length ? '<div class="bar-chart">' + top.map(function (p, i) {
      var medal = i === 0 ? '' : i === 1 ? '' : i === 2 ? '' : (i + 1) + '.';
      return '<div class="bar-row">' +
        '<span class="bar-label" style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + medal + ' <strong>' + escapeHtml(p.name) + '</strong></span>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + Math.min(100, p.guc) + '%;background:linear-gradient(90deg,#22c55e,#84cc16);"></div>' +
        '<span class="bar-val">' + p.guc + '</span>' +
        '</div>';
    }).join('') + '</div>' : '<div class="empty-msg">Veri yok</div>';
  }

  function getJSON(key) {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; }
  }

  function countRotaPlayers() {
    var total = 0;
    var base = window['ROTA_PLAYERS'] || [];
    if (Array.isArray(base)) total = base.length;
    else if (base && typeof base === 'object') {
      var src = (base.data && base.data.length) ? base.data : [];
      total = src.length;
    }
    total += (getJSON('rota_extra') || []).length;
    return total;
  }

  function countCommonPlayers() {
    var base = window['COMMON_PLAYERS'] || [];
    var n = Array.isArray(base) ? base.length : 0;
    n += (getJSON('common_extra') || []).length;
    return n;
  }

  function countT38Teams() {
    var base = window['TEAMS_ERA'] || [];
    var n = Array.isArray(base) ? base.length : 0;
    n += (getJSON('teams_era_extra') || []).length;
    return n;
  }

  function countK11() {
    var base = window['MATCHES'] || [];
    var n = Array.isArray(base) ? base.length : 0;
    n += (getJSON('kayip11_extra') || []).length;
    return n;
  }

  function renderGameLibrary() {
    var draft = getJSON('draft_extra') || [];
    var kariyer = getJSON('kariyer_extra') || [];
    var izgara = getJSON('izgara9_extra') || [];
    var anagram = getJSON('anagram_extra') || [];

    if ($('g-t38')) $('g-t38').textContent = countT38Teams();
    if ($('g-k11')) $('g-k11').textContent = countK11();
    if ($('g-rota')) $('g-rota').textContent = countRotaPlayers();
    if ($('g-common')) $('g-common').textContent = countCommonPlayers();
    if ($('g-draft')) $('g-draft').textContent = draft.length;
    if ($('g-kariyer')) $('g-kariyer').textContent = kariyer.length;
    if ($('g-izgara')) $('g-izgara').textContent = izgara.length;
    if ($('g-anagram')) $('g-anagram').textContent = anagram.length;
  }

  function renderCharts() {
    renderMevkiChart();
    renderKulupChart();
  }

  function renderMevkiChart() {
    var el = $('mevki-chart');
    if (!el) return;
    var counts = {};
    players.forEach(function (p) {
      var m = p.mevki || 'Diğer';
      counts[m] = (counts[m] || 0) + 1;
    });
    var rows = Object.keys(counts).map(function (k) { return { mevki: k, count: counts[k] }; });
    var max = Math.max.apply(null, rows.map(function (r) { return r.count; }).concat([1]));
    var colors = { 'Kaleci': '#4f8cff', 'Defans': '#22c55e', 'Orta Saha': '#f59e0b', 'Forvet': '#ef4444', 'Kanat': '#a855f7' };
    el.innerHTML = rows.length ? '<div class="bar-chart">' + rows.map(function (r) {
      var pct = (r.count / max * 100).toFixed(1);
      var color = colors[r.mevki] || '#64748b';
      return '<div class="bar-row">' +
        '<span class="bar-label">' + escapeHtml(r.mevki) + '</span>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%;background:' + color + ';"></div>' +
        '<span class="bar-val">' + r.count + '</span>' +
        '</div>';
    }).join('') + '</div>' : '<div class="empty-msg">Veri yok</div>';
  }

  function renderKulupChart() {
    var el = $('kulup-chart');
    if (!el) return;
    var counts = {};
    players.forEach(function (p) {
      if (!p.kulup) return;
      counts[p.kulup] = (counts[p.kulup] || 0) + 1;
    });
    var rows = Object.keys(counts).map(function (k) { return { kulup: k, count: counts[k] }; })
      .sort(function (a, b) { return b.count - a.count; }).slice(0, 10);
    var max = Math.max.apply(null, rows.map(function (r) { return r.count; }).concat([1]));
    el.innerHTML = rows.length ? '<div class="bar-chart">' + rows.map(function (r) {
      var pct = (r.count / max * 100).toFixed(1);
      return '<div class="bar-row">' +
        '<span class="bar-label" style="max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escapeHtml(r.kulup) + '</span>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%;background:linear-gradient(90deg,#22c55e,#4f8cff);"></div>' +
        '<span class="bar-val">' + r.count + '</span>' +
        '</div>';
    }).join('') + '</div>' : '<div class="empty-msg">Veri yok</div>';
  }

  function getFiltered() {
    var search = $('search-input').value.trim().toLowerCase();
    var kulup = $('kulup-filter').value;
    var mevki = $('mevki-filter').value;
    return players.filter(function (p) {
      if (search && !(p.name + ' ' + (p.uyruk || '')).toLowerCase().includes(search)) return false;
      if (kulup && p.kulup !== kulup) return false;
      if (mevki && p.mevki !== mevki) return false;
      return true;
    });
  }

  function gucBadge(guc) {
    var cls = guc >= 85 ? 'guc-high' : guc >= 75 ? 'guc-mid' : 'guc-low';
    return '<span class="badge-guc ' + cls + '">' + guc + '</span>';
  }

  function renderPlayers() {
    var filtered = getFiltered();
    var totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;
    var start = (currentPage - 1) * PAGE_SIZE;
    var pageItems = filtered.slice(start, start + PAGE_SIZE);

    var body = $('players-body');
    $('table-empty').classList.toggle('hidden', pageItems.length > 0);
    body.innerHTML = pageItems.length ? pageItems.map(function (p) {
      return '<tr data-id="' + p.id + '">' +
        '<td data-label="ID">' + p.id + '</td>' +
        '<td data-label="İsim"><strong>' + escapeHtml(p.name) + '</strong></td>' +
        '<td data-label="Takım">' + escapeHtml(p.kulup || '-') + '</td>' +
        '<td data-label="Lig">' + escapeHtml(p.lig || '-') + '</td>' +
        '<td data-label="Mevki">' + escapeHtml(p.mevki || '-') + '</td>' +
        '<td data-label="Yaş">' + (p.yas || '-') + '</td>' +
        '<td data-label="No">' + (p.no || '-') + '</td>' +
        '<td data-label="Güç">' + gucBadge(p.guc) + '</td>' +
        '<td data-label="Değer">' + (p.deger || 0) + 'M</td>' +
        '<td data-label="İşlem"><div class="row-actions">' +
        '<button class="btn-sm edit" data-id="' + p.id + '">Düzenle</button>' +
        '<button class="btn-sm del" data-id="' + p.id + '">Sil</button>' +
        '</div></td></tr>';
    }).join('') : '';

    $('page-info').textContent = 'Sayfa ' + currentPage + '/' + totalPages + ' | ' + filtered.length + ' oyuncu';
    $('prev-btn').disabled = currentPage <= 1;
    $('next-btn').disabled = currentPage >= totalPages;
    var firstBtn2 = $('first-btn'); if (firstBtn2) firstBtn2.disabled = currentPage <= 1;
    var lastBtn2 = $('last-btn'); if (lastBtn2) lastBtn2.disabled = currentPage >= totalPages;
    var jumpInput = $('page-jump');
    if (jumpInput) { jumpInput.max = totalPages; if (document.activeElement !== jumpInput) jumpInput.value = currentPage; }

    var edits = body.querySelectorAll('.btn-sm.edit');
    for (var e = 0; e < edits.length; e++) {
      (function (id) { edits[e].addEventListener('click', function () { openModal(parseInt(id, 10)); }); })(edits[e].dataset.id);
    }
    var dels = body.querySelectorAll('.btn-sm.del');
    for (var d = 0; d < dels.length; d++) {
      (function (id) { dels[d].addEventListener('click', function () { deletePlayer(parseInt(id, 10)); }); })(dels[d].dataset.id);
    }
  }

  function loadTeamFilters() {
    var kulupler = Array.from(new Set(players.map(function (p) { return p.kulup; }).filter(Boolean))).sort();
    var sel = $('kulup-filter');
    if (!sel) return;
    var prevTeam = sel.value;
    sel.innerHTML = '<option value="">Tüm Takımlar</option>' +
      kulupler.map(function (k) { return '<option>' + escapeHtml(k) + '</option>'; }).join('');
    if (prevTeam) { sel.value = prevTeam; }
  }

  function renderAll() {
    loadStats();
    renderCharts();
    loadTeamFilters();
    renderPlayers();
  }

  function openModal(id) {
    id = id || null;
    editingId = id;
    $('modal-title').textContent = id ? 'Oyuncuyu Düzenle' : 'Yeni Oyuncu';
    $('player-form').reset();
    $('f-name').value = ''; $('f-guc').value = '70'; $('f-deger').value = '1';
    $('f-yas').value = '25'; $('f-no').value = '0';
    if (id) {
      var p = null;
      for (var i = 0; i < players.length; i++) { if (players[i].id === id) { p = players[i]; break; } }
      if (p) {
        $('f-name').value = p.name || '';
        $('f-uyruk').value = p.uyruk || '';
        $('f-lig').value = p.lig || '';
        $('f-kulup').value = p.kulup || '';
        $('f-mevki').value = p.mevki || 'Orta Saha';
        $('f-yas').value = p.yas || 25;
        $('f-no').value = p.no || 0;
        $('f-ayak').value = p.ayak || 'Sag';
        $('f-guc').value = p.guc || 70;
        $('f-deger').value = p.deger || 1;
        $('f-zorluk').value = p.zorluk || 3;
      }
    }
    $('player-modal').classList.remove('hidden');
  }

  function closeModal() { $('player-modal').classList.add('hidden'); }

  $('player-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var payload = {
      name: $('f-name').value.trim(),
      uyruk: $('f-uyruk').value.trim(),
      lig: $('f-lig').value.trim(),
      kulup: $('f-kulup').value.trim(),
      mevki: $('f-mevki').value,
      yas: parseInt($('f-yas').value, 10) || 25,
      no: parseInt($('f-no').value, 10) || 0,
      ayak: $('f-ayak').value,
      zorluk: parseInt($('f-zorluk').value, 10) || 3,
      deger: parseInt($('f-deger').value, 10) || 1,
      guc: parseInt($('f-guc').value, 10) || 70
    };
    if (editingId) {
      var idx = -1;
      for (var i = 0; i < players.length; i++) { if (players[i].id === editingId) { idx = i; break; } }
      if (idx !== -1) players[idx] = Object.assign({}, players[idx], payload);
    } else {
      var maxId = 0;
      for (var j = 0; j < players.length; j++) { if (players[j].id > maxId) maxId = players[j].id; }
      players.push(Object.assign({ id: maxId + 1 }, payload));
    }
    saveAll();
    closeModal();
    renderAll();
    toast('Oyuncu kaydedildi.', 'success');
  });

  function deletePlayer(id) {
    if (!confirm('Bu oyuncuyu silmek istediğinize emin misiniz?')) return;
    players = players.filter(function (p) { return p.id !== id; });
    saveAll();
    renderAll();
    toast('Oyuncu silindi.', 'success');
  }

  function download(filename, content, mime) {
    var blob = new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  // KAYIP 11
  var K11_KEY = 'kayip11_extra';
  function getK11Matches() {
    try { return JSON.parse(localStorage.getItem(K11_KEY) || '[]') || []; } catch (e) { return []; }
  }
  function saveK11Matches(list) { localStorage.setItem(K11_KEY, JSON.stringify(list)); }
  function renderK11List() {
    var list = $('k11-list');
    if (!list) return;
    var matches = getK11Matches();
    if (!matches.length) {
      list.innerHTML = '<div class="empty-msg">Henuz ekstra mac eklenmedi. Mevcut maclar data/kayip11-matches.js icinde.</div>';
      return;
    }
    list.innerHTML = matches.map(function (m, i) {
      return '<div class="mini-stat">' +
        '<div class="m-label">' + escapeHtml(m.title) + '</div>' +
        '<div class="m-value" style="font-size:14px;">' + escapeHtml(m.team) + '</div>' +
        '<div style="font-size:12px;color:var(--text-muted);margin-top:4px;">' + (m.players || []).length + ' oyuncu | ' + escapeHtml((m.tags || []).join(', ')) + '</div>' +
        '<button class="btn btn-ghost btn-sm" data-k11del="' + i + '" style="margin-top:8px;">Sil</button>' +
        '</div>';
    }).join('');
    var dels = list.querySelectorAll('[data-k11del]');
    for (var d = 0; d < dels.length; d++) {
      (function (idx) {
        dels[d].addEventListener('click', function () {
          var arr = getK11Matches();
          arr.splice(idx, 1);
          saveK11Matches(arr);
          renderK11List();
          renderGameLibrary();
          toast('Maç silindi.', 'success');
        });
      })(parseInt(dels[d].dataset.k11del, 10));
    }
  }

  function setupK11() {
    var addBtn = $('k11-add');
    var clearBtn = $('k11-clear');
    if (!addBtn) return;
    addBtn.addEventListener('click', function () {
      var id = $('k11-id').value.trim().toLowerCase();
      var title = $('k11-title').value.trim();
      var team = $('k11-team').value.trim();
      var score = $('k11-score').value.trim();
      var tags = $('k11-tags').value.split(',').map(function (t) { return t.trim(); }).filter(Boolean);
      var playersRaw = $('k11-players').value.trim();
      if (!id || !title || !team || !score) { $('k11-status').textContent = 'Uyarı: ID, başlık, takım ve skor zorunludur.'; return; }
      var playersArr = [];
      try { playersArr = JSON.parse(playersRaw); } catch (e) { $('k11-status').textContent = 'Uyarı: Oyuncular JSON geçersiz: ' + e.message; return; }
      if (!Array.isArray(playersArr) || playersArr.length === 0) { $('k11-status').textContent = 'Uyarı: Oyuncular geçerli bir JSON dizisi olmalı.'; return; }
      for (var i = 0; i < playersArr.length; i++) {
        var p = playersArr[i];
        if (!p || p.name === undefined || p.no === undefined || p.pos === undefined || p.x === undefined || p.y === undefined) {
          $('k11-status').textContent = 'Uyarı: Her oyuncu name, no, pos, x, y içermeli.'; return;
        }
      }
      var list = getK11Matches();
      var dup = list.some(function (m) { return m.id === id; });
      if (dup) { $('k11-status').textContent = 'Uyarı: Bu ID zaten mevcut: ' + id; return; }
      list.push({ id: id, title: title, team: team, score: score, tags: tags, players: playersArr });
      saveK11Matches(list);
      renderK11List();
      renderGameLibrary();
      $('k11-id').value = ''; $('k11-title').value = ''; $('k11-team').value = '';
      $('k11-score').value = ''; $('k11-tags').value = ''; $('k11-players').value = '';
      $('k11-status').textContent = 'Başarılı: Maç eklendi.';
      toast('Mac kaydedildi.', 'success');
    });
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!confirm('Tüm ekstra KAYIP 11 maçları silinsin mi?')) return;
        saveK11Matches([]);
        renderK11List();
        renderGameLibrary();
        $('k11-status').textContent = 'Ekstra maçlar temizlendi.';
        toast('Ekstra maçlar temizlendi.', 'success');
      });
    }
    renderK11List();
  }

  // 38-0
  // 38-0 dönem düzenlemeleri artık SUNUCUDA saklanıyor (herkes için ortak).
  // Aşağıdaki fonksiyonlar sunucudan okuyup sunucuya yazıyor.
  var _teamErasCache = null; // { "takimId::donem": [...] }
  var _teamRenamesCache = null; // { "takimId": "Yeni Ad" }

  function fetchTeamErasEdits() {
    return fetch('/api/team-eras').then(function (res) { return res.json(); }).then(function (data) {
      _teamErasCache = data || {};
      return _teamErasCache;
    });
  }
  function fetchTeamRenames() {
    return fetch('/api/team-renames').then(function (res) { return res.json(); }).then(function (data) {
      _teamRenamesCache = data || {};
      return _teamRenamesCache;
    });
  }
  function getExistingTeams() {
    var src = window['TEAMS_ERA'] || [];
    var renames = _teamRenamesCache || {};
    var result = src.map(function (t) {
      return { id: t.id, name: renames[t.id] || t.name, eras: t.eras || {} };
    });
    var extras = _t38ExtrasCache || [];
    for (var i = 0; i < extras.length; i++) {
      var t = extras[i];
      if (!t || !t.id) continue;
      var found = false;
      for (var j = 0; j < result.length; j++) { if (result[j].id === t.id) { found = true; break; } }
      if (found) continue;
      result.push({ id: t.id, name: t.name || t.id, eras: t.eras || {} });
    }
    return result;
  }
  function getEffectiveSquad(teamId, era) {
    var teams = getExistingTeams();
    var t = null;
    for (var i = 0; i < teams.length; i++) if (teams[i].id === teamId) { t = teams[i]; break; }
    if (!t) return [];
    var base = (t.eras[era] || []);
    var edits = _teamErasCache || {};
    var key = teamId + '::' + era;
    if (edits[key]) return edits[key].slice();
    return base.slice();
  }
  function entryName(e) { return (e && typeof e === 'object') ? e.name : String(e); }
  function entryRepr(e) {
    if (e && typeof e === 'object') {
      var pos = e.pos || '?';
      var ovr = e.ovr != null ? e.ovr : '?';
      return '<b>' + escapeHtml(e.name) + '</b> <span style="opacity:.75;font-size:11px;">(' + escapeHtml(pos) + ' | ' + ovr + ')</span>';
    }
    return escapeHtml(e);
  }
  function squadHasName(list, name) {
    var target = String(name).trim();
    for (var i = 0; i < list.length; i++) {
      if (entryName(list[i]).trim().toLowerCase() === target.toLowerCase()) return true;
    }
    return false;
  }
  function saveEffectiveSquad(teamId, era, squad) {
    var token = window.getAdminToken ? window.getAdminToken() : null;
    if (!token) { toast('Oturum süresi doldu, lütfen tekrar giriş yapın.', 'error'); return Promise.reject(new Error('no token')); }
    var key = teamId + '::' + era;
    if (!_teamErasCache) _teamErasCache = {};
    _teamErasCache[key] = squad;
    return fetch('/api/admin/team-eras/' + teamId + '/' + era, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({ players: squad })
    }).then(function (res) {
      if (!res.ok) throw new Error('Sunucuya kaydedilemedi (' + res.status + ')');
    });
  }

  var _t38TeamSel = null;
  var _t38EraSel = null;
  var _t38Teams = [];

  function refreshT38EditTeams() {
    if (!_t38TeamSel) return;
    _t38Teams = getExistingTeams();
    var prevVal = _t38TeamSel.value;
    _t38TeamSel.innerHTML = '<option value="">Takım seçin...</option>' +
      _t38Teams.map(function (t) { return '<option value="' + escapeHtml(t.id) + '">' + escapeHtml(t.name) + '</option>'; }).join('');
    if (prevVal) {
      var stillThere = false;
      for (var i = 0; i < _t38Teams.length; i++) if (_t38Teams[i].id === prevVal) { stillThere = true; break; }
      if (stillThere) _t38TeamSel.value = prevVal;
    }
    if (_t38EraSel) { _t38EraSel.innerHTML = '<option value="">Dönem seçin...</option>'; }
    var teraSel = document.getElementById('tera-team');
    if (teraSel) {
      var prevTera = teraSel.value;
      teraSel.innerHTML = '<option value="">Takım seçin...</option>' +
        _t38Teams.map(function (t) { return '<option value="' + escapeHtml(t.id) + '">' + escapeHtml(t.name) + '</option>'; }).join('');
      if (prevTera) {
        var stillTera = false;
        for (var j = 0; j < _t38Teams.length; j++) if (_t38Teams[j].id === prevTera) { stillTera = true; break; }
        if (stillTera) teraSel.value = prevTera;
      }
    }
  }

  function setupT38Edit() {
    var teamSel = $('t38-edit-team');
    var eraSel = $('t38-edit-era');
    var playersBox = $('t38-edit-players');
    var addBtn = $('t38-edit-add');
    var manualBtn = $('t38-edit-manual');
    var resetBtn = $('t38-edit-reset');
    var saveBtn = $('t38-edit-save');
    var statusEl = $('t38-edit-status');
    if (!teamSel || !eraSel) return;
    if (statusEl) statusEl.textContent = 'Yükleniyor...';

    Promise.all([fetchTeamErasEdits(), fetchTeamRenames()]).then(function () {
      _t38TeamSel = teamSel;
      _t38EraSel = eraSel;
      _t38Teams = getExistingTeams();
      var teams = _t38Teams;
      teamSel.innerHTML = '<option value="">Takım seçin...</option>' +
        _t38Teams.map(function (t) { return '<option value="' + escapeHtml(t.id) + '">' + escapeHtml(t.name) + '</option>'; }).join('');
      var teraSel = document.getElementById('tera-team');
      if (teraSel) { teraSel.innerHTML = teamSel.innerHTML; }
      if (statusEl) statusEl.textContent = '';
      syncRenameField();
    }).catch(function (err) {
      if (statusEl) statusEl.textContent = ' Veri alınamadı: ' + err.message;
    });

    function getPosCategory(pos) {
      var p = String(pos || '').toLowerCase();
      if (p.indexOf('kaleci') !== -1) return { tag: 'pos-kl', label: 'KL' };
      if (p.indexOf('bek') !== -1 || p.indexOf('stoper') !== -1 || p.indexOf('defans') !== -1) return { tag: 'pos-def', label: 'DEF' };
      if (p.indexOf('forvet') !== -1 || p.indexOf('santrafor') !== -1) return { tag: 'pos-fwd', label: 'FOR' };
      return { tag: 'pos-mid', label: 'ORT' };
    }

    function renderEraPills() {
      var pillsBox = $('t38-era-pills');
      if (!pillsBox) return;
      var t = null;
      for (var i = 0; i < _t38Teams.length; i++) if (_t38Teams[i].id === teamSel.value) { t = _t38Teams[i]; break; }
      if (!t || !t.eras) { pillsBox.innerHTML = ''; return; }
      var eras = Object.keys(t.eras);
      pillsBox.innerHTML = eras.map(function (era) {
        var active = (era === eraSel.value) ? ' active' : '';
        return '<button type="button" class="t38-era-pill' + active + '" data-era="' + escapeHtml(era) + '">' + escapeHtml(era) + '</button>';
      }).join('');
      var pillBtns = pillsBox.querySelectorAll('.t38-era-pill');
      for (var pi = 0; pi < pillBtns.length; pi++) {
        (function (b) {
          b.addEventListener('click', function () {
            eraSel.value = b.dataset.era;
            renderEraPills();
            renderEditPlayers();
          });
        })(pillBtns[pi]);
      }
    }

    function fillEras() {
      eraSel.innerHTML = '<option value="">Dönem seçin...</option>';
      var t = null;
      for (var i = 0; i < _t38Teams.length; i++) if (_t38Teams[i].id === teamSel.value) { t = _t38Teams[i]; break; }
      if (!t) { renderEraPills(); return; }
      var keys = Object.keys(t.eras);
      keys.forEach(function (era) {
        var opt = document.createElement('option');
        opt.value = era; opt.textContent = era;
        eraSel.appendChild(opt);
      });
      if (keys.length && !eraSel.value) {
        eraSel.value = keys[keys.length - 1];
      }
      renderEraPills();
    }
      function renderEditPlayers() {
        var teamId = teamSel.value;
        var era = eraSel.value;
        if (!teamId || !era) {
          playersBox.innerHTML = '<div class="empty-msg">Takım ve dönem seçin.</div>';
          return;
        }
        var squad = getEffectiveSquad(teamId, era);
        if (!squad.length) {
          playersBox.innerHTML = '<div class="empty-msg">Bu dönem için oyuncu listesi boş.</div>';
          return;
        }
        var POS10 = ['Kaleci','Stoper','Sol Bek','Sağ Bek','Ön Libero','Orta Saha','On Numara','Sol Kanat','Sağ Kanat','Forvet'];

        var counts = { kl: 0, def: 0, mid: 0, fwd: 0 };
        squad.forEach(function (en) {
          var p = (en && typeof en === 'object' && en.pos) ? en.pos : 'Orta Saha';
          var cat = getPosCategory(p).label;
          if (cat === 'KL') counts.kl++;
          else if (cat === 'DEF') counts.def++;
          else if (cat === 'FOR') counts.fwd++;
          else counts.mid++;
        });

        var isComplete = squad.length === 22 && counts.kl === 2;
        var badgeCls = isComplete ? 't38-count-badge' : 't38-count-badge incomplete';

        var summaryHtml = '<div class="t38-summary-bar">' +
          '<div><span class="' + badgeCls + '"> ' + squad.length + ' / 22 Oyuncu</span></div>' +
          '<div class="t38-pos-breakdown">' +
            '<span class="t38-pos-chip"> KL: ' + counts.kl + '/2</span>' +
            '<span class="t38-pos-chip"> DEF: ' + counts.def + '/8</span>' +
            '<span class="t38-pos-chip"> ORT: ' + counts.mid + '/6</span>' +
            '<span class="t38-pos-chip"> FOR: ' + counts.fwd + '/6</span>' +
          '</div>' +
        '</div>';

        var listHtml = '<div class="t38-squad-grid">' + squad.map(function (entry, i) {
          var eName = (entry && typeof entry === 'object') ? entry.name : String(entry);
          var ePos = (entry && typeof entry === 'object' && entry.pos) ? entry.pos : 'Orta Saha';
          var eOvr = (entry && typeof entry === 'object' && entry.ovr != null) ? entry.ovr : 75;
          var posInfo = getPosCategory(ePos);

          return '<div class="t38-player-card" id="t38-pcard-' + i + '">' +
            '<div class="t38-player-info">' +
              '<span class="t38-pos-tag ' + posInfo.tag + '">' + escapeHtml(posInfo.label) + '</span>' +
              '<div style="min-width:0;">' +
                '<div class="t38-player-name">' + escapeHtml(eName) + '</div>' +
                '<div style="font-size:11px;color:var(--text-muted);">' + escapeHtml(ePos) + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="t38-player-actions">' +
              '<span class="t38-ovr-pill">' + eOvr + '</span>' +
              '<button type="button" class="t38-act-btn edit-btn" data-t38edit="' + i + '" title="Düzenle"></button>' +
              '<button type="button" class="t38-act-btn del-btn" data-t38rem="' + i + '" title="Çıkar"></button>' +
            '</div>' +
          '</div>';
        }).join('') + '</div>';

        playersBox.innerHTML = summaryHtml + listHtml;

        var edits = playersBox.querySelectorAll('[data-t38edit]');
        for (var ei = 0; ei < edits.length; ei++) {
          (function (idx) {
            edits[ei].addEventListener('click', function () {
              var teamIdE = teamSel.value, eraE = eraSel.value;
              var cur0 = getEffectiveSquad(teamIdE, eraE);
              var en = cur0[idx];
              var eName = (en && typeof en === 'object') ? en.name : String(en);
              var ePos = (en && typeof en === 'object' && en.pos) ? en.pos : 'Orta Saha';
              var eOvr = (en && typeof en === 'object' && en.ovr != null) ? en.ovr : 75;
              var card = document.getElementById('t38-pcard-' + idx);
              if (!card) return;

              card.className = 't38-inline-edit-box';
              card.innerHTML = '<div style="font-weight:700;font-size:13px;color:var(--text-strong);">Oyuncuyu Düzenle</div>' +
                '<div class="t38-inline-edit-grid">' +
                  '<label style="margin:0;font-size:12px;">İsim<input data-f="n" class="input full" value="' + escapeHtml(eName).replace(/"/g,'&quot;') + '" style="margin-top:4px;"></label>' +
                  '<label style="margin:0;font-size:12px;">Mevki<select data-f="p" class="input full" style="margin-top:4px;">' +
                    POS10.map(function(o){return '<option'+(o===ePos?' selected':'')+'>'+o+'</option>';}).join('') +
                  '</select></label>' +
                  '<label style="margin:0;font-size:12px;">Güç (40-99)<input data-f="o" type="number" min="40" max="99" class="input full" value="' + eOvr + '" style="margin-top:4px;"></label>' +
                '</div>' +
                '<div class="t38-inline-edit-actions">' +
                  '<button type="button" data-f="no" class="btn btn-ghost btn-sm"> Vazgeç</button>' +
                  '<button type="button" data-f="ok" class="btn btn-success btn-sm"> Güncelle</button>' +
                '</div>';

              var q = function(sel){ return card.querySelector(sel); };
              q('[data-f="no"]').addEventListener('click', function(){ renderEditPlayers(); });
              q('[data-f="ok"]').addEventListener('click', function(){
                var nn = (q('[data-f="n"]').value || '').trim();
                if (!nn) { if (statusEl) statusEl.textContent = ' Oyuncu adı boş olamaz.'; return; }
                var np = q('[data-f="p"]').value;
                var no = parseInt(q('[data-f="o"]').value, 10);
                if (isNaN(no)) no = 75;
                no = Math.max(40, Math.min(99, no));
                var cur1 = getEffectiveSquad(teamIdE, eraE);
                cur1[idx] = { name: nn, pos: np, ovr: no };
                if (statusEl) statusEl.textContent = 'Kaydediliyor...';
                saveEffectiveSquad(teamIdE, eraE, cur1).then(function(){
                  renderEditPlayers();
                  if (statusEl) statusEl.textContent = ' ' + nn + ' güncellendi.';
                  toast('Oyuncu güncellendi.', 'success');
                }).catch(function(err){
                  if (statusEl) statusEl.textContent = ' Hata: ' + err.message;
                });
              });
              var nameFld = q('[data-f="n"]'); if (nameFld) { nameFld.focus(); nameFld.select(); }
            });
          })(parseInt(edits[ei].dataset.t38edit, 10));
        }

        var rems = playersBox.querySelectorAll('[data-t38rem]');
        for (var r = 0; r < rems.length; r++) {
          (function (idx) {
            rems[r].addEventListener('click', function () {
              var teamId2 = teamSel.value, era2 = eraSel.value;
              var cur = getEffectiveSquad(teamId2, era2);
              var target = cur[idx];
              var tName = (target && typeof target === 'object') ? target.name : String(target);
              if (!confirm(tName + ' kadrodan çıkarılsın mı?')) return;
              cur.splice(idx, 1);
              if (statusEl) statusEl.textContent = 'Kaydediliyor...';
              saveEffectiveSquad(teamId2, era2, cur).then(function () {
                renderEditPlayers();
                if (statusEl) statusEl.textContent = ' ' + tName + ' çıkarıldı.';
                toast(tName + ' çıkarıldı.', 'success');
              }).catch(function (err) {
                if (statusEl) statusEl.textContent = ' Hata: ' + err.message;
              });
            });
          })(parseInt(rems[r].dataset.t38rem, 10));
        }
      }
      teamSel.addEventListener('change', function () { fillEras(); renderEraPills(); renderEditPlayers(); syncRenameField(); });
      eraSel.addEventListener('change', function () { renderEraPills(); renderEditPlayers(); });
      var nameInput = $('t38-edit-name');
      var renameBtn = $('t38-rename-btn');
      var renameClear = $('t38-rename-clear');
      var renameStatus = $('t38-rename-status');
      function syncRenameField() {
        if (!nameInput || !teamSel.value) return;
        var renames = _teamRenamesCache || {};
        if (renames[teamSel.value]) { nameInput.value = renames[teamSel.value]; }
        else {
          var t = null;
          for (var i = 0; i < _t38Teams.length; i++) if (_t38Teams[i].id === teamSel.value) { t = _t38Teams[i]; break; }
          nameInput.value = t ? t.name : '';
        }
        updateRenameStatus();
      }
      function updateRenameStatus() {
        if (!renameStatus) return;
        var renames = _teamRenamesCache || {};
        renameStatus.textContent = renames[teamSel.value] ? 'Bu takım için yeniden adlandırma aktif.' : '';
      }
      if (renameBtn) {
        renameBtn.addEventListener('click', function () {
          var teamId = teamSel.value;
          if (!teamId) { if (renameStatus) renameStatus.textContent = 'Önce takım seçin.'; return; }
          var newName = (nameInput.value || '').trim();
          if (!newName) { if (renameStatus) renameStatus.textContent = 'Takım adı boş olamaz.'; return; }
          var tk = window.getAdminToken ? window.getAdminToken() : null;
          if (!tk) { toast('Oturum süresi doldu.', 'error'); return; }
          fetch('/api/admin/team-renames/' + teamId, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'x-admin-token': tk },
            body: JSON.stringify({ name: newName })
          }).then(function (res) {
            if (!res.ok) throw new Error('Sunucu hatasi');
            _teamRenamesCache[teamId] = newName;
            syncRenameField();
            refreshT38EditTeams();
            toast('Takım adı düzenlendi.', 'success');
          }).catch(function (err) {
            if (renameStatus) renameStatus.textContent = 'Hata: ' + err.message;
          });
        });
      }
      if (renameClear) {
        renameClear.addEventListener('click', function () {
          var teamId = teamSel.value;
          if (!teamId) return;
          var tk = window.getAdminToken ? window.getAdminToken() : null;
          if (!tk) { toast('Oturum süresi doldu.', 'error'); return; }
          fetch('/api/admin/team-renames/' + teamId, {
            method: 'DELETE',
            headers: { 'x-admin-token': tk }
          }).then(function (res) {
            if (!res.ok) throw new Error('Silinemedi');
            delete _teamRenamesCache[teamId];
            syncRenameField();
            refreshT38EditTeams();
            toast('Değişiklik sıfırlandı.', 'success');
          }).catch(function (err) {
            if (renameStatus) renameStatus.textContent = 'Hata: ' + err.message;
          });
        });
      }
      var fastNameInput = document.getElementById('t38-fast-name');
      var fastPosSelect = document.getElementById('t38-fast-pos');
      var fastOvrInput = document.getElementById('t38-fast-ovr');
      var fastAddBtn = document.getElementById('t38-fast-add');

      function fastAddPlayer() {
        if (!fastNameInput) return;
        var name = (fastNameInput.value || '').trim();
        if (!name) { if (statusEl) statusEl.textContent = ' Oyuncu adı girmediniz.'; return; }
        var teamId = teamSel.value, era = eraSel.value;
        if (!teamId || !era) { if (statusEl) statusEl.textContent = ' Önce takım ve dönem seçin.'; return; }
        var cur = getEffectiveSquad(teamId, era);
        if (squadHasName(cur, name)) { if (statusEl) statusEl.textContent = ' Bu oyuncu zaten listede.'; return; }
        var mevki = fastPosSelect ? fastPosSelect.value : 'Orta Saha';
        var ovrRaw = fastOvrInput ? (fastOvrInput.value || '').trim() : '';
        var ovr = parseInt(ovrRaw, 10);
        if (isNaN(ovr)) ovr = 75;
        ovr = Math.max(40, Math.min(99, ovr));
        cur.push({ name: name, pos: mevki, ovr: ovr });
        if (statusEl) statusEl.textContent = 'Kaydediliyor...';
        fastNameInput.disabled = true; if(fastAddBtn) fastAddBtn.disabled = true;
        saveEffectiveSquad(teamId, era, cur).then(function () {
          fastNameInput.disabled = false; if(fastAddBtn) fastAddBtn.disabled = false;
          renderEditPlayers();
          fastNameInput.value = '';
          if(fastOvrInput) fastOvrInput.value = '';
          fastNameInput.focus();
          if (statusEl) statusEl.textContent = ' Eklendi ve kaydedildi.';
          toast('Oyuncu eklendi.', 'success');
        }).catch(function (err) {
          fastNameInput.disabled = false; if(fastAddBtn) fastAddBtn.disabled = false;
          if (statusEl) statusEl.textContent = ' Hata: ' + err.message;
        });
      }

      if (fastAddBtn) {
        fastAddBtn.addEventListener('click', fastAddPlayer);
      }
      if (fastNameInput) {
        fastNameInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                fastAddPlayer();
            }
        });
      }
      if (fastOvrInput) {
        fastOvrInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                fastAddPlayer();
            }
        });
      }
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        var teamId = teamSel.value, era = eraSel.value;
        if (!teamId || !era) { if (statusEl) statusEl.textContent = 'Uyarı: Önce takım ve dönem seçin.'; return; }
        if (!confirm('Bu döneme ait tüm düzenlemeler silinip orijinal kadro geri gelecek. Emin misiniz?')) return;
        var tk = token();
        if (!tk) { toast('Oturum süresi doldu.', 'error'); return; }
        fetch('/api/admin/team-eras/' + teamId + '/' + era, {
          method: 'DELETE',
          headers: { 'x-admin-token': tk }
        }).then(function (res) {
          if (!res.ok) throw new Error('Sıfırlanamadı');
          if (_teamErasCache) delete _teamErasCache[teamId + '::' + era];
          renderEditPlayers();
          if (statusEl) statusEl.textContent = 'Dönem sıfırlandı.';
        }).catch(function (err) {
          if (statusEl) statusEl.textContent = ' Hata: ' + err.message;
        });
      });
    }
    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        var teamId = teamSel.value, era = eraSel.value;
        if (!teamId || !era) { if (statusEl) statusEl.textContent = 'Uyarı: Önce takım ve dönem seçin.'; return; }
        var cur = getEffectiveSquad(teamId, era);
        if (statusEl) statusEl.textContent = 'Kaydediliyor...';
        saveEffectiveSquad(teamId, era, cur).then(function () {
          if (statusEl) statusEl.textContent = 'Donem kadrosu kaydedildi.';
          toast('Donem kadrosu kaydedildi.', 'success');
        }).catch(function (err) {
          if (statusEl) statusEl.textContent = ' Hata: ' + err.message;
        });
      });
    }
    renderEditPlayers();
  }

  // 38-0 Ekstra Takimlar - artik SUNUCUDA saklanir (localStorage degil)
  var _t38ExtrasCache = [];

  function fetchT38Extras() {
    var tk = window.getAdminToken ? window.getAdminToken() : null;
    return fetch('/api/team-extras').then(function(r) { return r.ok ? r.json() : []; }).then(function(data) {
      _t38ExtrasCache = data || [];
      return _t38ExtrasCache;
    }).catch(function() { _t38ExtrasCache = []; return []; });
  }

  function getT38Teams() { return _t38ExtrasCache || []; }

  function renderT38List() {
    var list = $('t38-list');
    if (!list) return;
    var teams = getT38Teams();
    if (!teams.length) {
      list.innerHTML = '<div class="empty-msg">Henuz ekstra takim eklenmedi. Mevcut takimlar data/teams.js icinde.</div>';
      return;
    }
    list.innerHTML = teams.map(function (t, i) {
      var eraCount = Object.keys(t.eras || {}).length;
      var totalPlayers = 0;
      for (var k in (t.eras || {})) if (t.eras.hasOwnProperty(k)) totalPlayers += t.eras[k].length;
      return '<div class="mini-stat">' +
        '<div class="m-label">' + escapeHtml(t.name) + '</div>' +
        '<div class="m-value" style="font-size:18px;">' + eraCount + ' donem | ' + totalPlayers + ' oyuncu</div>' +
        '<div style="font-size:12px;color:var(--text-muted);margin-top:4px;">' + Object.keys(t.eras || {}).map(escapeHtml).join(', ') + '</div>' +
        '<button class="btn btn-ghost btn-sm" data-t38del="' + escapeHtml(t.id) + '" style="margin-top:8px;">Sil</button>' +
        '</div>';
    }).join('');
    var dels = list.querySelectorAll('[data-t38del]');
    for (var d = 0; d < dels.length; d++) {
      (function (teamId) {
        dels[d].addEventListener('click', function () {
          var tk = window.getAdminToken ? window.getAdminToken() : null;
          if (!tk) { toast('Oturum süresi doldu.', 'error'); return; }
          fetch('/api/admin/team-extras/' + teamId, {
            method: 'DELETE',
            headers: { 'x-admin-token': tk }
          }).then(function(res) {
            if (!res.ok) throw new Error('Silinemedi');
            return fetchT38Extras();
          }).then(function() {
            renderT38List();
            renderGameLibrary();
            if (typeof refreshT38EditTeams === 'function') refreshT38EditTeams();
            toast('Takım silindi.', 'success');
          }).catch(function(err) { toast('Hata: ' + err.message, 'error'); });
        });
      })(dels[d].dataset.t38del);
    }
  }
  function addT38EraRow() {
    var container = $('t38-eras-container');
    if (!container) return;
    var row = document.createElement('div');
    row.className = 'form-grid t38-era-row';
    row.innerHTML = '<label>Donem Adi<input type="text" class="t38-era-name" placeholder="2020ler"></label>' +
      '<label>Oyuncular (virgulle ayir)<input type="text" class="t38-era-players" placeholder="Victor Osimhen, Mauro Icardi, ..."></label>';
    container.appendChild(row);
  }
  function setupT38() {
    var addBtn = $('t38-save');
    var clearBtn = $('t38-clear');
    var addEraBtn = $('t38-add-era');
    if (!addBtn) return;
    if (addEraBtn) addEraBtn.addEventListener('click', addT38EraRow);
    // Sayfa yuklenince sunucudan ekstra takimlari cek
    fetchT38Extras().then(function() { renderT38List(); });
    addBtn.addEventListener('click', function () {
      var name = $('t38-name').value.trim();
      var id = $('t38-id').value.trim().toLowerCase();
      if (!name || !id) { $('t38-status').textContent = 'Uyarı: Takım adı ve ID zorunludur.'; return; }
      var eras = {};
      var rows = document.querySelectorAll('.t38-era-row');
      var valid = 0;
      for (var i = 0; i < rows.length; i++) {
        var eraName = rows[i].querySelector('.t38-era-name').value.trim();
        var playersRaw = rows[i].querySelector('.t38-era-players').value.trim();
        if (!eraName || !playersRaw) continue;
        var parsed = smartParsePlayers(playersRaw); var players = parsed.map(function (p) { return p.name; }).filter(Boolean);
        if (players.length) { eras[eraName] = players; valid++; }
      }
      if (!valid) { $('t38-status').textContent = 'Uyarı: En az bir dönem ve oyuncu listesi girin.'; return; }
      var tk = window.getAdminToken ? window.getAdminToken() : null;
      if (!tk) { toast('Oturum süresi doldu.', 'error'); return; }
      fetch('/api/admin/team-extras', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-token': tk },
        body: JSON.stringify({ id: id, name: name, eras: eras })
      }).then(function(res) {
        if (!res.ok) return res.json().then(function(d) { throw new Error(d.error || 'Hata'); });
        return fetchT38Extras();
      }).then(function() {
        renderT38List();
        renderGameLibrary();
        if (typeof refreshT38EditTeams === 'function') refreshT38EditTeams();
        $('t38-name').value = ''; $('t38-id').value = '';
        $('t38-eras-container').innerHTML = '';
        addT38EraRow();
        $('t38-status').textContent = 'Takim sunucuya kaydedildi.';
        toast('Takim kaydedildi (kalici).', 'success');
      }).catch(function(err) {
        $('t38-status').textContent = 'Hata: ' + err.message;
      });
    });
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!confirm('Tüm ekstra 38-0 takımları silinsin mi?')) return;
        var tk = window.getAdminToken ? window.getAdminToken() : null;
        if (!tk) { toast('Oturum süresi doldu.', 'error'); return; }
        var teams = getT38Teams();
        Promise.all(teams.map(function(t) {
          return fetch('/api/admin/team-extras/' + t.id, {
            method: 'DELETE', headers: { 'x-admin-token': tk }
          });
        })).then(function() {
          return fetchT38Extras();
        }).then(function() {
          renderT38List();
          renderGameLibrary();
          $('t38-status').textContent = 'Ekstra takımlar temizlendi.';
          toast('Ekstra takımlar temizlendi.', 'success');
        });
      });
    }
  }

  // ROTA
  var ROTA_KEY = 'rota_extra';
  function getRotaExtras() { try { return JSON.parse(localStorage.getItem(ROTA_KEY) || '[]') || []; } catch (e) { return []; } }
  function saveRotaExtras(list) { localStorage.setItem(ROTA_KEY, JSON.stringify(list)); }
  function renderRotaList() {
    var list = $('rota-list');
    if (!list) return;
    var extras = getRotaExtras();
    if (!extras.length) {
      list.innerHTML = '<div class="empty-msg">Henuz ekstra rota eklenmedi. Mevcut rotalar data/rota-players.js icinde.</div>';
      return;
    }
    list.innerHTML = extras.map(function (p, i) {
      return '<div class="mini-stat">' +
        '<div class="m-label">' + escapeHtml(p.name) + '</div>' +
        '<div class="m-value" style="font-size:14px;">Zorluk: ' + p.zorluk + '</div>' +
        '<div style="font-size:12px;color:var(--text-muted);margin-top:4px;">' + escapeHtml((p.route || []).join(' -> ')) + '</div>' +
        '<button class="btn btn-ghost btn-sm" data-rotadel="' + i + '" style="margin-top:8px;">Sil</button>' +
        '</div>';
    }).join('');
    var dels = list.querySelectorAll('[data-rotadel]');
    for (var d = 0; d < dels.length; d++) {
      (function (idx) {
        dels[d].addEventListener('click', function () {
          var arr = getRotaExtras();
          arr.splice(idx, 1);
          saveRotaExtras(arr);
          renderRotaList();
          renderGameLibrary();
          toast('Rota silindi.', 'success');
        });
      })(parseInt(dels[d].dataset.rotadel, 10));
    }
  }
  function setupRota() {
    var addBtn = $('rota-add');
    var clearBtn = $('rota-clear');
    if (!addBtn) return;
    addBtn.addEventListener('click', function () {
      var name = $('rota-name').value.trim();
      var zorluk = parseInt($('rota-zorluk').value, 10) || 1;
      var routeRaw = $('rota-route').value.trim();
      if (!name || !routeRaw) { $('rota-status').textContent = 'Uyarı: Oyuncu adı ve rota zorunludur.'; return; }
      var route = routeRaw.split(',').map(function (c) { return c.trim(); }).filter(Boolean);
      if (route.length < 1) { $('rota-status').textContent = 'Uyarı: Rota en az 1 ülke içermeli.'; return; }
      var list = getRotaExtras();
      var dup = list.some(function (p) { return p.name.toLowerCase() === name.toLowerCase(); });
      if (dup) { $('rota-status').textContent = 'Uyarı: Bu oyuncu zaten ekli.'; return; }
      list.push({ name: name, route: route, zorluk: zorluk });
      saveRotaExtras(list);
      renderRotaList();
      renderGameLibrary();
      $('rota-name').value = ''; $('rota-route').value = '';
      $('rota-status').textContent = 'Rota eklendi.';
      toast('Rota kaydedildi.', 'success');
    });
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!confirm('Tüm ekstra ROTA rotaları silinsin mi?')) return;
        saveRotaExtras([]);
        renderRotaList();
        renderGameLibrary();
        $('rota-status').textContent = 'Ekstra rotalar temizlendi.';
        toast('Ekstra rotalar temizlendi.', 'success');
      });
    }
    renderRotaList();
  }

  // ORTAK FC
  var COMMON_KEY = 'common_extra';
  function getCommonExtras() { try { return JSON.parse(localStorage.getItem(COMMON_KEY) || '[]') || []; } catch (e) { return []; } }
  function saveCommonExtras(list) { localStorage.setItem(COMMON_KEY, JSON.stringify(list)); }
  function renderCommonList() {
    var list = $('common-list');
    if (!list) return;
    var extras = getCommonExtras();
    if (!extras.length) {
      list.innerHTML = '<div class="empty-msg">Henuz ekstra oyuncu eklenmedi. Mevcut oyuncular data/common-players.js icinde.</div>';
      return;
    }
    list.innerHTML = extras.map(function (p, i) {
      return '<div class="mini-stat">' +
        '<div class="m-label">' + escapeHtml(p.player) + '</div>' +
        '<div class="m-value" style="font-size:14px;">' + escapeHtml(p.team1) + ' | ' + escapeHtml(p.team2) + '</div>' +
        '<div style="font-size:12px;color:var(--text-muted);margin-top:4px;">Zorluk: ' + p.zorluk + '</div>' +
        '<button class="btn btn-ghost btn-sm" data-commondel="' + i + '" style="margin-top:8px;">Sil</button>' +
        '</div>';
    }).join('');
    var dels = list.querySelectorAll('[data-commondel]');
    for (var d = 0; d < dels.length; d++) {
      (function (idx) {
        dels[d].addEventListener('click', function () {
          var arr = getCommonExtras();
          arr.splice(idx, 1);
          saveCommonExtras(arr);
          renderCommonList();
          renderGameLibrary();
          toast('Oyuncu silindi.', 'success');
        });
      })(parseInt(dels[d].dataset.commondel, 10));
    }
  }
  function setupCommon() {
    var addBtn = $('common-add');
    var clearBtn = $('common-clear');
    if (!addBtn) return;
    addBtn.addEventListener('click', function () {
      var name = $('common-name').value.trim();
      var team1 = $('common-team1').value.trim();
      var team2 = $('common-team2').value.trim();
      var zorluk = parseInt($('common-zorluk').value, 10) || 3;
      var ipucu = $('common-ipucu').value.trim();
      if (!name || !team1 || !team2) { $('common-status').textContent = 'Uyarı: Oyuncu adı ve iki takım zorunludur.'; return; }
      var list = getCommonExtras();
      var dup = list.some(function (p) { return p.player.toLowerCase() === name.toLowerCase(); });
      if (dup) { $('common-status').textContent = 'Uyarı: Bu oyuncu zaten ekli.'; return; }
      var maxId = 0;
      for (var i = 0; i < list.length; i++) if (list[i].id > maxId) maxId = list[i].id;
      list.push({ id: maxId + 1, player: name, team1: team1, team2: team2, zorluk: zorluk, ipucu: ipucu });
      saveCommonExtras(list);
      renderCommonList();
      renderGameLibrary();
      $('common-name').value = ''; $('common-team1').value = ''; $('common-team2').value = ''; $('common-ipucu').value = '';
      $('common-status').textContent = 'Oyuncu eklendi.';
      toast('Oyuncu kaydedildi.', 'success');
    });
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!confirm('Tüm ekstra ORTAK FUTBOLCU oyuncular silinsin mi?')) return;
        saveCommonExtras([]);
        renderCommonList();
        renderGameLibrary();
        $('common-status').textContent = 'Ekstra oyuncular temizlendi.';
        toast('Ekstra oyuncular temizlendi.', 'success');
      });
    }
    renderCommonList();
  }

  // DRAFT
  var DRAFT_KEY = 'draft_extra';
  function getDraftExtras() { try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || '[]') || []; } catch (e) { return []; } }
  function saveDraftExtras(list) { localStorage.setItem(DRAFT_KEY, JSON.stringify(list)); }
  function renderDraftList() {
    var list = $('draft-list');
    if (!list) return;
    var extras = getDraftExtras();
    if (!extras.length) {
      list.innerHTML = '<div class="empty-msg">Henuz ekstra oyuncu eklenmedi.</div>';
      return;
    }
    list.innerHTML = extras.map(function (p, i) {
      var power = Math.min(99, Math.floor(75 + (parseInt(p.fee, 10) || 0) / 4));
      return '<div class="mini-stat">' +
        '<div class="m-label">' + escapeHtml(p.name) + '</div>' +
        '<div class="m-value" style="font-size:14px;">' + p.fee + 'M | ' + power + '</div>' +
        '<button class="btn btn-ghost btn-sm" data-draftdel="' + i + '" style="margin-top:8px;">Sil</button>' +
        '</div>';
    }).join('');
    var dels = list.querySelectorAll('[data-draftdel]');
    for (var d = 0; d < dels.length; d++) {
      (function (idx) {
        dels[d].addEventListener('click', function () {
          var arr = getDraftExtras();
          arr.splice(idx, 1);
          saveDraftExtras(arr);
          renderDraftList();
          renderGameLibrary();
          toast('Oyuncu silindi.', 'success');
        });
      })(parseInt(dels[d].dataset.draftdel, 10));
    }
  }
  function setupDraft() {
    var addBtn = $('draft-add');
    var clearBtn = $('draft-clear');
    if (!addBtn) return;
    addBtn.addEventListener('click', function () {
      var name = $('draft-name').value.trim();
      var fee = parseInt($('draft-fee').value, 10);
      if (!name || isNaN(fee) || fee < 1) { $('draft-status').textContent = 'Uyarı: Oyuncu adı ve geçerli bir bedel girin.'; return; }
      var list = getDraftExtras();
      var dup = list.some(function (p) { return p.name.toLowerCase() === name.toLowerCase(); });
      if (dup) { $('draft-status').textContent = 'Uyarı: Bu oyuncu zaten ekli.'; return; }
      list.push({ name: name, fee: fee });
      saveDraftExtras(list);
      renderDraftList();
      renderGameLibrary();
      $('draft-name').value = ''; $('draft-fee').value = '';
      $('draft-status').textContent = 'Oyuncu eklendi.';
      toast('Oyuncu kaydedildi.', 'success');
    });
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!confirm('Tüm ekstra DRAFT oyuncular silinsin mi?')) return;
        saveDraftExtras([]);
        renderDraftList();
        renderGameLibrary();
        $('draft-status').textContent = 'Ekstra oyuncular temizlendi.';
        toast('Ekstra oyuncular temizlendi.', 'success');
      });
    }
    renderDraftList();
  }

  // KARIYER YOLU
  var KARIYER_KEY = 'kariyer_extra';
  function getKariyerExtras() { try { return JSON.parse(localStorage.getItem(KARIYER_KEY) || '[]') || []; } catch (e) { return []; } }
  function saveKariyerExtras(list) { localStorage.setItem(KARIYER_KEY, JSON.stringify(list)); }
  function renderKariyerList() {
    var list = $('kariyer-list');
    if (!list) return;
    var extras = getKariyerExtras();
    if (!extras.length) { list.innerHTML = '<div class="empty-msg">Henuz ekstra kariyer eklenmedi.</div>'; return; }
    list.innerHTML = extras.map(function (p, i) {
      var clubsTxt = (p.clubs || []).map(function (c) { return c.club; }).join(' -> ');
      return '<div class="mini-stat">' +
        '<div class="m-label">' + escapeHtml(p.name) + '</div>' +
        '<div class="m-value" style="font-size:13px;">' + escapeHtml(clubsTxt) + '</div>' +
        '<button class="btn btn-ghost btn-sm" data-kariyerdel="' + i + '" style="margin-top:8px;">Sil</button>' +
        '</div>';
    }).join('');
    var dels = list.querySelectorAll('[data-kariyerdel]');
    for (var d = 0; d < dels.length; d++) {
      (function (idx) {
        dels[d].addEventListener('click', function () {
          var arr = getKariyerExtras();
          arr.splice(idx, 1);
          saveKariyerExtras(arr);
          renderKariyerList();
          renderGameLibrary();
          toast('Kariyer silindi.', 'success');
        });
      })(parseInt(dels[d].dataset.kariyerdel, 10));
    }
  }
  function setupKariyer() {
    var addBtn = $('kariyer-add');
    var clearBtn = $('kariyer-clear');
    if (!addBtn) return;
    addBtn.addEventListener('click', function () {
      var name = $('kariyer-name').value.trim();
      var clubsRaw = $('kariyer-clubs').value.trim();
      if (!name || !clubsRaw) { $('kariyer-status').textContent = 'Uyarı: Oyuncu adı ve kulüp geçmişi zorunludur.'; return; }
      var clubs = clubsRaw.split(',').map(function (part) {
        part = part.trim();
        if (!part) return null;
        var m = part.match(/^(.*?)[\s\u2013\u2014-]+([\d\-\u2013\u2014\s]+)$/);
        if (m) { return { club: m[1].trim(), years: m[2].trim() }; }
        return { club: part, years: '' };
      }).filter(Boolean);
      if (!clubs.length) { $('kariyer-status').textContent = 'Uyarı: En az bir kulüp girin.'; return; }
      var list = getKariyerExtras();
      var dup = list.some(function (p) { return p.name.toLowerCase() === name.toLowerCase(); });
      if (dup) { $('kariyer-status').textContent = 'Uyarı: Bu oyuncu zaten ekli.'; return; }
      list.push({ name: name, clubs: clubs });
      saveKariyerExtras(list);
      renderKariyerList();
      renderGameLibrary();
      $('kariyer-name').value = ''; $('kariyer-clubs').value = '';
      $('kariyer-status').textContent = 'Kariyer eklendi.';
      toast('Kariyer kaydedildi.', 'success');
    });
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!confirm('Tüm ekstra KARİYER YOLU oyuncular silinsin mi?')) return;
        saveKariyerExtras([]);
        renderKariyerList();
        renderGameLibrary();
        $('kariyer-status').textContent = 'Ekstra kariyerler temizlendi.';
        toast('Ekstra kariyerler temizlendi.', 'success');
      });
    }
    renderKariyerList();
  }

  // IZGARA 9
  var IZGARA_KEY = 'izgara9_extra';
  function getIzgaraExtras() { try { return JSON.parse(localStorage.getItem(IZGARA_KEY) || '[]') || []; } catch (e) { return []; } }
  function saveIzgaraExtras(list) { localStorage.setItem(IZGARA_KEY, JSON.stringify(list)); }
  function renderIzgaraList() {
    var list = $('izgara-list');
    if (!list) return;
    var extras = getIzgaraExtras();
    if (!extras.length) { list.innerHTML = '<div class="empty-msg">Henuz ekstra oyuncu eklenmedi.</div>'; return; }
    list.innerHTML = extras.map(function (p, i) {
      var traitsTxt = (p.traits || []).join(', ');
      return '<div class="mini-stat">' +
        '<div class="m-label">' + escapeHtml(p.name) + '</div>' +
        '<div class="m-value" style="font-size:13px;">' + escapeHtml(traitsTxt) + '</div>' +
        '<button class="btn btn-ghost btn-sm" data-izgaradel="' + i + '" style="margin-top:8px;">Sil</button>' +
        '</div>';
    }).join('');
    var dels = list.querySelectorAll('[data-izgaradel]');
    for (var d = 0; d < dels.length; d++) {
      (function (idx) {
        dels[d].addEventListener('click', function () {
          var arr = getIzgaraExtras();
          arr.splice(idx, 1);
          saveIzgaraExtras(arr);
          renderIzgaraList();
          renderGameLibrary();
          toast('Oyuncu silindi.', 'success');
        });
      })(parseInt(dels[d].dataset.izgaradel, 10));
    }
  }
  function setupIzgara() {
    var addBtn = $('izgara-add');
    var clearBtn = $('izgara-clear');
    if (!addBtn) return;
    addBtn.addEventListener('click', function () {
      var name = $('izgara-name').value.trim();
      var traitsRaw = $('izgara-traits').value.trim();
      if (!name || !traitsRaw) { $('izgara-status').textContent = 'Uyarı: Oyuncu adı ve en az bir özellik girin.'; return; }
      var traits = traitsRaw.split(',').map(function (t) { return t.trim(); }).filter(Boolean);
      if (!traits.length) { $('izgara-status').textContent = 'Uyarı: En az bir özellik girin.'; return; }
      var list = getIzgaraExtras();
      var dup = list.some(function (p) { return p.name.toLowerCase() === name.toLowerCase(); });
      if (dup) { $('izgara-status').textContent = 'Uyarı: Bu oyuncu zaten ekli.'; return; }
      list.push({ name: name, traits: traits });
      saveIzgaraExtras(list);
      renderIzgaraList();
      renderGameLibrary();
      $('izgara-name').value = ''; $('izgara-traits').value = '';
      $('izgara-status').textContent = 'Oyuncu eklendi.';
      toast('Oyuncu kaydedildi.', 'success');
    });
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!confirm('Tüm ekstra IZGARA 9 oyuncular silinsin mi?')) return;
        saveIzgaraExtras([]);
        renderIzgaraList();
        renderGameLibrary();
        $('izgara-status').textContent = 'Ekstra oyuncular temizlendi.';
        toast('Ekstra oyuncular temizlendi.', 'success');
      });
    }
    renderIzgaraList();
  }

  // ANAGRAM
  var ANAGRAM_KEY = 'anagram_extra';
  function getAnagramExtras() { try { return JSON.parse(localStorage.getItem(ANAGRAM_KEY) || '[]') || []; } catch (e) { return []; } }
  function saveAnagramExtras(list) { localStorage.setItem(ANAGRAM_KEY, JSON.stringify(list)); }
  function renderAnagramList() {
    var list = $('anagram-list');
    if (!list) return;
    var extras = getAnagramExtras();
    if (!extras.length) { list.innerHTML = '<div class="empty-msg">Henuz ekstra oyuncu eklenmedi.</div>'; return; }
    list.innerHTML = extras.map(function (p, i) {
      return '<div class="mini-stat">' +
        '<div class="m-label">' + escapeHtml(p.name) + '</div>' +
        '<div class="m-value" style="font-size:14px;">' + escapeHtml(p.club || '') + '</div>' +
        '<button class="btn btn-ghost btn-sm" data-anagramdel="' + i + '" style="margin-top:8px;">Sil</button>' +
        '</div>';
    }).join('');
    var dels = list.querySelectorAll('[data-anagramdel]');
    for (var d = 0; d < dels.length; d++) {
      (function (idx) {
        dels[d].addEventListener('click', function () {
          var arr = getAnagramExtras();
          arr.splice(idx, 1);
          saveAnagramExtras(arr);
          renderAnagramList();
          renderGameLibrary();
          toast('Oyuncu silindi.', 'success');
        });
      })(parseInt(dels[d].dataset.anagramdel, 10));
    }
  }
  function setupAnagram() {
    var addBtn = $('anagram-add');
    var clearBtn = $('anagram-clear');
    if (!addBtn) return;
    addBtn.addEventListener('click', function () {
      var name = $('anagram-name').value.trim();
      var club = $('anagram-club').value.trim();
      if (!name) { $('anagram-status').textContent = 'Uyarı: Oyuncu adı zorunludur.'; return; }
      var list = getAnagramExtras();
      var dup = list.some(function (p) { return p.name.toLowerCase() === name.toLowerCase(); });
      if (dup) { $('anagram-status').textContent = 'Uyarı: Bu oyuncu zaten ekli.'; return; }
      var maxId = 0;
      for (var i = 0; i < list.length; i++) if ((list[i].id || 0) > maxId) maxId = list[i].id;
      list.push({ id: maxId + 1, name: name, club: club });
      saveAnagramExtras(list);
      renderAnagramList();
      renderGameLibrary();
      $('anagram-name').value = ''; $('anagram-club').value = '';
      $('anagram-status').textContent = 'Oyuncu eklendi.';
      toast('Oyuncu kaydedildi.', 'success');
    });
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!confirm('Tüm ekstra ANAGRAM oyuncular silinsin mi?')) return;
        saveAnagramExtras([]);
        renderAnagramList();
        renderGameLibrary();
        $('anagram-status').textContent = 'Ekstra oyuncular temizlendi.';
        toast('Ekstra oyuncular temizlendi.', 'success');
      });
    }
    renderAnagramList();
  }

  function setupGameTabs() {
    var tabs = document.querySelectorAll('.game-tab');
    if (!tabs.length) return;
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.toggle('active', t === tab); });
        var target = tab.dataset.game;
        document.querySelectorAll('.game-panel').forEach(function (panel) {
          panel.classList.toggle('active', panel.id === 'game-' + target);
        });
      });
    });
  }

  // ===== YAYIN KONTROLÜ =====
  function renderRelease() {
    var list = $('release-list');
    if (!list) return;
    var t = window.getAdminToken ? window.getAdminToken() : null;
    if (!t) { list.innerHTML = '<div class="empty-msg">Oturum yok — panele tekrar giriş yapın.</div>'; return; }
    list.innerHTML = '<div class="empty-msg">Kontrol ediliyor...</div>';
    fetch('/api/admin/release-check', { headers: { 'x-admin-token': t }, cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.error) { list.innerHTML = '<div class="empty-msg">' + d.error + '</div>'; return; }
        list.innerHTML = (d.checks || []).map(function (c) {
          var cls = c.ok ? 'rel-ok' : (c.warn ? 'rel-warn' : 'rel-bad');
          return '<div class="rel-row ' + cls + '"><span class="rel-ico">' + (c.ok ? '\u2713' : '\u2717') +
            '</span><div><b>' + c.label + '</b><div class="text-muted" style="font-size:12px; font-weight:400;">' + c.detail + '</div></div></div>';
        }).join('');
        var sc = $('release-score');
        if (sc) sc.innerHTML = '<b>' + d.score + '</b> kontrol geçti' + (d.ok ? ' — yayına hazır.' : ' — eksikler giderilmeli.');
      })
      .catch(function () { list.innerHTML = '<div class="empty-msg">Sunucuya ulaşılamadı.</div>'; });
  }

  function bindRelease() {
    var rb = $('release-refresh');
    if (rb) rb.addEventListener('click', renderRelease);
    var bb = $('release-backup');
    if (bb) bb.addEventListener('click', function () {
      var t = window.getAdminToken ? window.getAdminToken() : null;
      if (!t) { toast('Oturum süresi doldu.', 'error'); return; }
      bb.disabled = true;
      fetch('/api/admin/backup-snapshot', { method: 'POST', headers: { 'x-admin-token': t } })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          bb.disabled = false;
          toast(d.ok ? ('Yedek alındı: ' + d.files + ' dosya') : 'Yedek alınamadı.', d.ok ? 'success' : 'error');
          renderRelease();
        })
        .catch(function () { bb.disabled = false; toast('Yedek hatası.', 'error'); });
    });
  }

  function setupNavigation() {
    var navItems = document.querySelectorAll('.nav-item[data-page]');
    if (!navItems.length) return;
    navItems.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var page = btn.dataset.page;
        try { window.scrollTo(0, 0); } catch (e) {}
        navItems.forEach(function (b) { b.classList.toggle('active', b === btn); });
        document.querySelectorAll('.page').forEach(function (sec) {
          sec.classList.toggle('active', sec.id === 'page-' + page);
        });
        if (page === 'release') { renderRelease(); }
        if (page === 'about') {
          var activeTab = document.querySelector('.game-tab.active');
          if (!activeTab) {
            var t38 = document.querySelector('.game-tab[data-game="t38"]');
            if (t38) t38.click();
          }
        }
      });
    });
  }

  function showModal(id) { var m = $(id); if (m) m.classList.remove('hidden'); }
  function hideModal(id) { var m = $(id); if (m) m.classList.add('hidden'); }

  function resetAllData() {
    var keys = ['kayip11_extra', 'teams_era_extra', 'teams_era_edits', 'teams_era_renames',
      'rota_extra', 'common_extra', 'draft_extra', 'kariyer_extra', 'izgara9_extra', 'anagram_extra'];
    keys.forEach(function (k) { localStorage.removeItem(k); });
    resetData(); // sunucudaki oyuncu verisini de sıfırlar, kendi toast'ını gösterir
    renderK11List();
    renderT38List();
    renderRotaList();
    renderCommonList();
    renderDraftList();
    renderKariyerList();
    renderIzgaraList();
    renderAnagramList();
  }

  function setupActionButtons() {
    var addBtn = $('add-player-btn');
    if (addBtn) addBtn.addEventListener('click', function () { openModal(null); });
    var mClose = $('modal-close');
    if (mClose) mClose.addEventListener('click', function () { closeModal(); });
    var mCancel = $('modal-cancel');
    if (mCancel) mCancel.addEventListener('click', function () { closeModal(); });
    var refresh = $('refresh-btn');
    if (refresh) refresh.addEventListener('click', function () { renderAll(); renderGameLibrary(); toast('Veriler yenilendi.', 'success'); });
    var exportBtn = $('export-btn');
    if (exportBtn) exportBtn.addEventListener('click', function () { download('saha-oyuncular.json', JSON.stringify(players, null, 2), 'application/json'); toast('Oyuncular dışa aktarıldı.', 'success'); });
    var backupBtn = $('backup-download');
    if (backupBtn) backupBtn.addEventListener('click', function () { download('saha-oyuncu-yedek.json', JSON.stringify(players, null, 2), 'application/json'); toast('Yedek indirildi.', 'success'); });
    bindRelease();
    var importBtn = $('import-btn');
    if (importBtn) importBtn.addEventListener('click', function () {
      var input = document.createElement('input');
      input.type = 'file';
      input.accept = 'application/json';
      input.onchange = function () {
        var file = input.files && input.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function (e) {
          try {
            var arr = JSON.parse(e.target.result);
            if (!Array.isArray(arr)) throw new Error('Dizi değil');
            players = arr.map(function (p, i) { return Object.assign({}, p, { id: p.id != null ? p.id : i + 1 }); });
            saveAll();
            renderAll();
            toast('Oyuncular içe aktarıldı.', 'success');
          } catch (err) { toast('Geçersiz JSON: ' + err.message, 'error'); }
        };
        reader.readAsText(file);
      };
      input.click();
    });
    var resetPage = $('reset-page-btn');
    if (resetPage) resetPage.addEventListener('click', function () {
      if (!confirm('Tüm değişiklikler silinip js/players.js verisi yeniden yüklenecek. Tüm oyun verileri de sıfırlanacak. Emin misiniz?')) return;
      resetAllData();
    });
    var lbResetBtn = $('leaderboard-reset-btn');
    if (lbResetBtn) lbResetBtn.addEventListener('click', function () {
      if (!confirm('Tüm puanlar ve rozetler silinecek (kullanıcı hesapları kalır). Bu işlem geri alınamaz. Emin misiniz?')) return;
      var token = window.getAdminToken ? window.getAdminToken() : null;
      if (!token) { toast('Oturum süresi doldu, lütfen tekrar giriş yapın.', 'error'); return; }
      fetch('/api/admin/scores/reset', {
        method: 'POST',
        headers: { 'x-admin-token': token }
      }).then(function (res) {
        if (!res.ok) throw new Error('Sunucu hatası (' + res.status + ')');
        toast('Liderlik tablosu sıfırlandı.', 'success');
      }).catch(function (err) {
        toast('Sıfırlanamadı: ' + err.message, 'error');
      });
    });
    var tesisResetBtn = $('tesis-reset-btn');
    if (tesisResetBtn) tesisResetBtn.addEventListener('click', function () {
      var uname = (($('tesis-reset-user') && $('tesis-reset-user').value) || '').trim();
      if (!uname) { toast('Önce kullanıcı adı gir.', 'error'); return; }
      if (!confirm('"' + uname + '" hesabının TESİS ilerlemesi tamamen sıfırlanacak. Tur yeniden oynanacak. Emin misin?')) return;
      var token = window.getAdminToken ? window.getAdminToken() : null;
      if (!token) { toast('Oturum süresi doldu, lütfen tekrar giriş yapın.', 'error'); return; }
      fetch('/api/admin/tesis/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
        body: JSON.stringify({ username: uname })
      }).then(function (res) {
        return res.json().then(function (j) {
          if (!res.ok) throw new Error(j.error || ('Sunucu hatası (' + res.status + ')'));
          return j;
        });
      }).then(function (j) {
        toast('Sıfırlandı: ' + j.username + ' — tur yeniden oynanacak.', 'success');
      }).catch(function (err) {
        toast('Sıfırlanamadı: ' + err.message, 'error');
      });
    });
    var searchInput = $('search-input');
    if (searchInput) searchInput.addEventListener('input', debounce(function () { currentPage = 1; renderPlayers(); }, 250));
    var kulupFilter = $('kulup-filter');
    if (kulupFilter) kulupFilter.addEventListener('change', function () { currentPage = 1; renderPlayers(); });
    var mevkiFilter = $('mevki-filter');
    if (mevkiFilter) mevkiFilter.addEventListener('change', function () { currentPage = 1; renderPlayers(); });
    var prevBtn = $('prev-btn');
    if (prevBtn) prevBtn.addEventListener('click', function () { if (currentPage > 1) { currentPage--; renderPlayers(); } });
    var nextBtn = $('next-btn');
    if (nextBtn) nextBtn.addEventListener('click', function () { currentPage++; renderPlayers(); });
    var firstBtn = $('first-btn');
    if (firstBtn) firstBtn.addEventListener('click', function () { currentPage = 1; renderPlayers(); });
    var lastBtn = $('last-btn');
    if (lastBtn) lastBtn.addEventListener('click', function () { currentPage = 999999; renderPlayers(); });
    var pageGo = $('page-go');
    if (pageGo) pageGo.addEventListener('click', function () {
      var jv = parseInt(($('page-jump') || {}).value, 10);
      if (!isNaN(jv) && jv > 0) { currentPage = jv; renderPlayers(); }
    });
    var pageJump = $('page-jump');
    if (pageJump) pageJump.addEventListener('keydown', function (e) { if (e.key === 'Enter' && $('page-go')) $('page-go').click(); });
    var pageSize = $('page-size');
    if (pageSize) pageSize.addEventListener('change', function () {
      var pv = parseInt(pageSize.value, 10);
      if (!isNaN(pv) && pv > 0) { PAGE_SIZE = pv; currentPage = 1; renderPlayers(); }
    });
    var aiBtn = $('ai-btn');
    if (aiBtn) aiBtn.addEventListener('click', function () { showModal('ai-modal'); });
    var aiClose = $('ai-modal-close');
    if (aiClose) aiClose.addEventListener('click', function () { hideModal('ai-modal'); });
    var aiApply = $('ai-apply');
    if (aiApply) aiApply.addEventListener('click', function () {
      var cmd = ($('ai-command') || {}).value || '';
      var status = $('ai-status');
      var pairsEl = $('ai-pairs');
      var filterField = (($('ai-filter-field') || {}).value || '').toLowerCase();
      if (!cmd.trim()) { if (status) status.textContent = ' Lütfen bir komut girin.'; return; }
      var lines = cmd.split(/[\n;]/).map(function (l) { return l.trim(); }).filter(Boolean);
      var matched = [];
      var errors = [];
      var appliedCount = 0;
      for (var i = 0; i < lines.length; i++) {
        var parsed = aiParseLine(lines[i]);
        if (!parsed) { errors.push('Satır anlaşılamadı (format: Oyuncu - alan: değer): ' + lines[i]); continue; }
        var found = aiFindPlayer(parsed.playerName);
        if (!found) { errors.push('Oyuncu bulunamadı: ' + parsed.playerName); continue; }
        var keys = Object.keys(parsed.changes);
        if (!keys.length) { errors.push('Değişiklik alanı bulunamadı: ' + lines[i]); continue; }
        var appliedParts = [];
        var payload = {};
        keys.forEach(function (k) {
          if (filterField && k !== filterField) { return; }
          payload[k] = parsed.changes[k];
          appliedParts.push(k + ' = ' + parsed.changes[k]);
        });
        if (!Object.keys(payload).length) { errors.push('Hiçbir alan güncellenmedi: ' + lines[i]); continue; }
        var idx = players.indexOf(found);
        players[idx] = Object.assign({}, found, payload);
        appliedCount++;
        matched.push(found.name + ' › ' + appliedParts.join(', '));
      }
      saveAll();
      renderAll();
      if (pairsEl) {
        pairsEl.innerHTML = matched.length
          ? matched.map(function (m) { return '<div style="padding:6px 0;border-bottom:1px solid rgba(245,245,240,0.08);"> ' + escapeHtml(m) + '</div>'; }).join('')
          : '<span class="empty-msg">Eşleşme yapılamadı.</span>';
      }
      var errTxt = errors.length ? ' Hatalar: ' + errors.join('; ') : '';
      if (status) status.textContent = appliedCount + ' oyuncu güncellendi.' + errTxt;
      toast(appliedCount + ' oyuncu güncellendi.', appliedCount ? 'success' : 'error');
    });
    var aiClear = $('ai-clear');
    if (aiClear) aiClear.addEventListener('click', function () {
      var cmdEl = $('ai-command'); if (cmdEl) cmdEl.value = '';
      var statusEl = $('ai-status'); if (statusEl) statusEl.textContent = '';
      var pairsEl2 = $('ai-pairs'); if (pairsEl2) pairsEl2.textContent = 'Alan boşaltıldı.';
    });
  }

  // ===== GERİ BİLDİRİM YÖNETİMİ (sunucu API üzerinden) =====
  var feedbackCache = [];
  var feedbackFilter = 'all'; // all | yeni | okundu

  function loadFeedback() {
    var token = window.getAdminToken ? window.getAdminToken() : null;
    if (!token) return Promise.resolve();
    return fetch('/api/admin/feedback', { headers: { 'x-admin-token': token } })
      .then(function (res) {
        if (!res.ok) throw new Error('Sunucu hatası (' + res.status + ')');
        return res.json();
      })
      .then(function (data) {
        feedbackCache = data.feedback || [];
        renderFeedback();
      })
      .catch(function (err) {
        toast('Geri bildirimler alınamadı: ' + err.message, 'error');
      });
  }

  function fmtDate(iso) {
    try {
      var d = new Date(iso);
      return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
    } catch (e) { return iso; }
  }
  function renderFeedback() {
    var box = $('feedback-list');
    if (!box) return;
    var yeniCount = feedbackCache.filter(function (f) { return (f.status || 'yeni') !== 'okundu'; }).length;
    var fbBadge = $('fb-count');
    if (fbBadge) { fbBadge.textContent = yeniCount; fbBadge.classList.toggle('hidden', !yeniCount); }
    var fbDash = $('stat-fb-yeni');
    if (fbDash) fbDash.textContent = yeniCount;
    var list = feedbackCache.filter(function (f) { return feedbackFilter === 'all' || (f.status || 'yeni') === feedbackFilter; });
    if (!list.length) {
      box.innerHTML = '<div class="empty-msg">' + (feedbackCache.length ? 'Bu filtrede gösterilecek bildirim yok.' : 'Henüz geri bildirim yok. Kullanıcılar iletisim.html üzerinden gönderdiğinde burada görünür.') + '</div>';
      return;
    }
    var typeLabels = { opinion: ' Öneri', bug: ' Hata', other: ' Diğer' };
    var statusLabels = { yeni: ' Yeni', okundu: ' Okundu' };
    var html = list.slice().reverse().map(function (fb) {
      return '<div class="mini-stat" style="border-left:3px solid ' + (fb.status === 'okundu' ? 'var(--pitch)' : 'var(--amber)') + ';padding-left:10px;margin-bottom:10px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">' +
        '<div class="m-label">' + escapeHtml(fb.game || 'Genel') + ' · ' + escapeHtml(typeLabels[fb.type] || fb.type) + '</div>' +
        '<span style="font-size:11px;color:var(--text-muted);">' + fmtDate(fb.date) + ' · ' + escapeHtml(statusLabels[fb.status] || fb.status) + '</span>' +
        '</div>' +
        '<div style="font-size:13px;color:var(--chalk);margin-top:6px;white-space:pre-wrap;">' + escapeHtml(fb.message) + '</div>' +
        '<div style="margin-top:8px;display:flex;gap:8px;">' +
        '<button class="btn btn-ghost btn-sm" data-fbdone="' + fb.id + '">' + (fb.status === 'okundu' ? '↩ Yeni yap' : ' Okundu işaretle') + '</button>' +
        '<button class="btn btn-danger btn-sm" data-fbdel="' + fb.id + '"> Sil</button>' +
        '</div>' +
        '</div>';
    }).join('');
    box.innerHTML = html;

    var token = window.getAdminToken ? window.getAdminToken() : null;

    var doneBtns = box.querySelectorAll('[data-fbdone]');
    for (var a = 0; a < doneBtns.length; a++) {
      (function (id) {
        doneBtns[a].addEventListener('click', function () {
          var item = feedbackCache.find(function (f) { return String(f.id) === String(id); });
          if (!item) return;
          var newStatus = item.status === 'okundu' ? 'yeni' : 'okundu';
          fetch('/api/admin/feedback/' + id, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
            body: JSON.stringify({ status: newStatus })
          }).then(function (res) {
            if (!res.ok) throw new Error('Sunucu hatası');
            item.status = newStatus;
            renderFeedback();
          }).catch(function (err) { toast('Güncellenemedi: ' + err.message, 'error'); });
        });
      })(doneBtns[a].dataset.fbdone);
    }
    var delBtns = box.querySelectorAll('[data-fbdel]');
    for (var b = 0; b < delBtns.length; b++) {
      (function (id) {
        delBtns[b].addEventListener('click', function () {
          if (!confirm('Bu geri bildirimi silmek istediğinize emin misiniz?')) return;
          fetch('/api/admin/feedback/' + id, {
            method: 'DELETE',
            headers: { 'x-admin-token': token }
          }).then(function (res) {
            if (!res.ok) throw new Error('Sunucu hatası');
            feedbackCache = feedbackCache.filter(function (f) { return String(f.id) !== String(id); });
            renderFeedback();
            toast('Geri bildirim silindi.', 'success');
          }).catch(function (err) { toast('Silinemedi: ' + err.message, 'error'); });
        });
      })(delBtns[b].dataset.fbdel);
    }
  }
  function setupFeedback() {
    var refresh = $('fb-refresh');
    if (refresh) refresh.addEventListener('click', function () { loadFeedback().then(function () { toast('Geri bildirimler yenilendi.', 'success'); }); });
    var segBtns = document.querySelectorAll('.seg-btn[data-fbf]');
    for (var sgi = 0; sgi < segBtns.length; sgi++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          for (var k = 0; k < segBtns.length; k++) segBtns[k].classList.toggle('active', segBtns[k] === btn);
          feedbackFilter = btn.dataset.fbf;
          renderFeedback();
        });
      })(segBtns[sgi]);
    }
    loadFeedback();
  }

  // ===== 38-0 DÖNEM OYUNCULARI — SADECE TOPLU EKLEME (sunucu API üzerinden) =====
  // Düzenleme/silme/görüntüleme "Oyun Yönetimi > 38-0" sekmesinde yapılır (setupT38Edit).
  // ===== 38-0 DÖNEM OYUNCULARI — SADECE TOPLU EKLEME (sunucu API üzerinden) =====
  function setupTeamEras() {
    var teamSel = document.getElementById('tera-team');
    var pasteBox = document.getElementById('tera-paste');
    var addBtn = document.getElementById('tera-add-btn');
    var statusEl = document.getElementById('tera-status');
    if (!teamSel || !addBtn) return;

    addBtn.addEventListener('click', function () {
      var token = window.getAdminToken ? window.getAdminToken() : null;
      if (!token) { toast('Oturum süresi doldu, lütfen tekrar giriş yapın.', 'error'); return; }

      var textValue = (pasteBox.value || '').trim();
      if (!textValue) { statusEl.textContent = ' En az bir oyuncu girin.'; return; }

      var eraChecks = document.querySelectorAll('.tera-era-check:checked');
      var selectedEras = Array.prototype.map.call(eraChecks, function (c) { return c.value; });
      if (!selectedEras.length) { statusEl.textContent = ' En az bir dönem seçin.'; return; }

      var players = smartParsePlayers(textValue);
      if (!players.length) { statusEl.textContent = ' Oyuncu bulunamadı.'; return; }

      statusEl.textContent = 'Ekleniyor...';
      var requests = selectedEras.map(function (era) {
        return fetch('/api/admin/team-eras', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
          body: JSON.stringify({ teamId: teamSel.value, era: era, players: players })
        }).then(function (res) {
          if (!res.ok) throw new Error('Sunucu hatası (' + era + ')');
          return res.json();
        }).then(function (data) { return { era: era, added: data.added }; });
      });

      Promise.all(requests).then(function (results) {
        var summary = results.map(function (r) { return r.era + ': ' + r.added + ' eklendi'; }).join(', ');
        statusEl.textContent = ' ' + summary + '. Düzeltme/kontrol için yukarıdan listeye bakabilirsiniz.';
        pasteBox.value = '';
        toast('Oyuncular eklendi.', 'success');
        // Hemen yukarıdaki listeyi yenilemek için
        if (typeof refreshT38EditTeams === 'function') refreshT38EditTeams();
        // Eğer o takım ve o dönem seçiliyse onu da yenileyelim
        var mainTeamSel = document.getElementById('t38-edit-team');
        var mainEraSel = document.getElementById('t38-edit-era');
        if (mainTeamSel && mainTeamSel.value === teamSel.value && mainEraSel && selectedEras.indexOf(mainEraSel.value) !== -1) {
            // fetchTeamErasEdits() ardından renderEditPlayers() çağırmamız gerek
            fetchTeamErasEdits().then(function() {
               // renderEditPlayers fonksiyonuna erişim varsa (kapsam dışındaysa trigger edelim)
               mainEraSel.dispatchEvent(new Event('change'));
            });
        }
      }).catch(function (err) {
        statusEl.textContent = ' Hata: ' + err.message;
      });
    });
  }

  loadAll().then(renderAll);
  setupK11();
  setupT38Edit();
  setupT38();
  setupRota();
  setupCommon();
  setupDraft();
  setupKariyer();
  setupIzgara();
  setupAnagram();
  setupGameTabs();
  setupNavigation();
  setupActionButtons();
  setupFeedback();
  setupTeamEras();
  setupUpdates();
  setupSiteConfig();
  setupStorageHealth();

  // Giriş yapıldıktan sonra (token o an hazır olduğunda) geri bildirimleri
  // tekrar yükle — sayfa ilk açıldığında henüz giriş yapılmamış olabilir.
  window.onAdminAuthenticated = function () {
    loadFeedback();
    if (window._reloadUpdatesList) window._reloadUpdatesList();
  };
  // ============ AKILLI AJAN ============
  window.switchAgentTab = function(tabId) {
    document.querySelectorAll('.agent-tab-content').forEach(function(el) { el.style.display = 'none'; });
    document.querySelectorAll('.agent-tabs button').forEach(function(el) { el.classList.remove('active'); });
    var panel = document.getElementById('agent-tab-' + tabId);
    if (!panel) return;
    panel.style.display = 'block';
    var btn = document.querySelector('.agent-tabs button[data-tab="' + tabId + '"]');
    if (btn) btn.classList.add('active');
    try { localStorage.setItem('saha_agent_tab', tabId); } catch (e) {}
  };

    window.searchTeamApi = async function() {
  var input = document.getElementById('agent-team-search').value.trim();
  var resultsDiv = document.getElementById('agent-search-results');
  if(!input || input.length < 2) { resultsDiv.innerHTML = '<span style="color:#ff6b6b;">En az 2 harf yazın.</span>'; return; }
  
  resultsDiv.innerHTML = '<span style="color:var(--amber);">Aranıyor: ' + input + '...</span>';
  
  try {
    var req = await fetch('/api/squad/' + encodeURIComponent(input) + '?searchOnly=1', {
      headers: { 'x-admin-token': window.getAdminToken ? window.getAdminToken() : '' }
    });
    var data = await req.json();
    if(data.error) throw new Error(data.error);
    
    if(data.searchResults && data.searchResults.length > 0) {
      var html = '<div style="display:flex; flex-wrap:wrap; gap:10px;">';
      data.searchResults.forEach(function(team) {
        html += '<div onclick="selectTeamFromSearch(' + team.id + ', \'' + team.name.replace(/'/g, '') + '\')" ';
        html += 'style="cursor:pointer; padding:10px 15px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.15); border-radius:8px; display:flex; align-items:center; gap:8px; transition:all 0.2s;" ';
        html += 'onmouseover="this.style.borderColor=\'var(--green)\'" onmouseout="this.style.borderColor=\'rgba(255,255,255,0.15)\'">';
        if(team.logo) html += '<img src="' + team.logo + '" style="width:30px;height:30px;" onerror="this.style.display=\'none\'">';
        html += '<div><b style="color:#fff;">' + team.name + '</b>';
        if(team.country) html += '<br><small style="color:#999;">' + team.country + '</small>';
        html += '</div></div>';
      });
      html += '</div>';
      resultsDiv.innerHTML = html;
    } else {
      if(data.squad && data.squad.length > 0) {
        processSquadData(data);
      } else {
        resultsDiv.innerHTML = '<span style="color:#ff6b6b;">Sonuç bulunamadı. Farklı bir isim deneyin.</span>';
      }
    }
  } catch(e) {
    resultsDiv.innerHTML = '<span style="color:#ff6b6b;">Hata: ' + e.message + '</span>';
  }
};

window.selectTeamFromSearch = async function(teamId, teamName) {
  var resultsDiv = document.getElementById('agent-search-results');
  resultsDiv.innerHTML = '<span style="color:var(--amber);">' + teamName + ' kadrosu çekiliyor...</span>';
  
  try {
    var req = await fetch('/api/squad/id_' + teamId + '?enrich=1&force=1', {
      headers: { 'x-admin-token': window.getAdminToken ? window.getAdminToken() : '' }
    });
    var data = await req.json();
    if(data.error) throw new Error(data.error);
    processSquadData(data);
    resultsDiv.innerHTML = '<span style="color:var(--green);">' + teamName + ' - ' + (data.squad ? data.squad.length : 0) + ' oyuncu çekildi!</span>';
  } catch(e) {
    resultsDiv.innerHTML = '<span style="color:#ff6b6b;">Hata: ' + e.message + '</span>';
  }
};

function processSquadData(data) {
  window.tempAgentPlayers = [];
  data.squad.forEach(function(p) {
    var pos = 'Orta Saha';
    if(p.position === 'Attacker') pos = 'Forvet';
    else if(p.position === 'Defender') pos = 'Defans';
    else if(p.position === 'Goalkeeper') pos = 'Kaleci';
    else if(p.position === 'Midfielder') pos = 'Orta Saha';
    
    window.tempAgentPlayers.push({
      name: p.name,
      uyruk: p.nationality || 'Bilinmiyor',
      kulup: data.teamName || 'Bilinmiyor',
      mevki: pos,
      yas: p.age || 25,
      no: p.number || 99,
      ayak: 'Sağ',
      zorluk: 1,
      deger: p.market_value ? parseFloat(p.market_value) : 2.5,
      guc: p.power || Math.floor(70 + (Math.random()*15))
    });
  });
  renderAgentPreview();
}

function renderAgentPreview() {
    var res = document.getElementById('agent-guncel-result');
    if(!res) return;
    if(window.tempAgentPlayers.length === 0) { res.innerHTML = ''; return; }
    
    var html = '<div style="max-height:400px; overflow-y:auto;">';
    html += '<table style="width:100%; border-collapse:collapse; font-size:13px; text-align:left;">';
    html += '<tr style="border-bottom:1px solid #444;"><th>İsim</th><th>Mevki</th><th>Uyruk</th><th>Yaş</th><th>Güç</th><th>Değer(M)</th><th>İşlem</th></tr>';
    
    window.tempAgentPlayers.forEach(function(p, i) {
        if(p.deleted) return;
        var uyrukColor = (p.uyruk === 'Bilinmiyor') ? 'color:#ff6b6b; font-weight:bold;' : 'color:#fff;';
        
        html += '<tr style="border-bottom:1px solid rgba(255,255,255,0.1); background:rgba(0,0,0,0.2);">';
        html += '<td style="padding:4px;"><input type="text" value="' + p.name.replace(/"/g, '&quot;') + '" onchange="window.tempAgentPlayers['+i+'].name=this.value" style="width:120px; background:transparent; border:1px solid rgba(255,255,255,0.2); color:#fff; padding:6px 8px; border-radius:8px; font-size:13px;"></td>';
        
        html += '<td style="padding:4px;"><select onchange="window.tempAgentPlayers['+i+'].mevki=this.value" style="width:90px; background:#222; border:1px solid rgba(255,255,255,0.2); color:#fff; padding:6px 8px; border-radius:8px; font-size:13px;">';
        var mevkiler = ['Kaleci', 'Defans', 'Orta Saha', 'Kanat', 'Forvet'];
        mevkiler.forEach(function(m) {
            html += '<option value="'+m+'" '+(p.mevki===m?'selected':'')+'>'+m+'</option>';
        });
        html += '</select></td>';
        
        html += '<td style="padding:4px;"><input type="text" value="' + p.uyruk.replace(/"/g, '&quot;') + '" onchange="window.tempAgentPlayers['+i+'].uyruk=this.value" style="width:100px; background:transparent; border:1px solid rgba(255,255,255,0.2); ' + uyrukColor + ' padding:6px 8px; border-radius:8px; font-size:13px;"></td>';
        html += '<td style="padding:4px;"><input type="number" value="' + p.yas + '" onchange="window.tempAgentPlayers['+i+'].yas=parseInt(this.value)" style="width:50px; background:transparent; border:1px solid rgba(255,255,255,0.2); color:#fff; padding:6px 8px; border-radius:8px; font-size:13px;"></td>';
        html += '<td style="padding:4px;"><input type="number" value="' + p.guc + '" onchange="window.tempAgentPlayers['+i+'].guc=parseInt(this.value)" style="width:50px; background:transparent; border:1px solid rgba(255,255,255,0.2); color:var(--amber); font-weight:bold; padding:6px 8px; border-radius:8px; font-size:13px;"></td>';
        html += '<td style="padding:4px;"><input type="number" step="0.1" value="' + p.deger + '" onchange="window.tempAgentPlayers['+i+'].deger=parseFloat(this.value)" style="width:60px; background:transparent; border:1px solid rgba(255,255,255,0.2); color:var(--green); padding:6px 8px; border-radius:8px; font-size:13px;"></td>';
        
        html += '<td style="padding:4px;"><button class="btn btn-danger" style="padding:4px 8px; font-size:11px;" onclick="window.tempAgentPlayers['+i+'].deleted=true; renderAgentPreview()">Sil</button></td>';
        html += '</tr>';
    });
    
    html += '</table></div>';
    var alive = window.tempAgentPlayers.filter(function(p) { return !p.deleted; }).length;
    html += '<div class="agent-commit"><div class="agent-commit-info"><b>' + alive + '</b> oyuncu hazır</div><button class="btn btn-success" onclick="window.commitAgentPlayers()"> Tümünü Veritabanına Ekle</button></div>';
    res.innerHTML = html;
}

  window.tempEfsanePlayers = [];
  
  window.generateAiSquad = async function() {
    var apiKey = document.getElementById('gemini-api-key').value.trim();
    var promptStr = document.getElementById('ai-squad-prompt').value.trim();
    
    if(!apiKey) {
      toast('Gemini API Key girin! Ücretsiz almak için linke tıklayabilirsiniz.', 'error');
      return;
    }
    if(!promptStr) {
      toast('Lütfen takım ve dönem yazın! (Örn: Ankaragücü 1990-1999)', 'error');
      return;
    }
    
    // Save API key to localStorage for convenience
    localStorage.setItem('saha_gemini_key', apiKey);
    
    document.getElementById('ai-squad-loading').style.display = 'block';
    document.getElementById('agent-efsane-result').innerHTML = '';
    
    try {
      var res = await fetch('/api/ai-squad', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-gemini-key': apiKey
        },
        body: JSON.stringify({ prompt: promptStr })
      });
      
      var data = await res.json();
      document.getElementById('ai-squad-loading').style.display = 'none';
      
      if(data.error) throw new Error(data.error);
      
      window.tempEfsanePlayers = data.players.map(p => {
        p.era = document.getElementById('agent-efsane-era').value;
        p.zorluk = 1;
        p.kulup = promptStr;
        return p;
      });
      renderEfsanePreview();
    } catch(e) {
      document.getElementById('ai-squad-loading').style.display = 'none';
      document.getElementById('agent-efsane-result').innerHTML = '<span style="color:#ff6b6b;">Hata: ' + e.message + '</span>';
    }
  };

  window.renderEfsanePreview = function() {
    var res = document.getElementById('agent-efsane-result');
    if(!res) return;
    if(window.tempEfsanePlayers.length === 0) { res.innerHTML = ''; return; }
    
    var html = '<div style="max-height:400px; overflow-y:auto;">';
    html += '<table style="width:100%; border-collapse:collapse; font-size:13px; text-align:left;">';
    html += '<tr style="border-bottom:1px solid #444;"><th>İsim</th><th>Mevki</th><th>Uyruk</th><th>Yaş</th><th>Güç</th><th>Dönem</th><th>İşlem</th></tr>';
    
    window.tempEfsanePlayers.forEach(function(p, i) {
        if(p.deleted) return;
        
        html += '<tr style="border-bottom:1px solid rgba(255,255,255,0.1); background:rgba(0,0,0,0.2);">';
        html += '<td style="padding:4px;"><input type="text" value="' + (p.name?p.name.replace(/"/g, '&quot;'):'') + '" onchange="window.tempEfsanePlayers['+i+'].name=this.value" style="width:120px; background:transparent; border:1px solid rgba(255,255,255,0.2); color:#fff; padding:6px 8px; border-radius:8px; font-size:13px;"></td>';
        
        html += '<td style="padding:4px;"><select onchange="window.tempEfsanePlayers['+i+'].mevki=this.value" style="width:90px; background:#222; border:1px solid rgba(255,255,255,0.2); color:#fff; padding:6px 8px; border-radius:8px; font-size:13px;">';
        var mevkiler = ['Kaleci', 'Defans', 'Orta Saha', 'Kanat', 'Forvet'];
        mevkiler.forEach(function(m) {
            html += '<option value="'+m+'" '+(p.mevki===m?'selected':'')+'>'+m+'</option>';
        });
        html += '</select></td>';
        
        html += '<td style="padding:4px;"><input type="text" value="' + (p.uyruk?p.uyruk.replace(/"/g, '&quot;'):'') + '" onchange="window.tempEfsanePlayers['+i+'].uyruk=this.value" style="width:100px; background:transparent; border:1px solid rgba(255,255,255,0.2); color:#fff; padding:6px 8px; border-radius:8px; font-size:13px;"></td>';
        html += '<td style="padding:4px;"><input type="number" value="' + p.yas + '" onchange="window.tempEfsanePlayers['+i+'].yas=parseInt(this.value)" style="width:50px; background:transparent; border:1px solid rgba(255,255,255,0.2); color:#fff; padding:6px 8px; border-radius:8px; font-size:13px;"></td>';
        html += '<td style="padding:4px;"><input type="number" value="' + p.guc + '" onchange="window.tempEfsanePlayers['+i+'].guc=parseInt(this.value)" style="width:50px; background:transparent; border:1px solid rgba(255,255,255,0.2); color:var(--amber); font-weight:bold; padding:6px 8px; border-radius:8px; font-size:13px;"></td>';
        html += '<td style="padding:4px;"><input type="text" value="' + p.era + '" onchange="window.tempEfsanePlayers['+i+'].era=this.value" style="width:70px; background:transparent; border:1px solid rgba(255,255,255,0.2); color:var(--green); padding:6px 8px; border-radius:8px; font-size:13px;"></td>';
        
        html += '<td style="padding:4px;"><button class="btn btn-danger" style="padding:4px 8px; font-size:11px;" onclick="window.tempEfsanePlayers['+i+'].deleted=true; renderEfsanePreview()">Sil</button></td>';
        html += '</tr>';
    });
    
    html += '</table></div>';
    var aliveE = window.tempEfsanePlayers.filter(function(p) { return !p.deleted; }).length;
    html += '<div class="agent-commit"><div class="agent-commit-info"><b>' + aliveE + '</b> oyuncu hazır</div><button class="btn btn-success" onclick="window.commitEfsanePlayers()"> Tümünü Efsanelere Kaydet</button></div>';
    res.innerHTML = html;
  };

  window.commitEfsanePlayers = function() {
    var token = window.getAdminToken ? window.getAdminToken() : null;
    if (!token) {
        toast('Oturum süresi doldu, lütfen tekrar giriş yapın.', 'error');
        return;
    }

    var valid = window.tempEfsanePlayers.filter(function(p) { return !p.deleted; });
    if(valid.length === 0) { toast('Kaydedilecek oyuncu yok!', 'error'); return; }
    
    let added = 0;
    let maxId = 0;
    for(var m=0; m<players.length; m++) { if(players[m].id > maxId) maxId = players[m].id; }
    
    valid.forEach(function(p) {
        maxId++;
        var eraArray = [p.era]; // ['1990lar']
        players.push({
            id: maxId,
            name: p.name,
            kulup: p.kulup,
            mevki: p.mevki,
            uyruk: p.uyruk,
            yas: p.yas,
            no: 0,
            deger: p.deger,
            guc: p.guc,
            zorluk: 1, // Default zorluk
            eras: eraArray // Efsane dönemleri
        });
        added++;
    });
    
    saveAll();
    window.tempEfsanePlayers = [];
    document.getElementById('agent-efsane-result').innerHTML = '';
    toast(added + ' efsane oyuncu eklendi!', 'success');
  };

  // ============================================================
  // AKILLI AJAN — Güncel Kadro: veritabanına yazma (eksikti, eklendi)
  // ============================================================
  window.commitAgentPlayers = function() {
    var token = window.getAdminToken ? window.getAdminToken() : null;
    if (!token) { toast('Oturum süresi doldu, lütfen tekrar giriş yapın.', 'error'); return; }

    var valid = (window.tempAgentPlayers || []).filter(function(p) { return !p.deleted; });
    if (valid.length === 0) { toast('Kaydedilecek oyuncu yok!', 'error'); return; }

    var maxId = 0;
    for (var m = 0; m < players.length; m++) { if (players[m].id > maxId) maxId = players[m].id; }

    var added = 0, skipped = 0;
    valid.forEach(function(p) {
      var key = ((p.name || '') + '|' + (p.kulup || '')).trim().toLowerCase();
      var exists = players.some(function(x) {
        return (((x.name || '') + '|' + (x.kulup || '')).trim().toLowerCase() === key);
      });
      if (exists) { skipped++; return; }
      maxId++;
      players.push({
        id: maxId,
        name: p.name,
        uyruk: p.uyruk || 'Bilinmiyor',
        lig: p.lig || '',
        kulup: p.kulup || 'Bilinmiyor',
        mevki: p.mevki || 'Orta Saha',
        yas: p.yas || 25,
        no: p.no || 0,
        ayak: p.ayak || 'Sağ',
        zorluk: 1,
        deger: p.deger || 1,
        guc: p.guc || 70
      });
      added++;
    });

    if (added === 0) {
      toast('Tüm oyuncular zaten veritabanında (' + skipped + ' kayıt).', 'error');
      return;
    }
    saveAll();
    logAddedPlayers(valid, valid[0].kulup);
    window.tempAgentPlayers = [];
    var res = document.getElementById('agent-guncel-result');
    if (res) {
      res.innerHTML = '<div class="agent-commit"><div class="agent-commit-info"> ' + added + ' oyuncu veritabanına eklendi' + (skipped ? ' · ' + skipped + ' tekrar atlandı' : '') + '</div><button class="btn btn-ghost btn-sm" onclick="document.getElementById(\'agent-guncel-result\').innerHTML=\'\'">Kapat</button></div>';
    }
    toast(added + ' oyuncu veritabanına eklendi' + (skipped ? ', ' + skipped + ' tekrar atlandı' : '') + '.', 'success');
  };

  // ============================================================
  // AKILLI AJAN — Ortak FC: Transfermarkt geçmişi çözümleme
  // (eksikti, eklendi) — tek tıkla kaydeder, "Geri Al" sunar
  // ============================================================
  window.parseAgentOrtak = function() {
    var nameEl = document.getElementById('agent-ortak-oyuncu');
    var textEl = document.getElementById('agent-ortak-text');
    var resEl = document.getElementById('agent-ortak-result');
    var playerName = nameEl ? nameEl.value.trim() : '';
    var raw = textEl ? textEl.value : '';
    if (!playerName) { toast('Önce oyuncu adını yazın.', 'error'); return; }
    if (!raw || raw.trim().length < 10) { toast('Transfer geçmişini yapıştırın.', 'error'); return; }

    var TR_CLUBS = ['Galatasaray','Fenerbahçe','Beşiktaş','Trabzonspor','İstanbul Başakşehir','Başakşehir','Ankaragücü','MKE Ankaragücü','Gençlerbirliği','Konyaspor','Antalyaspor','Alanyaspor','Kayserispor','Demir Sivasspor','Sivasspor','Kasımpaşa','Göztepe','Çaykur Rizespor','Rizespor','Yeni Malatyaspor','Malatyaspor','Denizlispor','Gaziantep FK','Adana Demirspor','Adanaspor','Erzurumspor','Fatih Karagümrük','Karagümrük','Samsunspor','Pendikspor','Eyüpspor','Bodrum FK','Hatayspor','Ümraniyespor','Boluspor','Altay','Manisa FK','Bandırmaspor','Istanbulspor','Akhisarspor','Eskişehirspor','Sakaryaspor','Bucaspor'];
    var FOREIGN_CLUBS = ['Real Madrid','Barcelona','Manchester United','Manchester City','Liverpool','Chelsea','Arsenal','Bayern Münih','Bayern München','Juventus','Milan','Inter','Paris Saint-Germain','Monaco','Olympique Lyon','Marsilya','Porto','Benfica','Ajax','PSV','Wolverhampton','Fulham','Norwich City','Basel','Dynamo Kyiv','Olympiacos','Celtic','Sporting Lizbon','Schalke 04','Hannover 96','Stuttgart','Hamburg','CSKA Moskova','Krasnodar','Standard Liege','Club Brugge','Zulte Waregem','Saint-Étienne','Lille','Nice','Bordeaux','Göztepe SK'];
    var ALL = TR_CLUBS.concat(FOREIGN_CLUBS).sort(function(a, b) { return b.length - a.length; });
    var TRset = {}; TR_CLUBS.forEach(function(c) { TRset[c] = c; });

    var lower = raw.toLocaleLowerCase('tr');
    var spans = [], found = [];
    ALL.forEach(function(n) {
      var needle = n.toLocaleLowerCase('tr');
      var idx = lower.indexOf(needle);
      while (idx !== -1) {
        var before = idx > 0 ? lower.charAt(idx - 1) : '';
        var after = idx + needle.length < lower.length ? lower.charAt(idx + needle.length) : '';
        var boundary = !/[a-zçğıöşü0-9]/.test(before) && !/[a-zçğıöşü0-9]/.test(after);
        var overlaps = spans.some(function(s) { return idx < s[1] && idx + needle.length > s[0]; });
        if (boundary && !overlaps) {
          spans.push([idx, idx + needle.length]);
          found.push({ name: n, idx: idx, tr: !!TRset[n] });
          break;
        }
        idx = lower.indexOf(needle, idx + 1);
      }
    });
    found.sort(function(a, b) { return a.idx - b.idx; });

    var trList = found.filter(function(f) { return f.tr; }).map(function(f) { return f.name; });
    var allList = found.map(function(f) { return f.name; });
    var team1 = '', team2 = '';
    if (trList.length >= 2) { team1 = trList[0]; team2 = trList[1]; }
    else if (trList.length === 1 && allList.length >= 2) {
      team1 = trList[0];
      team2 = allList.filter(function(c) { return c !== team1; })[0];
    } else if (allList.length >= 2) { team1 = allList[0]; team2 = allList[1]; }

    if (!team1 || !team2) {
      if (resEl) resEl.innerHTML = '<span style="color:#ff6b6b;">En az 2 takım bulunamadı. Metnin tamamını kopyalayıp yapıştırın.</span>';
      toast('En az 2 takım bulunamadı.', 'error');
      return;
    }

    var extras = getCommonExtras();
    if (extras.some(function(p) { return (p.player || '').toLowerCase() === playerName.toLowerCase(); })) {
      if (resEl) resEl.innerHTML = '<span style="color:var(--amber);">' + escapeHtml(playerName) + ' zaten ekli.</span>';
      toast('Bu oyuncu zaten ekli.', 'error');
      return;
    }
    var maxId = 0;
    for (var i = 0; i < extras.length; i++) if (extras[i].id > maxId) maxId = extras[i].id;
    var entry = {
      id: maxId + 1,
      player: playerName,
      team1: team1,
      team2: team2,
      zorluk: 3,
      ipucu: playerName + ' — ' + team1 + ' ve ' + team2 + ' takımlarında oynadı.'
    };
    extras.push(entry);
    saveCommonExtras(extras);
    renderCommonList();
    renderGameLibrary();

    if (resEl) {
      resEl.innerHTML = '<div class="agent-commit">' +
        '<div class="agent-commit-info"> <b>' + escapeHtml(playerName) + '</b> eklendi: ' +
        escapeHtml(team1) + ' ↔ ' + escapeHtml(team2) +
        (found.length > 2 ? ' <span style="opacity:.7">(bulunan diğer takımlar: ' + escapeHtml(found.slice(2, 6).join(', ')) + ')</span>' : '') +
        '</div>' +
        '<button class="btn btn-ghost btn-sm" id="agent-ortak-undo">↩ Geri Al</button></div>';
      var undo = document.getElementById('agent-ortak-undo');
      if (undo) undo.addEventListener('click', function() {
        var arr = getCommonExtras().filter(function(p) { return p.id !== entry.id; });
        saveCommonExtras(arr);
        renderCommonList();
        renderGameLibrary();
        if (resEl) resEl.innerHTML = '';
        toast('Geri alındı.', 'success');
      });
    }
    toast(playerName + ' Ortak FC\'ye eklendi (' + team1 + ' ↔ ' + team2 + ').', 'success');
    if (nameEl) nameEl.value = '';
    if (textEl) textEl.value = '';
  };

  // Load saved API key on startup if exists
  document.addEventListener('DOMContentLoaded', function() {
    var savedKey = localStorage.getItem('saha_gemini_key');
    if (savedKey) {
       var el = document.getElementById('gemini-api-key');
       if(el) el.value = savedKey;
    }
  });


function logAddedPlayers(playerList, teamName) {
  var logDiv = document.getElementById('agent-added-log');
  if(!logDiv) return;
  var existing = JSON.parse(localStorage.getItem('agentAddedLog') || '[]');
  var now = new Date().toLocaleString('tr-TR');
  playerList.forEach(function(p) {
    if(p.deleted) return;
    existing.unshift({ name: p.name, team: teamName || p.kulup, date: now });
  });
  if(existing.length > 200) existing = existing.slice(0, 200);
  localStorage.setItem('agentAddedLog', JSON.stringify(existing));
  renderAddedLog();
}

function renderAddedLog() {
  var logDiv = document.getElementById('agent-added-log');
  if(!logDiv) return;
  var existing = JSON.parse(localStorage.getItem('agentAddedLog') || '[]');
  if(existing.length === 0) {
    logDiv.innerHTML = '<em>Henüz oyuncu eklenmedi.</em>';
    return;
  }
  var html = '<table style="width:100%; border-collapse:collapse; font-size:13px;">';
  html += '<tr style="border-bottom:1px solid rgba(255,255,255,0.1);"><th style="text-align:left; padding:5px; color:var(--amber);">Oyuncu</th><th style="text-align:left; padding:5px; color:var(--amber);">Takım</th><th style="text-align:left; padding:5px; color:var(--amber);">Tarih</th></tr>';
  existing.forEach(function(item) {
    html += '<tr style="border-bottom:1px solid rgba(255,255,255,0.05);"><td style="padding:4px;">' + item.name + '</td><td style="padding:4px;">' + item.team + '</td><td style="padding:4px; color:#888;">' + item.date + '</td></tr>';
  });
  html += '</table>';
  logDiv.innerHTML = html;
}

// ============================================================
// 38-0 Dönem Oyuncuları — Yapay Zeka ile Kadro Üretici
// ============================================================
window.teraGenerateAI = async function() {
  var promptEl = document.getElementById('tera-ai-prompt');
  var keyEl = document.getElementById('tera-gemini-key');
  var statusEl = document.getElementById('tera-ai-status');
  var textareaEl = document.getElementById('tera-paste');

  var prompt = promptEl ? promptEl.value.trim() : '';
  var apiKey = keyEl ? keyEl.value.trim() : '';

  if (!apiKey) {
    apiKey = localStorage.getItem('saha_gemini_key') || '';
  }

  if (!apiKey) {
    alert('Lütfen Gemini API Key girin!');
    return;
  }
  if (!prompt) {
    alert('Lütfen takım ve dönem yazın! (Örn: Ankaragücü 1990-1999)');
    return;
  }

  localStorage.setItem('saha_gemini_key', apiKey);
  statusEl.style.display = 'block';

  try {
    var res = await fetch('/api/ai-squad', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-gemini-key': apiKey
      },
      body: JSON.stringify({ prompt: prompt })
    });

    var data = await res.json();
    statusEl.style.display = 'none';

    if (data.error) throw new Error(data.error);

    var lines = data.players.map(function(p) {
      return p.name + ' | ' + (p.mevki || 'Orta Saha') + ' | ' + (p.guc || 80);
    });

    textareaEl.value = lines.join('\n');
    textareaEl.style.border = '2px solid var(--green)';
    setTimeout(function() { textareaEl.style.border = ''; }, 3000);

    alert(data.players.length + ' oyuncu üretildi! Kontrol edip Ekle butonuna basabilirsiniz.');

  } catch(e) {
    statusEl.style.display = 'none';
    alert('Hata: ' + e.message);
  }
};

document.addEventListener('DOMContentLoaded', function() {
  var savedKey = localStorage.getItem('saha_gemini_key');
  if (savedKey) {
    var el1 = document.getElementById('gemini-api-key');
    if (el1) el1.value = savedKey;
    var el2 = document.getElementById('tera-gemini-key');
    if (el2) el2.value = savedKey;
  }
});


  // ---- Akıllı Ajan: az tıklama kısayolları ----
  var _agentSearchTimer = null;
  document.addEventListener('input', function(e) {
    if (e.target && e.target.id === 'agent-team-search') {
      clearTimeout(_agentSearchTimer);
      _agentSearchTimer = setTimeout(function() {
        var el = document.getElementById('agent-team-search');
        if (el && el.value.trim().length >= 3) window.searchTeamApi();
      }, 350);
    }
  });
  document.addEventListener('keydown', function(e) {
    if (!e.target) return;
    if (e.target.id === 'ai-squad-prompt' && e.key === 'Enter') { e.preventDefault(); window.generateAiSquad(); }
    if (e.target.id === 'agent-ortak-oyuncu' && e.key === 'Enter') { e.preventDefault(); window.parseAgentOrtak(); }
  });
  document.addEventListener('DOMContentLoaded', function() {
    var saved = null;
    try { saved = localStorage.getItem('saha_agent_tab'); } catch (err) {}
    if (saved && document.getElementById('agent-tab-' + saved)) window.switchAgentTab(saved);
  });

})();
