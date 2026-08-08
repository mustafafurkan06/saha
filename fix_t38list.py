import io

PATH = r"c:/Users/mustafa_celikelli/Desktop/Yeni klasör/admin/public/static-app.js"

with io.open(PATH, "r", encoding="utf-8") as f:
    content = f.read()

# renderT38List icindeki _t38Teams referanslarini 'teams' e geri cevir (base takimlar ekstra listesinde gorunmesin)
start = content.find("  function renderT38List() {")
end = content.find("  function addT38EraRow()", start)
if start == -1 or end == -1 or end <= start:
    print("HATA: renderT38List araligi bulunamadi")
    raise SystemExit(1)

body = content[start:end]
# renderT38List TUMUYLA _t38Teams yerine teams kullanmali (getT38Teams -> ekstra listesi)
body = body.replace("_t38Teams", "teams")

content = content[:start] + body + content[end:]

with io.open(PATH, "w", encoding="utf-8", newline="\n") as f:
    f.write(content)

print("renderT38List icindeki _t38Teams -> teams geri cevrildi - OK")
