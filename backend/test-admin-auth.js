// Admin authentication must fail closed without configuration and issue a
// short-lived in-memory token only for the configured password.
const assert = require('assert');
const { spawnSync } = require('child_process');
const path = require('path');

const child = spawnSync(process.execPath, ['-e', `
  const auth = require(${JSON.stringify(path.join(__dirname, 'admin-auth.js'))});
  if (auth.login('anything')) process.exit(1);
`], { encoding: 'utf8', env: { ...process.env, ADMIN_PASSWORD: '' } });
assert.strictEqual(child.status, 0, 'admin login must stay closed without ADMIN_PASSWORD');

process.env.ADMIN_PASSWORD = 'unit-test-only-strong-password';
const AdminAuth = require('./admin-auth');
assert.strictEqual(AdminAuth.login('wrong-password'), null);
const token = AdminAuth.login('unit-test-only-strong-password');
assert.ok(token, 'configured password should issue a token');
assert.ok(AdminAuth.isValid(token), 'issued token should be valid');
assert.strictEqual(AdminAuth.isValid('invalid-token'), false);

console.log('Admin auth tests passed: fail-closed default, password check, token validation.');
