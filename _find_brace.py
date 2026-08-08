import re

def process(path):
    with open(path, 'r', encoding='utf-8') as f:
        lines = f.read().split('\n')

    depth = 0
    for i, line in enumerate(lines, 1):
        # strip comments and strings crudely
        s = line
        s = re.sub(r"'[^'\\]*(?:\\.[^'\\]*)*'", "''", s)
        s = re.sub(r'"[^"\\]*(?:\\.[^"\\]*)*"', '""', s)
        s = re.sub(r'`[^`]*`', '``', s)
        s = re.sub(r'//.*', '', s)
        opens = s.count('{') - s.count('}')
        if opens:
            print('%4d  depth_before=%d  opens=%d  | %s' % (i, depth, opens, line.strip()[:100]))
            depth += opens

print('=== static-app.js brace trace ===')
process('admin/public/static-app.js')
