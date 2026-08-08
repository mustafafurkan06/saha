# -*- coding: utf-8 -*-
import io, os, re
base = r'c:/Users/mustafa_celikelli/Desktop/Yeni klasör'
out = []
games = ['draft.html','kariyer-yolu.html','izgara9.html','anagram.html','kayip11.html','rota.html','ortak-futbolcu.html','38-0.html']
keys = ['draft_extra','kariyer_extra','izgara9_extra','anagram_extra','kayip11_extra','rota_extra','common_extra','teams_era_extra','teams_era_edits','teams_era_renames']
for f in games:
    p = os.path.join(base, f)
    if not os.path.exists(p):
        out.append('MISSING: ' + f); continue
    s = io.open(p, encoding='utf-8').read()
    found = [k for k in keys if k in s]
    # Also find what data source variable names the game uses
    arrs = re.findall(r'const\s+([A-Z_]+)\s*=', s)
    out.append('%s -> keys=%s | consts=%s' % (f, found, arrs[:8]))

# players.js integrity
p = os.path.join(base, 'js', 'players.js')
s = io.open(p, encoding='utf-8').read()
out.append('\nplayers.js length=%d' % len(s))
out.append('has corruption text: %s' % ('mevcut oyuncu, tekrar ekleme' in s))
out.append('player objects {id: count = %d' % s.count('{id:'))
# Check the file ends correctly
tail = s[-400:]
out.append('tail: ...%r' % tail)

res = '\n'.join(out)
io.open(base + '/_check4_report.txt', 'w', encoding='utf-8').write(res)
print('written')

