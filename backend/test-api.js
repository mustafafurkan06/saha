// Deterministic, offline tests for API-Football adapter and SquadCache.
require('dotenv').config();

const assert = require('assert');
// Prevent accidental external API requests during the test suite.
delete process.env.API_FOOTBALL_KEY;
delete process.env.RAPIDAPI_KEY;
const ApiFootball = require('./api-football');
const SquadCache = require('./squad-cache');

let passed = 0;
let failed = 0;

async function test(name, fn) {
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
  console.log('\n[TEST] API-Football istemcisi (ağ çağrısı olmadan)');
  await test('API anahtarı yoksa açıklayıcı NO_API_KEY hatası verir', async () => {
    await assert.rejects(ApiFootball.request('/teams'), (e) => e.code === 'NO_API_KEY');
  });

  await test('API-Football anahtarını yalnızca resmi x-apisports-key başlığında yollar', async () => {
    const path = require('path');
    const { spawnSync } = require('child_process');
    const probe = `
      const Module = require('module');
      const originalLoad = Module._load;
      Module._load = function(request, parent, isMain) {
        if (request === 'node-fetch') return async function(url, options) {
          if (url !== 'https://v3.football.api-sports.io/teams') throw new Error('Yanlış API adresi');
          if (Object.keys(options.headers).join(',') !== 'x-apisports-key') throw new Error('API key dışında header gönderildi');
          if (options.headers['x-apisports-key'] !== 'offline-test-key') throw new Error('API key header hatalı');
          return { ok: true, json: async () => ({ response: [] }) };
        };
        return originalLoad.call(this, request, parent, isMain);
      };
      require('./api-football').request('/teams').catch(error => { console.error(error); process.exitCode = 1; });
    `;
    const child = spawnSync(process.execPath, ['-e', probe], {
      cwd: __dirname,
      encoding: 'utf8',
      env: { ...process.env, API_FOOTBALL_KEY: 'offline-test-key', RAPIDAPI_KEY: '' }
    });
    assert.strictEqual(child.status, 0, child.stderr || 'API isteği doğrulanamadı');
  });

  const originalRequest = ApiFootball.request;
  try {
    const requested = [];
    ApiFootball.request = async (endpoint) => {
      requested.push(endpoint);
      if (endpoint.startsWith('/players?')) {
        return { paging: { total: 1 }, response: [{ player: { id: 77, nationality: 'Turkey' } }] };
      }
      if (endpoint === '/players/squads?team=645') {
        return { response: [{ team: { name: 'Galatasaray' }, players: [
          { id: 77, name: 'Test Oyuncu', age: 25, number: 10, position: 'Attacker' }
        ] }] };
      }
      if (endpoint.startsWith('/teams?search=')) {
        return { response: [{ team: { id: 999, name: 'Test FC', country: 'Test', logo: '' } }] };
      }
      throw new Error('Beklenmeyen uç: ' + endpoint);
    };

    await test('gs kısaltmasını 645 takım ID’sine çevirip kadroyu eşler', async () => {
      const result = await ApiFootball.getSquad('gs');
      assert.strictEqual(result.teamName, 'Galatasaray');
      assert.strictEqual(result.squad.length, 1);
      assert.strictEqual(result.squad[0].nationality, 'Türkiye');
      assert.ok(requested.includes('/players/squads?team=645'));
    });

    await test('searchOnly modunda arama sonuçlarını döndürür', async () => {
      const result = await ApiFootball.getSquad('Test FC', { searchOnly: true });
      assert.strictEqual(result.searchResults[0].name, 'Test FC');
      assert.ok(requested.includes('/teams?search=Test%20FC'));
    });
  } finally {
    ApiFootball.request = originalRequest;
  }

  console.log('\n[TEST] Önbellek (SquadCache)');
  await test('set/get: değer geri okunur', async () => {
    SquadCache.set('test:key', { a: 1 }, 5000);
    assert.deepStrictEqual(SquadCache.get('test:key'), { a: 1 });
  });
  await test('get: olmayan anahtar null döner', async () => {
    assert.strictEqual(SquadCache.get('test:olmayan-anahtar-xyz'), null);
  });
  await test('süresi dolan kayıt null döner', async () => {
    SquadCache.set('test:expiring', { b: 2 }, -1);
    assert.strictEqual(SquadCache.get('test:expiring'), null);
  });
  await test('stats() beklenen alanları içerir', async () => {
    const s = SquadCache.stats();
    assert.ok('total' in s && 'active' in s && 'expired' in s);
  });
  SquadCache.clearAll();

  console.log(`\n[TEST] Sonuç: ${passed} başarılı, ${failed} başarısız.\n`);
  process.exitCode = failed ? 1 : 0;
}

main().catch((err) => { console.error(err); process.exitCode = 1; });
