// ============================================================
// team-sync.js — API-Football'dan takım kadrolarını çekip
// backend/out/players.json dosyasına ve js/players.js sonuna
// window.API_PLAYERS bloğu olarak yazar.
//
// Kullanım:
//   node team-sync.js gs fb bjk
//   node team-sync.js --enrich gs fb
//   node team-sync.js --out out/players-2025.json
// ============================================================

require('dotenv').config();

const fs = require('fs');
const path = require('path');
const ApiFootball = require('./api-football');

async function main() {
  const args = process.argv.slice(2);
  const enrich = args.includes('--enrich');

  let outPath = path.join(__dirname, 'out', 'players.json');
  const outIdx = args.indexOf('--out');
  if (outIdx !== -1 && args[outIdx + 1]) {
    outPath = path.join(__dirname, args[outIdx + 1]);
  }

  const teamKeys = args.filter((a) => !a.startsWith('--') && a !== args[outIdx + 1]);

  if (teamKeys.length === 0) {
    console.log('Kullanım: node team-sync.js <takım1> <takım2> ... [--enrich] [--out dosya.json]');
    console.log('Örnek:    node team-sync.js gs fb bjk');
    process.exit(1);
  }

  console.log(`[SYNC] ${teamKeys.length} takım işlenecek. Zengin mod: ${enrich}`);

  const allPlayers = [];
  const summary = [];

  for (const key of teamKeys) {
    try {
      console.log(`[SYNC] ${key} çekiliyor...`);
      const squad = await ApiFootball.getSquad(key, { enrich });
      allPlayers.push(...squad.players);
      summary.push(`${squad.team.name}: ${squad.players.length} oyuncu`);
      console.log(`[SYNC] ✓ ${squad.team.name}: ${squad.players.length} oyuncu`);
    } catch (e) {
      console.warn(`[SYNC] ✗ ${key} başarısız: ${e.message}`);
    }
    // İstek limitini korumak için bekleme
    await new Promise((r) => setTimeout(r, 350));
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(allPlayers, null, 2), 'utf-8');
  console.log(`\n[SYNC] Ham veri yazıldı: ${outPath}`);

  // js/players.js sonuna window.API_PLAYERS bloğu ekle
  const playersJsPath = path.join(__dirname, '..', 'js', 'players.js');
  if (fs.existsSync(playersJsPath)) {
    const backupPath = path.join(__dirname, '..', 'js', 'players-backup.js');
    fs.copyFileSync(playersJsPath, backupPath);
    console.log(`[SYNC] Yedek alındı: ${backupPath}`);

    let content = fs.readFileSync(playersJsPath, 'utf-8');
    // Önceki API_PLAYERS bloğunu temizle (varsa)
    content = content.replace(/\n?\/\/ === API_PLAYERS[\s\S]*?\/\/ === API_PLAYERS_END ===\n?/g, '');

    const block = `\n// === API_PLAYERS (team-sync.js tarafından otomatik oluşturuldu) ===\nwindow.API_PLAYERS = ${JSON.stringify(allPlayers, null, 2)};\n// === API_PLAYERS_END ===\n`;

    fs.writeFileSync(playersJsPath, content + block, 'utf-8');
    console.log(`[SYNC] ${playersJsPath} güncellendi (window.API_PLAYERS eklendi).`);
  } else {
    console.warn(`[SYNC] js/players.js bulunamadı, sadece JSON çıktısı yazıldı.`);
  }

  console.log('\n[SYNC] Özet:');
  summary.forEach((s) => console.log(`  - ${s}`));
  console.log(`\n[SYNC] Toplam ${allPlayers.length} oyuncu işlendi.`);
}

main().catch((e) => {
  console.error('[SYNC] Beklenmeyen hata:', e);
  process.exit(1);
});
