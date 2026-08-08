# -*- coding: utf-8 -*-
import io

specs = {
  '38-0.html': '38-0',
  'kadro.html': 'KADRO',
  'liderlik.html': 'LİDERLİK',
  'ortak-futbolcu.html': 'ORTAK FC',
}

for f, gname in specs.items():
    s = open(f, encoding='utf-8').read()
    footer = ('<footer>\n'
              '  <div style="display:flex; gap:16px; justify-content:center; margin-bottom:8px; flex-wrap:wrap;">\n'
              '    <a href="hakkinda.html" style="color:var(--grey); text-decoration:none; font-family:\'JetBrains Mono\',monospace; font-size:11px; letter-spacing:0.05em; text-transform:uppercase;">Hakkında</a>\n'
              '    <a href="iletisim.html" style="color:var(--grey); text-decoration:none; font-family:\'JetBrains Mono\',monospace; font-size:11px; letter-spacing:0.05em; text-transform:uppercase;">İletişim</a>\n'
              '  </div>\n'
              '  <div>SAHA · ' + gname + ' · Tüm veriler yaklaşıktır · v1.0</div>\n'
              '</footer>\n')
    if '</body>' in s:
        # Sadece zaten footer yoksa ekle (çift ekleme önle)
        if '<footer>' not in s:
            s = s.replace('</body>', footer + '</body>', 1)
            open(f, 'w', encoding='utf-8').write(s)
            print('ADDED footer to', f)
        else:
            print('ALREADY HAS footer:', f)
    else:
        print('NO </body> in', f)
