// ============================================================
// test-api.js — Backend modüllerinin doğru yüklendiğini ve
// temel mantığın (dönüşüm fonksiyonları, cache, route'lar)
// çalıştığını RAPIDAPI_KEY olmadan da doğrular.
// Gerçek API çağrıları yalnızca anahtar tanımlıysa denenir.
// ============================================================

require('dotenv').config();

const assert = require('assert');
const ApiFootball = require('./api-football');
const SquadCache = require('./squad-cache');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (e) {
    console.log(`  ✗ ${name}: ${e.message}`);
    failed++;
  }
}

async function testAsync(name, fn) {
  try {
    await fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (e) {
    console.log(`  ✗ ${name}: ${e.message}`);
    failed++;
  }
}

async function main() {
  console.log('\n[TEST] Dönüşüm fonksiyonları');
  test('translatePosition: Attacker -> Forvet', () => {
    assert.strictEqual(ApiFootball.translatePosition('Attacker'), 'Forvet');
  });
  test('translatePosition: bilinmeyen değer aynen döner', () => {
    assert.strictEqual(ApiFootball.translatePosition('Unknown'), 'Unknown');
  });
  test('powerFromRating: 8.5 rating -> güç hesaplanır', () => {
    const g = ApiFootball.powerFromRating('8.5');
    assert.ok(g >= 50 && g <= 99, `beklenen 50-99 arası, gelen: ${g}`);
  });
  test('powerFromRating: geçersiz değer varsayılana düşer', () => {
    assert.strictEqual(ApiFootball.powerFromRating(undefined), 75);
  });
  test('difficultyFromGuc: 92 -> zorluk 1', () => {
    assert.strictEqual(ApiFootball.difficultyFromGuc(92), 1);
  });
  test('difficultyFromGuc: 85 -> zorluk 2', () => {
    assert.strictEqual(ApiFootball.difficultyFromGuc(85), 2);
  });
  test('difficultyFromGuc: 70 -> zorluk 3', () => {
    assert.strictEqual(ApiFootball.difficultyFromGuc(70), 3);
  });
  test('getTeamApiId: "gs" -> 645', () => {
    assert.strictEqual(ApiFootball.getTeamApiId('gs'), 645);
  });
  test('getTeamApiId: sayısal id doğrudan döner', () => {
    assert.strictEqual(ApiFootball.getTeamApiId('645'), 645);
  });
  test('getTeamApiId: bilinmeyen -> null', () => {
    assert.strictEqual(ApiFootball.getTeamApiId('bilinmeyen-takim'), null);
  });
  test('currentSeason: bir sayı döner', () => {
    assert.ok(typeof ApiFootball.currentSeason() === 'number');
  });

  console.log('\n[TEST] Önbellek (SquadCache)');
  test('set/get: değer geri okunur', () => {
    SquadCache.set('test:key', { a: 1 }, 5000);
    const v = SquadCache.get('test:key');
    assert.deepStrictEqual(v, { a: 1 });
  });
  test('get: olmayan anahtar null döner', () => {
    assert.strictEqual(SquadCache.get('test:olmayan-anahtar-xyz'), null);
  });
  test('süresi dolan kayıt null döner', () => {
    SquadCache.set('test:expiring', { b: 2 }, -1); // hemen dolar
    assert.strictEqual(SquadCache.get('test:expiring'), null);
  });
  test('stats() beklenen alanları içerir', () => {
    const s = SquadCache.stats();
    assert.ok('total' in s && 'active' in s && 'expired' in s);
  });
  SquadCache.clearAll();

  if (process.env.RAPIDAPI_KEY) {
    console.log('\n[TEST] Gerçek API çağrıları (RAPIDAPI_KEY tanımlı)');
    await testAsync('getSquad("gs") kadro döner', async () => {
      const squad = await ApiFootball.getSquad('gs', { force: true });
      assert.ok(squad.team && squad.players.length > 0);
    });
  } else {
    console.log('\n[TEST] RAPIDAPI_KEY tanımlı değil — gerçek API çağrıları atlandı.');
    console.log('       (Bu normaldir; anahtar eklemeden de sunucu ve mantık test edilebilir.)');
  }

  console.log(`\n[TEST] Sonuç: ${passed} başarılı, ${failed} başarısız.\n`);
  process.exit(failed > 0 ? 1 : 0);
}

main();
