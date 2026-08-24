const fs = require('fs');
let html = fs.readFileSync('admin/public/static.html', 'utf8');

const startIndex = html.indexOf('<div id="agent-tab-guncel" class="agent-tab-content card">');
const endIndex = html.indexOf('<!-- EFSANE KADRO SEKME -->');

if (startIndex > -1 && endIndex > -1) {
  const before = html.substring(0, startIndex);
  const after = html.substring(endIndex);
  
  const newTab = 
      <div id="agent-tab-guncel" class="agent-tab-content card">
        <h3 style="margin-top:0; color:var(--green);">Kadro Çekici (API ile Otomatik)</h3>
        <p class="text-muted" style="margin-bottom:15px; font-size:13px;">Herhangi bir takımı arayıp seçin. Sistem kadroyu dünyadan otomatik çeksin.</p>
        
        <!-- ARAMA KUTUSU -->
        <div style="display:flex; gap:10px; margin-bottom:15px; align-items:center;">
          <input type="text" id="agent-team-search" placeholder="Takım ara... (örn: Samsunspor, Barcelona, Eyüpspor)" class="form-control" style="flex:1;" onkeyup="if(event.key==='Enter') searchTeamApi()">
          <button class="btn btn-success" onclick="searchTeamApi()" style="white-space:nowrap;">Ara</button>
        </div>

        <!-- ARAMA SONUÇLARI -->
        <div id="agent-search-results" style="margin-bottom:15px;"></div>

        <!-- ÖNİZLEME (API'den çekilenler buraya gelir) -->
        <div id="agent-guncel-result" style="margin-top:15px; font-family:monospace; color:var(--pitch);"></div>

        <!-- EKLENEN OYUNCULAR TABLOSU -->
        <div style="margin-top:25px; border-top:1px solid rgba(255,255,255,0.1); padding-top:15px;">
          <h4 style="color:var(--amber); margin-bottom:10px;">Son Eklenen Oyuncular</h4>
          <div id="agent-added-log" style="max-height:300px; overflow-y:auto; font-size:13px; color:#ccc;">
            <em>Henüz oyuncu eklenmedi. Yukarıdaki arama ile başlayabilirsiniz.</em>
          </div>
        </div>
      </div>
      
      ;
      
  fs.writeFileSync('admin/public/static.html', before + newTab + after, 'utf8');
  console.log('static.html UTF-8 olarak guncellendi.');
} else {
  console.log('Isaretler bulunamadi!');
}
