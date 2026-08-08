# -*- coding: utf-8 -*-
s = open('anagram.html', encoding='utf-8').read()
checks = {
  'SCORE_KEY': 'saha_anagram_score' in s,
  'loadScore fn': 'function loadScore' in s,
  'saveScore fn': 'function saveScore' in s,
  'saveScore call in updateStats': 'saveScore();' in s,
  'loadScore call at start': 'loadScore();' in s,
  'localStorage.removeItem in reset': 'localStorage.removeItem(SCORE_KEY)' in s,
}
for k, v in checks.items():
    print(k, ':', v)
print('SCORE_KEY count:', s.count('SCORE_KEY'))
