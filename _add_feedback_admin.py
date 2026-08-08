# -*- coding: utf-8 -*-

f = 'admin/public/static-app.js'
s = open(f, encoding='utf-8').read()

# 1) setupActionButtons fonksiyonunu kapatmadan once feedback fonksiyonlarini ekle.
marker = """  loadAll();
  renderAll();"""
feedback_fn = """  // ===== GERİ BİLDİRİM YÖNETİMİ (localStorage 'saha_feedback') =====
  var FEEDBACK_KEY = 'saha_feedback';
  function getFeedback() {
    try { return JSON.parse(localStorage.getItem(FEEDBACK_KEY) || '[]') || []; }
    catch (e) { return []; }
  }
  function saveFeedback(list) {
    try { localStorage.setItem(FEEDBACK_KEY, JSON.stringify(list)); } catch (e) {}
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
    var list = getFeedback();
    if (!list.length) {
      box.innerHTML = '<div class="empty-msg">Henüz geri bildirim yok. Kullanıcılar iletisim.html üzerinden gönderdiğinde burada görünür.</div>';
      return;
    }
    var typeLabels = { opinion: '💡 Öneri', bug: '🐞 Hata', other: '💬 Diğer' };
    var statusLabels = { yeni: '🆕 Yeni', okundu: '📖 Okundu' };
    var html = list.slice().reverse().map(function (fb, i) {
      var origIdx = list.length - 1 - i;
      return '<div class="mini-stat" style="border-left:3px solid ' + (fb.status === 'okundu' ? 'var(--pitch)' : 'var(--amber)') + ';padding-left:10px;margin-bottom:10px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">' +
        '<div class="m-label">' + escapeHtml(fb.game || 'Genel') + ' · ' + escapeHtml(typeLabels[fb.type] || fb.type) + '</div>' +
        '<span style="font-size:11px;color:var(--text-muted);">' + fmtDate(fb.date) + ' · ' + escapeHtml(statusLabels[fb.status] || fb.status) + '</span>' +
        '</div>' +
        '<div style="font-size:13px;color:var(--chalk);margin-top:6px;white-space:pre-wrap;">' + escapeHtml(fb.message) + '</div>' +
        '<div style="margin-top:8px;display:flex;gap:8px;">' +
        '<button class="btn btn-ghost btn-sm" data-fbdone="' + origIdx + '">' + (fb.status === 'okundu' ? '↺ Yeni yap' : '✓ Okundu işaretle') + '</button>' +
        '<button class="btn btn-danger btn-sm" data-fbdel="' + origIdx + '">🗑 Sil</button>' +
        '</div>' +
        '</div>';
    }).join('');
    box.innerHTML = html;

    var doneBtns = box.querySelectorAll('[data-fbdone]');
    for (var a = 0; a < doneBtns.length; a++) {
      (function (idx) {
        doneBtns[a].addEventListener('click', function () {
          var arr = getFeedback();
          if (arr[idx]) {
            arr[idx].status = (arr[idx].status === 'okundu') ? 'yeni' : 'okundu';
            saveFeedback(arr);
            renderFeedback();
          }
        });
      })(parseInt(doneBtns[a].dataset.fbdone, 10));
    }
    var delBtns = box.querySelectorAll('[data-fbdel]');
    for (var b = 0; b < delBtns.length; b++) {
      (function (idx) {
        delBtns[b].addEventListener('click', function () {
          if (!confirm('Bu geri bildirimi silmek istediğinize emin misiniz?')) return;
          var arr = getFeedback();
          arr.splice(idx, 1);
          saveFeedback(arr);
          renderFeedback();
          toast('Geri bildirim silindi.', 'success');
        });
      })(parseInt(delBtns[b].dataset.fbdel, 10));
    }
  }
  function setupFeedback() {
    var refresh = $('fb-refresh');
    if (refresh) refresh.addEventListener('click', function () { renderFeedback(); toast('Geri bildirimler yenilendi.', 'success'); });
    renderFeedback();
  }

  loadAll();
  renderAll();"""
assert marker in s, "marker not found"
s = s.replace(marker, feedback_fn, 1)

# 2) Baslangic cagrilarina setupFeedback ekle
old_start = """  setupGameTabs();
  setupNavigation();
  setupActionButtons();
})();"""
new_start = """  setupGameTabs();
  setupNavigation();
  setupActionButtons();
  setupFeedback();
})();"""
assert old_start in s, "start calls not found"
s = s.replace(old_start, new_start, 1)

open(f, 'w', encoding='utf-8').write(s)
print("static-app.js feedback added OK")
