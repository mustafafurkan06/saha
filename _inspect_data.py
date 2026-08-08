# -*- coding: utf-8 -*-
import io, os, re
base = r'c:/Users/mustafa_celikelli/Desktop/Yeni klasör'
out = []

def show_array(path, varname, n=400):
    if not os.path.exists(path):
        return 'MISSING'
    s = io.open(path, encoding='utf-8').read()
    i = s.find(varname)
    if i == -1:
        return '%s NOT FOUND in %s' % (varname, path)
    return s[i:i+n]

# draft.html
out.append('===== DRAFT TRANSFERS =====')
out.append(show_array(base+'/draft.html', 'const TRANSFERS', 500))

# izgara9.html
out.append('\n===== IZGARA PLAYERS_DB =====')
out.append(show_array(base+'/izgara9.html', 'PLAYERS_DB', 500))

# anagram.html
out.append('\n===== ANAGRAM PLAYER_POOL =====')
out.append(show_array(base+'/anagram.html', 'PLAYER_POOL', 500))

# kariyer-yolu.html
out.append('\n===== KARIYER CAREERS =====')
out.append(show_array(base+'/kariyer-yolu.html', 'const CAREERS', 500))

# rota-players.js - window exposure?
out.append('\n===== ROTA-PLAYERS.JS tail =====')
s = io.open(base+'/data/rota-players.js', encoding='utf-8').read()
out.append('...%r' % s[-300:])

# common-players.js - window exposure?
out.append('\n===== COMMON-PLAYERS.JS tail =====')
s = io.open(base+'/data/common-players.js', encoding='utf-8').read()
out.append('...%r' % s[-200:])

# kayip11-matches.js - window exposure? already known yes but confirm
out.append('\n===== KAYIP11-MATCHES.JS window =====')
s = io.open(base+'/data/kayip11-matches.js', encoding='utf-8').read()
out.append('window.MATCHES in kayip11: ' + str('window.MATCHES' in s))

io.open(base + '/_inspect_data.txt', 'w', encoding='utf-8').write('\n'.join(out))
print('written')

