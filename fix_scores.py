import os, re, glob

count = 0
for file in glob.glob('*.html'):
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    orig = content
    # Tek satirlik isDaily kontrollerini kaldir: if (isDaily) SAHA.submitScore(...)
    content = re.sub(r'if\s*\(\s*isDaily\s*\)\s*(SAHA\.submitScore[^\n;]+;?)', r'\1', content)
    
    # Suslu parantezli isDaily kontrollerini kaldir: if (isDaily) { SAHA.submitScore(...) }
    content = re.sub(r'if\s*\(\s*isDaily\s*\)\s*\{\s*(SAHA\.submitScore[^}]+)\s*\}', r'\1', content)
    
    # Streak guncellemeleri: if (isDaily) SAHA.updateStreak(...)
    content = re.sub(r'if\s*\(\s*isDaily\s*\)\s*(SAHA\.updateStreak[^\n;]+;?)', r'\1', content)
    
    if orig != content:
        with open(file, 'w', encoding='utf-8') as f:
            f.write(content)
        count += 1
        print(f"Düzeltildi: {file}")

print(f"Toplam {count} dosya güncellendi.")
