import sys

with open('admin/public/static-app.js', 'r', encoding='utf-8') as f:
    content = f.read()

last_iife_end = content.rfind('})();')
if last_iife_end == -1:
    print("Could not find })();")
    sys.exit(1)

base_code = content[:last_iife_end]

agent_code = """
  // ============ AKILLI AJAN ============
  window.switchAgentTab = function(tabId) {
    document.querySelectorAll('.agent-tab-content').forEach(el => el.style.display = 'none');
    document.querySelectorAll('.agent-tabs button').forEach(el => el.classList.remove('active'));
    document.getElementById('agent-tab-' + tabId).style.display = 'block';
    event.target.classList.add('active');
  };

  window.parseAgentGuncel = async function() {
    const text = document.getElementById('agent-guncel-text').value;
    const team = document.getElementById('agent-guncel-takim').value || 'Bilinmiyor';
    const res = document.getElementById('agent-guncel-result');
    if(!text.trim()) return res.innerText = 'Lütfen metin girin.';
    res.innerText = 'Çözümleniyor...';
    
    try {
      let added = 0;
      let cleanText = text.replace(/\[([^[\]]+)\]\([^)]+\)/g, "");
      const lines = cleanText.split('\\n').map(l => l.trim()).filter(l => l.length > 0);
      
      const positions = ['kaleci', 'stoper', 'bek', 'libero', 'orta saha', 'numara', 'kanat', 'santrafor', 'forvet'];
      
      for (let i = 0; i < lines.length; i++) {
        let line = lines[i].toLowerCase();
        let isPos = positions.some(p => line.includes(p));
        
        if (isPos && i > 0) {
          let name = lines[i-1];
          if (name.length < 3 || !isNaN(name)) continue;
          
          let pos = 'Orta Saha';
          if (line.includes('kaleci')) pos = 'Kaleci';
          else if (line.includes('stoper') || line.includes('bek')) pos = 'Defans';
          else if (line.includes('forvet') || line.includes('santrafor') || line.includes('kanat')) pos = 'Forvet';
          
          let val = 2.0; 
          for (let j = 0; j <= 3; j++) {
            if (i+j < lines.length) {
              let nextLine = lines[i+j].toLowerCase();
              if (nextLine.includes('€') || nextLine.includes('bin') || nextLine.includes('mil')) {
                let numMatch = nextLine.match(/([\\d\\.,]+)/);
                if (numMatch) {
                   let numStr = numMatch[1].replace(',', '.');
                   let num = parseFloat(numStr);
                   if (nextLine.includes('bin')) val = num / 1000;
                   else val = num; 
                }
                break;
              }
            }
          }
          
          const guc = Math.min(99, Math.max(55, Math.floor(65 + (val * 0.8)))); 
          
          let maxId = players.reduce((m, p) => Math.max(m, p.id || 0), 0);
          players.push({
            id: maxId + 1,
            name: name,
            uyruk: 'Bilinmiyor',
            lig: 'Süper Lig',
            kulup: team,
            mevki: pos,
            yas: 25,
            no: 99,
            ayak: 'Sað',
            zorluk: guc > 85 ? 1 : (guc > 75 ? 2 : 3),
            deger: val,
            guc: guc
          });
          added++;
        }
      }
      
      if(added > 0) {
        saveAll();
        renderAll();
        res.innerText = added + ' oyuncu listeye eklendi ve sunucuya kaydedildi!';
      } else {
        res.innerText = 'Okunabilir oyuncu bulunamadý. Lütfen tabloyu düzgün kopyaladýðýnýzdan emin olun.';
      }
    } catch (err) {
      res.innerText = 'Hata: ' + err.message;
    }
  };

  window.parseAgentOrtak = async function() {
      const text = document.getElementById('agent-ortak-text').value;
      const player = document.getElementById('agent-ortak-oyuncu').value;
      const res = document.getElementById('agent-ortak-result');
      if(!text.trim() || !player.trim()) return res.innerText = 'Lütfen bilgileri girin.';
      
      const teams = [];
      const tr = ['Galatasaray', 'Fenerbahçe', 'Beþiktaþ', 'Trabzonspor', 'Baþakþehir'];
      tr.forEach(t => { if(text.toLowerCase().includes(t.toLowerCase())) teams.push(t); });
      
      let pairs = [];
      for(let i=0; i<teams.length; i++) {
        for(let j=i+1; j<teams.length; j++) {
           pairs.push({ player: player, team1: teams[i], team2: teams[j], zorluk: 3, ipucu: 'Akýllý Ajan' });
        }
      }
      if(pairs.length === 0) return res.innerText = 'Eþleþme bulunamadý.';
      
      fetch('/api/admin/common-players', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-token': window.getAdminToken() },
        body: JSON.stringify({ pairs })
      }).then(r => r.json()).then(d => {
        if(d.success) res.innerText = pairs.length + ' eþleþme Ortak FC listesine eklendi!';
        else res.innerText = 'Hata: ' + d.error;
      }).catch(e => res.innerText = 'Baðlantý hatasý: ' + e.message);
  };
"""

final_code = base_code + agent_code + "\n})();\n"

with open('admin/public/static-app.js', 'w', encoding='utf-8') as f:
    f.write(final_code)
print("Fixed static-app.js")
