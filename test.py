import urllib.request
import json

url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent'
headers = {'Content-Type': 'application/json', 'x-goog-api-key': 'AQ.Ab8RN6KNiB6ds8ohJoHtgBi07Lvie-8B8y1ZzkhAf0yNdFYBkw'}
data = json.dumps({"contents": [{"parts": [{"text": "Hi"}]}]}).encode('utf-8')

req = urllib.request.Request(url, data=data, headers=headers)
try:
    with urllib.request.urlopen(req) as f:
        print("Status:", f.status)
        print(f.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print("Status:", e.code)
    print(e.read().decode('utf-8'))
