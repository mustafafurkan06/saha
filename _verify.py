# -*- coding: utf-8 -*-
import re

# 1) iletisim.html feedback kayit formatini kontrol et
s = open('iletisim.html', encoding='utf-8').read()
idx = s.find('saha_feedback')
if idx == -1:
    print('iletisim.html: saha_feedback NOT FOUND')
else:
    print('--- iletisim.html saha_feedback context ---')
    print(s[idx-200:idx+400])
    print('-------------------------------------------')

# 2) static-app.js brace balance
js = open('admin/public/static-app.js', encoding='utf-8').read()
print('static-app.js open braces:', js.count('{'), 'close braces:', js.count('}'))
print('setupFeedback present:', 'setupFeedback' in js)
print('renderFeedback present:', 'renderFeedback' in js)
print('feedback-list present:', "'feedback-list'" in js)
