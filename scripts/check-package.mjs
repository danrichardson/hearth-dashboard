import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
const component = 'custom_components/hearth_dashboard';
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const manifest = JSON.parse(readFileSync(`${component}/manifest.json`, 'utf8'));
assert.equal(manifest.domain, 'hearth_dashboard');
assert.equal(manifest.version, pkg.version);
assert.deepEqual(readdirSync('custom_components'), ['hearth_dashboard']);
assert.ok(manifest.codeowners.length);
assert.ok(!JSON.stringify(manifest).includes('@REPO@'));
assert.ok(!JSON.stringify(manifest).includes('OWNER/'));
assert.ok(readFileSync(`${component}/www/hearth.js`).length > 10000);
if (process.env.GITHUB_REF_TYPE === 'tag') assert.equal(process.env.GITHUB_REF_NAME, `v${pkg.version}`);
const visit = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (['.git', 'node_modules', 'dist'].includes(e.name)) continue;
    const p = `${dir}/${e.name}`;
    assert.ok(!['private', 'secrets', '.hatest'].includes(e.name), `Private directory: ${p}`);
    if (e.isDirectory()) visit(p);
    else if (/\.(ts|js|mjs|json|ya?ml|py|md)$/.test(p)) {
      const s = readFileSync(p, 'utf8');
      assert.ok(!/\b(?:192\.168|10\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b/.test(s), `Private network address: ${p}`);
      assert.ok(!/-----BEGIN (?:OPENSSH |RSA |EC )?PRIVATE KEY-----/.test(s), `Private key: ${p}`);
      assert.ok(!/\bgh[pousr]_[A-Za-z0-9]{20,}\b/.test(s), `GitHub credential: ${p}`);
    }
  }
};
visit('.');
console.log(`Package ${pkg.version}: valid, no private files or credentials detected.`);
