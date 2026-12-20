// Güvenli PIN hash'i ve eski SHA-256 kayıtlarının geçişini yalıtılmış bellekte test eder.
const assert = require('assert');
const crypto = require('crypto');
const Persist = require('./persist');

let disk = { nextId: 1, users: {}, scores: [] };
Persist.load = async () => JSON.parse(JSON.stringify(disk));
Persist.save = (_key, _filename, value) => { disk = JSON.parse(JSON.stringify(value)); };

const UsersStore = require('./users-store');

async function resetStore(seed) {
  disk = JSON.parse(JSON.stringify(seed || { nextId: 1, users: {}, scores: [] }));
  await UsersStore.init();
}

async function main() {
  await resetStore();
  const first = UsersStore.loginUser('HashTestA', '4821');
  assert.ok(first.user, 'yeni PIN ile hesap oluşturulmalı');
  const firstHash = disk.users[first.user.id].pinHash;
  assert.match(firstHash, /^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/i, 'yeni hash scrypt biçiminde olmalı');
  assert.ok(UsersStore.loginUser('HashTestA', '4821').user, 'doğru PIN giriş yapmalı');
  assert.ok(UsersStore.loginUser('HashTestA', '4822').error, 'yanlış PIN reddedilmeli');

  const second = UsersStore.loginUser('HashTestB', '4821');
  assert.ok(second.user, 'ikinci hesap oluşturulmalı');
  assert.notStrictEqual(disk.users[second.user.id].pinHash, firstHash, 'aynı PIN farklı salt ile farklı hash üretmeli');

  const legacyPin = '7314';
  const legacyHash = crypto.createHash('sha256').update(legacyPin).digest('hex');
  await resetStore({
    nextId: 2,
    users: { '1': { id: 1, username: 'LegacyUser', avatar: 'default', pinHash: legacyHash, isPremium: false } },
    scores: []
  });
  assert.ok(UsersStore.loginUser('LegacyUser', '0000').error, 'yanlış eski PIN reddedilmeli');
  assert.strictEqual(disk.users['1'].pinHash, legacyHash, 'yanlış PIN eski hash durumunu değiştirmemeli');
  assert.ok(UsersStore.loginUser('LegacyUser', legacyPin).user, 'doğru eski PIN giriş yapmalı');
  assert.match(disk.users['1'].pinHash, /^scrypt\$/i, 'başarılı giriş eski hash’i scrypt’e yükseltmeli');

  console.log('PIN security tests passed: salted scrypt, verification, failed login, legacy upgrade.');
}

main().catch((err) => { console.error(err); process.exitCode = 1; });
