// Real HA lifecycle on a disposable Docker container, with synthetic devices only.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
const root = process.cwd();
const scratch = resolve(root, '.ha-smoke');
if (!existsSync(resolve(root, 'custom_components/hearth_dashboard/manifest.json'))) throw new Error('Run from the public repository root');
if (existsSync(scratch)) throw new Error('Remove the previous .ha-smoke test directory before running');
const name = `hearth-smoke-${process.pid}`;
const docker = (...args) => execFileSync('docker', args, { stdio: 'inherit' });
const api = step => execFileSync(process.execPath, ['scripts/ha-smoke-api.mjs', step], { stdio: 'inherit', timeout: 600000, env: { ...process.env, HA_TEST_URL: 'http://127.0.0.1:18123' } });
mkdirSync(resolve(scratch, 'config/custom_components'), { recursive: true });
cpSync('scripts/ha-smoke-configuration.yaml', resolve(scratch, 'config/configuration.yaml'));
cpSync('custom_components/hearth_dashboard', resolve(scratch, 'config/custom_components/hearth_dashboard'), { recursive: true });
try {
  docker('run', '-d', '--name', name, '-p', '127.0.0.1:18123:8123', '-v', `${scratch}/config:/config`, '-e', 'TZ=Etc/UTC', 'ghcr.io/home-assistant/home-assistant:2026.11.3');
  for (const step of ['wait', 'onboard', 'wait', 'house', 'add', 'check', 'options', 'remove', 'gone']) api(step);
  docker('exec', name, 'python3', '-c', 'import shutil; shutil.rmtree("/config/custom_components/hearth_dashboard")');
  docker('restart', name);
  api('wait');
  api('stopped');
  console.log('Clean HA installation, options and removal passed.');
} catch (e) {
  try { docker('logs', '--tail', '60', name); } catch {}
  throw e;
} finally {
  try {
    if (process.getuid) docker('run', '--rm', '-v', `${scratch}/config:/config`, '--entrypoint', 'chown', 'ghcr.io/home-assistant/home-assistant:2026.11.3', '-R', `${process.getuid()}:${process.getgid()}`, '/config');
    docker('rm', '-f', name);
  } finally {
    if (scratch !== resolve(root, '.ha-smoke')) throw new Error('Unsafe test directory');
    rmSync(scratch, { recursive: true, force: true });
  }
}
