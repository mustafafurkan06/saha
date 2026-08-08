import io
c = io.open(r'c:/Users/mustafa_celikelli/Desktop/Yeni klasör/admin/public/static-app.js', encoding='utf-8').read()
lines = c.split('\n')
print("TOTAL LINES:", len(lines))
print("=== FUNCTIONS ===")
for i, l in enumerate(lines):
    s = l.strip()
    if s.startswith('function ') or s.startswith('// ====='):
        print(i, s[:80])
print("\n=== CALL SITES (renderAll/loadStats/renderGameLibrary/loadAll) ===")
for i, l in enumerate(lines):
    if 'renderGameLibrary' in l or 'renderAll();' in l or 'loadAll();' in l or 'renderDashboardExtras()' in l:
        print(i, l.strip()[:90])
