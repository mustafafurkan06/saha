# -*- coding: utf-8 -*-
import io, re
base = r'c:/Users/mustafa_celikelli/Desktop/Yeni klasör'
p = base + r'/admin/public/static-app.js'
s = io.open(p, encoding='utf-8').read()

# Find names of functions
fns = re.findall(r'function\s+([A-Za-z0-9_]+)\s*\(', s)
print('Defined functions:')
for f in fns:
    print('  -', f)

# Check renderGameLibrary / renderGameSummary references
for name in ['renderGameLibrary', 'renderGameSummary', 'renderGameSummaryCards']:
    print('\n%s defined=%s  called=%d times' % (name, ('function '+name) in s, len(re.findall(r'\b'+name+r'\s*\(', s))))

# Find which function contains the g-t38 references
i = s.find("$('g-t38')")
print('\ncontext around g-t38:')
print(s[max(0,i-400):i+200])
