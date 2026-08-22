const fetch = require('node-fetch');
async function test() {
    const res = await fetch('https://www.transfermarkt.com.tr/galatasaray-istanbul/kader/verein/141/saison_id/2024', {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36' }
    });
    console.log(res.status);
    const text = await res.text();
    console.log(text.substring(0, 100));
}
test();
