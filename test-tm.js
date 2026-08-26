const fetch = require('node-fetch');

(async () => {
    try {
        const res = await fetch('https://www.transfermarkt.com.tr/schnellsuche/ergebnis/schnellsuche?query=galatasaray', {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
        });
        const html = await res.text();
        // Look for the first club link
        const match = html.match(/href="\/([^\/]+)\/startseite\/verein\/(\d+)"/);
        if (match) {
            console.log('Club URL:', match[0]);
            console.log('Club Slug:', match[1]);
            console.log('Club ID:', match[2]);
            
            // Fetch club squad
            const squadUrl = https://www.transfermarkt.com.tr/ + match[1] + /kader/verein/ + match[2] + /saison_id/2024/plus/1;
            console.log('Fetching:', squadUrl);
            const squadRes = await fetch(squadUrl, {
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
            });
            const squadHtml = await squadRes.text();
            console.log('Squad HTML length:', squadHtml.length);
        } else {
            console.log('Club not found');
        }
    } catch(e) {
        console.log(e);
    }
})();
