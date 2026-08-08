# -*- coding: utf-8 -*-
import io, os, re
base = r'c:/Users/mustafa_celikelli/Desktop/Yeni klasör'
out = []

def count_in_file(path, pattern):
    if not os.path.exists(path):
        return 'MISSING'
    s = io.open(path, encoding='utf-8').read()
    return len(re.findall(pattern, s))

p = os.path.join(base, 'data', 'teams.js')
out.append('TEAMS_ERA (takim objeleri): %d' % count_in_file(p, r"\n\s*\{\s*\n\s*id: '"))

p = os.path.join(base, 'data', 'kayip11-matches.js')
s = io.open(p, encoding='utf-8').read()
out.append('MATCHES: %d' % len(re.findall(r"\{\s*id:'", s)))

p = os.path.join(base, 'data', 'rota-players.js')
s = io.open(p, encoding='utf-8').read()
out.append('ROTA_PLAYERS: %d' % len(re.findall(r"\{\s*name:", s)))

p = os.path.join(base, 'data', 'common-players.js')
s = io.open(p, encoding='utf-8').read()
out.append('COMMON_PLAYERS: %d' % len(re.findall(r"\{\s*id:\s*\d+,\s*player:", s)))

p = os.path.join(base, 'draft.html')
s = io.open(p, encoding='utf-8').read()
out.append('DRAFT TRANSFERS: %d' % len(re.findall(r"\{\s*name:'", s)))

p = os.path.join(base, 'kariyer-yolu.html')
s = io.open(p, encoding='utf-8').read()
out.append('KARIYER CAREERS: %d' % len(re.findall(r"\{\s*name:", s)))

p = os.path.join(base, 'izgara9.html')
s = io.open(p, encoding='utf-8').read()
out.append('IZGARA PLAYERS_DB: %d' % len(re.findall(r"\{\s*id:\s*\d+", s)))

p = os.path.join(base, 'anagram.html')
s = io.open(p, encoding='utf-8').read()
out.append('ANAGRAM PLAYER_POOL: %d' % len(re.findall(r"\{\s*name:", s)))

io.open(base + '/_counts.txt', 'w', encoding='utf-8').write('\n'.join(out))
print('written')

