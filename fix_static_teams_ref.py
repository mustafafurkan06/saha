import io

PATH = r"c:/Users/mustafa_celikelli/Desktop/Yeni klasör/admin/public/static-app.js"

with io.open(PATH, "r", encoding="utf-8") as f:
    content = f.read()

# setupT38Edit fonksiyonunun govdesini bul ve icindeki 'teams.' referanslarini '_t38Teams.' yap,
# ama yalnizca setupT38Edit fonksiyonu icinde. 'var teams = _t38Teams;' satirini ekle.

start = content.find("  function setupT38Edit() {")
# setupT38Edit'in bittigi yeri bul: sonraki '  function ' veya '  var ' (refactor) seviyesinde
# Basit yaklasim: setupT38Edit baslangici ile setupT38 fonksiyonu arasi
end_marker = "  function setupT38() {"
end = content.find(end_marker)
if start == -1 or end == -1 or end <= start:
    print("HATA: setupT38Edit araligi bulunamadi")
    raise SystemExit(1)

body = content[start:end]

# 'var teams = _t38Teams;' satirini ekle (yoksa)
if "var teams = _t38Teams;" not in body:
    body = body.replace("_t38Teams = getExistingTeams();",
                        "_t38Teams = getExistingTeams();\n    var teams = _t38Teams;", 1)

# teams. referanslarini _t38Teams. yap (fillEras, promptAndAddPlayer, addBtn, syncRenameField icinde)
# 'var teams = getExistingTeams();' zaten degistirildi / 'var teams = _t38Teams;' eklendi
# teams.length ve teams[i] referanslarini guncelle
body = body.replace("teams.length", "_t38Teams.length")
body = body.replace("teams[i]", "_t38Teams[i]")
body = body.replace("teams[id]", "_t38Teams[id]")
# teams.map
body = body.replace("teams.map", "_t38Teams.map")

content = content[:start] + body + content[end:]

with io.open(PATH, "w", encoding="utf-8", newline="\n") as f:
    f.write(content)

print("setupT38Edit icindeki teams referanslari _t38Teams ile degistirildi - OK")
print("var teams = _t38Teams; eklendi - OK")
