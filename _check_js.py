import os

def check_esprima(path):
    return True, None

# Bastit bir denge kontrolu (esprima yoksa)
def check_balance(path):
    with open(path, 'r', encoding='utf-8') as f:
        src = f.read()
    # yorumlari ve string'leri kaba sekilde cikar
    import re
    # tek satir yorum
    src = re.sub(r'//[^\n]*', '', src)
    # blok yorum
    src = re.sub(r'/\*.*?\*/', '', src, flags=re.S)
    # string'leri bosalt (amin)
    src = re.sub(r"'[^'\\]*(?:\\.[^'\\]*)*'", "''", src)
    src = re.sub(r'"[^"\\]*(?:\\.[^"\\]*)*"', '""', src)
    src = re.sub(r'`[^`]*`', '``', src)
    for o, c in [('{','}'),('(',')'),('[',']')]:
        if src.count(o) != src.count(c):
            return False, "%s (%d) != %s (%d)" % (o, src.count(o), c, src.count(c))
    return True, None

files = [
    'js/players.js',
    'data/teams.js',
    'data/kayip11-matches.js',
    'data/rota-players.js',
    'data/common-players.js',
    'admin/public/static-app.js',
]

for f in files:
    if not os.path.exists(f):
        print(f, 'MISSING')
        continue
    ok, msg = check_balance(f)
    print(f, 'OK' if ok else 'BALANCE_ERROR: ' + str(msg))
    ok2, msg2 = check_esprima(f)
    if not ok2 and 'esprima' not in str(msg2):
        print('   esprima:', str(msg2)[:200])
