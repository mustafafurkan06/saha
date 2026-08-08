import io

PATH = r"c:/Users/mustafa_celikelli/Desktop/Yeni klasör/admin/public/static-app.js"

with io.open(PATH, "r", encoding="utf-8") as f:
    content = f.read()

# setupT38Edit icindeki TEKRAR EDEN ikinci değişken beyan bloğunu ve
# 'var teams = getExistingTeams();' satirini kaldir.

# 1) Ikinci beyan blogu: ilk 'teamSel.innerHTML' den sonra gelen tekrarlayan blok
old_dupe = """    teamSel.innerHTML = '<option value="">Takim secin...</option>' +
      _t38Teams.map(function (t) { return '<option value="' + escapeHtml(t.id) + '">' + escapeHtml(t.name) + '</option>'; }).join('');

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
      _t38Teams.map(function (t) { return '<option value="' + escapeHtml(t.id) + '">' + escapeHtml(t.name) + '</option>'; }).join('');
    function fillEras() {"""

new_clean = """    teamSel.innerHTML = '<option value="">Takim secin...</option>' +
      _t38Teams.map(function (t) { return '<option value="' + escapeHtml(t.id) + '">' + escapeHtml(t.name) + '</option>'; }).join('');
    function fillEras() {"""

if old_dupe in content:
    content = content.replace(old_dupe, new_clean)
    print("Iki kat beyan blogu temizlendi - OK")
else:
    print("UYARI: eslesen blok bulunamadi, mevcut yapiyi kontrol edin")

with io.open(PATH, "w", encoding="utf-8", newline="\n") as f:
    f.write(content)
