import io

PATH = r"c:/Users/mustafa_celikelli/Desktop/Yeni klasör/admin/public/static-app.js"

with io.open(PATH, "r", encoding="utf-8") as f:
    content = f.read()

# refreshT38EditTeams fonksiyonunu ekle: setupT38Edit fonksiyonundan HEMEN ONCE
anchor = "  function setupT38Edit() {\n    var teamSel = $('t38-edit-team');"

new_func = """  var _t38TeamSel = null;
  var _t38EraSel = null;
  var _t38Teams = [];

  function refreshT38EditTeams() {
    if (!_t38TeamSel) return;
    _t38Teams = getExistingTeams();
    var prevVal = _t38TeamSel.value;
    _t38TeamSel.innerHTML = '<option value="">Takim secin...</option>' +
      _t38Teams.map(function (t) { return '<option value="' + escapeHtml(t.id) + '">' + escapeHtml(t.name) + '</option>'; }).join('');
    if (prevVal) {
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
    teamSel.innerHTML = '<option value="">Takim secin...</option>' +
      _t38Teams.map(function (t) { return '<option value="' + escapeHtml(t.id) + '">' + escapeHtml(t.name) + '</option>'; }).join('');
"""

if anchor in content:
    content = content.replace(anchor, new_func)
    print("refreshT38EditTeams fonksiyonu eklendi - OK")
else:
    print("HATA: anchor bulunamadi")

with io.open(PATH, "w", encoding="utf-8", newline="\n") as f:
    f.write(content)
