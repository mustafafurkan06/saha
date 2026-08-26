const fs = require('fs');

let code = fs.readFileSync('backend/api-routes.js', 'utf8');

// Find the start of the ai-squad route
let startIdx = code.indexOf("router.post('/ai-squad'");
if(startIdx !== -1) {
    let beforeCode = code.substring(0, startIdx);
    
    // The good code
    let goodCode = outer.post('/ai-squad', async (req, res) => {
  try {
    const { prompt } = req.body;
    const apiKey = req.headers['x-gemini-key'];
    
    if (!apiKey) {
      return res.status(400).json({ error: 'Gemini API Anahtar bulunamadi. Lutfen panele ekleyin.' });
    }
    if (!prompt) {
      return res.status(400).json({ error: 'Lutfen bir takim/donem girin.' });
    }

    const sysPrompt = "Sen bir Turk futbol tarihcisisin. Bu istekler SADECE Turkiye Super Ligi'nde oynamis takimlar (ve eski/kapanmis Turk takimlari) icin gecerlidir. Bana kullanicinin istedigi donemin takim kadrosunu JSON formatinda doneceksin. Kadroda o donem o takimda formayi giymis en efsane/populer 18-20 oyuncu olsun.\\nFormat KESINLIKLE VE SADECE su JSON dizisi olmalidir (baska hicbir aciklama, markdown veya geri donus yazma):\\n[\\n  { \\"name\\": \\"Oyuncu Adi\\", \\"mevki\\": \\"Kaleci|Defans|Orta Saha|Kanat|Forvet\\", \\"uyruk\\": \\"Ulke\\", \\"yas\\": 25, \\"guc\\": 85, \\"deger\\": 15 },\\n  ...\\n]\\nNotlar: \\n- yas: o donemki tahmini yas.\\n- guc: 1 ile 99 arasi o donemki prime gucu (orn: Hagi 2000 icin 90).\\n- deger: Milyon Euro cinsinden tahmini piyasa degeri (sayisal).";

    const fetch = require('node-fetch'); // fallback if needed
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + apiKey, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: sysPrompt + '\\n\\nIstenen Kadro: ' + prompt }] }]
      })
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error.message || 'Gemini API Hatasi');
    }

    let text = data.candidates[0].content.parts[0].text;
    text = text.replace(/\\\json/g, '').replace(/\\\/g, '').trim();
    
    const players = JSON.parse(text);
    res.json({ players });

  } catch (err) {
    console.error('AI Squad Error:', err.message);
    res.status(500).json({ error: 'Yapay zeka kadroyu olustururken bir hata olustu veya veriyi JSON yapamadi.' });
  }
});
;

    // Find the end. The route ends right before "// ---------------- API-Football (RapidAPI) uçları ----------------"
    let endIdx = code.indexOf("// ---------------- API-Football (RapidAPI)", startIdx);
    if(endIdx !== -1) {
        let afterCode = code.substring(endIdx);
        fs.writeFileSync('backend/api-routes.js', beforeCode + goodCode + '\n\n' + afterCode);
        console.log("Fixed!");
    } else {
        console.log("Could not find end index");
    }
} else {
    console.log("Could not find start index");
}
