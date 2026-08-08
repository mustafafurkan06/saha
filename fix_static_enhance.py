import io

PATH = r"c:/Users/mustafa_celikelli/Desktop/Yeni klasör/admin/public/static-app.js"

with io.open(PATH, "r", encoding="utf-8") as f:
    content = f.read()

# =========================================================
# 1) renderGameLibrary: temel veritabanı miktarlarını da göster
# =========================================================
old_lib = """  function renderGameLibrary() {
    var t38 = getJSON('teams_era_extra') || [];
    var k11 = getJSON('kayip11_extra') || [];
    var rota = getJSON('rota_extra') || [];
    var common = getJSON('common_extra') || [];
    var draft = getJSON('draft_extra') || [];
    var kariyer = getJSON('kariyer_extra') || [];
    var izgara = getJSON('izgara9_extra') || [];
    var anagram = getJSON('anagram_extra') || [];

    if ($('g-t38')) $('g-t38').textContent = t38.length;
    if ($('g-k11')) $('g-k11').textContent = k11.length;
    if ($('g-rota')) $('g-rota').textContent = rota.length;
    if ($('g-common')) $('g-common').textContent = common.length;
    if ($('g-draft')) $('g-draft').textContent = draft.length;
    if ($('g-kariyer')) $('g-kariyer').textContent = kariyer.length;
    if ($('g-izgara')) $('g-izgara').textContent = izgara.length;
    if ($('g-anagram')) $('g-anagram').textContent = anagram.length;
  }"""

new_lib = """  function countRotaPlayers() {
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
  }"""

if old_lib in content:
    content = content.replace(old_lib, new_lib)
    print("1) renderGameLibrary guncellendi - OK")
else:
    print("1) HATA: renderGameLibrary eski metni bulunamadi")

# =========================================================
# 2) refreshT38EditTeams fonksiyonunu ekle
#    ve setupT38Edit icinde kullanilabilir yap
# =========================================================
# setupT38Edit icinde teams dizisini global olarak kullanmak yerine
# ekstra takimlar eklenince yenilenmesi icin bir yardimci ekleyelim.
# setupT38Edit icindeki takim listeleme kismini fonksiyona cikaralim.

old_setup_start = """  function setupT38Edit() {
    var teamSel = $('t38-edit-team');
    var eraSel = $('t38-edit-era');
    var playersBox = $('t38-edit-players');
    var addBtn = $('t38-edit-add');
    var manualBtn = $('t38-edit-manual');
    var resetBtn = $('t38-edit-reset');
    var saveBtn = $('t38-edit-save');
    var statusEl = $('t38-edit-status');
    if (!teamSel || !eraSel) return;
    var teams = getExistingTeams();
    teamSel.innerHTML = '<option value="">Takim secin...</option>' +
      teams.map(function (t) { return '<option value="' + escapeHtml(t.id) + '">' + escapeHtml(t.name) + '</option>'; }).join('');
    function fillEras() {"""

new_setup_start = """  var _t38TeamSel = null;
  var _t38EraSel = null;
  var _t38Teams = [];

  function refreshT38EditTeams() {
    if (!_t38TeamSel) return;
    _t38Teams = getExistingTeams();
    var prevVal = _t38TeamSel.value;
    _t38TeamSel.innerHTML = '<option value="">Takim secin...</option>' +
      _t38Teams.map(function (t) { return '<option value="' + escapeHtml(t.id) + '">' + escapeHtml(t.name) + '</option>'; }).join('');
    if (prevVal) {
      // onceki secim hala varsa koru
      var stillThere = false;
      for (var i = 0; i < _t38Teams.length; i++) if (_t38Teams[i].id === prevVal) { stillThere = true; break; }
      if (stillThere) _t38TeamSel.value = prevVal;
    }
    if (_t38EraSel) { _t38EraSel.innerHTML = '<option value="">Donem secin...</option>'; }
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
    _t38TeamSel = teamSel;
    _t38EraSel = eraSel;
    _t38Teams = getExistingTeams();
    refreshT38EditTeams();
    var teams = _t38Teams;
    function fillEras() {"""

with io.open(PATH, "w", encoding="utf-8", newline="\n") as f:
    f.write(content)

print("2) refreshT38EditTeams + setupT38Edit guncellemesi yazildi - OK")
