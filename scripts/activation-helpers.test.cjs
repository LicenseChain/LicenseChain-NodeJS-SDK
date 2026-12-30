// Checks the activate/deactivate request bodies without network access.
const assert = require('assert');
const { LicenseService } = require('../dist/index.js');

const calls = [];
const service = new LicenseService({
  post: async (path, body) => {
    calls.push({ path, body });
    return { ok: true };
  },
});

(async () => {
  await service.activate('KEY-1', ' device-1 ', ' Laptop ');
  await service.activate('KEY-1');
  await service.deactivate('KEY-1', 'lca_token', 'device-1');
  await service.deactivate('KEY-1', 'lca_token');
  await assert.rejects(() => service.deactivate('KEY-1', ' '));

  assert.deepStrictEqual(calls[0], { path: '/licenses/activate', body: { key: 'KEY-1', hwuid: 'device-1', label: 'Laptop' } });
  assert.strictEqual(calls[1].path, '/licenses/activate');
  assert.match(calls[1].body.hwuid, /^[0-9a-f]{64}$/);
  assert.deepStrictEqual(calls[2], { path: '/licenses/deactivate', body: { key: 'KEY-1', activationToken: 'lca_token', hwuid: 'device-1' } });
  assert.deepStrictEqual(calls[3], { path: '/licenses/deactivate', body: { key: 'KEY-1', activationToken: 'lca_token' } });
  console.log('activation helpers ok');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
