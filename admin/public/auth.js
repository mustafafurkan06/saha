// ============================================================
// SAHA Admin — Giriş / Kimlik Doğrulama
// ============================================================
(function () {
  'use strict';

  var TOKEN_KEY = 'saha_admin_token';

  function getToken() {
    return sessionStorage.getItem(TOKEN_KEY);
  }
  window.getAdminToken = getToken;

  function showApp() {
    document.getElementById('admin-login-screen').classList.add('hidden');
    document.getElementById('admin-layout').style.display = '';
    if (typeof window.onAdminAuthenticated === 'function') {
      window.onAdminAuthenticated();
    }
  }

  function showLogin(message) {
    var layout = document.getElementById('admin-layout');
    if (layout) layout.style.display = 'none';
    document.getElementById('admin-login-screen').classList.remove('hidden');
    var err = document.getElementById('admin-login-error');
    if (message) {
      err.textContent = message;
      err.classList.remove('hidden');
    } else {
      err.classList.add('hidden');
    }
    var pwField = document.getElementById('admin-login-password');
    if (pwField) { pwField.value = ''; pwField.focus(); }
  }

  function checkToken() {
    var token = getToken();
    if (!token) { showLogin(); return; }
    fetch('/api/admin/check', { headers: { 'x-admin-token': token } })
      .then(function (res) {
        if (res.ok) { showApp(); }
        else { sessionStorage.removeItem(TOKEN_KEY); showLogin(); }
      })
      .catch(function () { showLogin('Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin.'); });
  }

  var form = document.getElementById('admin-login-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var pw = document.getElementById('admin-login-password').value;
      fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pw })
      }).then(function (res) {
        if (!res.ok) throw new Error('Şifre yanlış.');
        return res.json();
      }).then(function (data) {
        sessionStorage.setItem(TOKEN_KEY, data.token);
        showApp();
      }).catch(function (err) {
        showLogin(err.message || 'Giriş başarısız.');
      });
    });
  }

  checkToken();
})();
