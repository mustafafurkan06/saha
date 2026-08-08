import io

PATH = r"c:/Users/mustafa_celikelli/Desktop/Yeni klasör/admin/public/static-app.js"

with io.open(PATH, "r", encoding="utf-8") as f:
    content = f.read()

old = "function getExistingTeams() {\n    var src = window['TEAMS_ERA'] || [];\n    return src.map(function (t) { return { id: t.id, name: t.name, eras: t.eras || {} }; });\n  }"

new = """function getExistingTeams() {
    var src = window['TEAMS_ERA'] || [];
    var result = src.map(function (t) { return { id: t.id, name: t.name, eras: t.eras || {} }; });
    var extras = getJSON('teams_era_extra') || [];
    for (var i = 0; i < extras.length; i++) {
      var t = extras[i];
      if (!t || !t.id) continue;
      var found = false;
      for (var j = 0; j < result.length; j++) { if (result[j].id === t.id) { found = true; break; } }
      if (found) continue;
      result.push({ id: t.id, name: t.name || t.id, eras: t.eras || {} });
    }
    return result;
  }"""

if old in content:
    content = content.replace(old, new)
    with io.open(PATH, "w", encoding="utf-8", newline="\n") as f:
        f.write(content)
    print("REPLACED")
else:
    print("OLD NOT FOUND")
    # try finding the src line
    for line in content.split("\n"):
        if "getExistingTeams" in line:
            print("FOUND LINE:", repr(line))
