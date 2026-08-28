const apiKey = 'AQ.Ab8RN6KNiB6ds8ohJoHtgBi07Lvie-8B8y1ZzkhAf0yNdFYBkw';
const fetch = require('./backend/node_modules/node-fetch');

async function test() {
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({ contents: [{ parts: [{ text: 'Hi' }] }] })
  });
  console.log(res.status);
  const text = await res.text();
  console.log(text);
}
test();
