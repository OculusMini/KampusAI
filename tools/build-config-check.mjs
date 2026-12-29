import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'kampusai-config-'));
const target = path.join(temporary, 'web');
const readConfig = file => {
  const ctx = vm.createContext({App:{}});
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx);
  return ctx.App.config;
};
const expected = 'https://ders-asistani.alperenayleon-67a.workers.dev';
assert.equal(readConfig(path.join(root, 'js/config.js')).serverUrl, expected);
const build = value => spawnSync(process.execPath, [path.join(root, 'tools/build-web.mjs'), target, '--version', '1.74.1'], {
  cwd: root, encoding: 'utf8', env: {...process.env, DA_SERVER_URL: value}
});
try {
  // Reproduce the local release: no configured environment variable must retain the server.
  for (const [value, wanted] of [['', expected], ['   ', expected], ['https://fixture.invalid/proxy', 'https://fixture.invalid/proxy']]) {
    const result = build(value);
    assert.equal(result.status, 0, result.stderr);
    const config = readConfig(path.join(target, 'js/config.js'));
    assert.equal(config.serverUrl, wanted);
    assert.deepEqual(Object.keys(config), ['serverUrl']);
    const precache = JSON.parse(fs.readFileSync(path.join(target, 'precache.json'), 'utf8'));
    assert.ok(precache.files.includes('js/config.js'));
    assert.ok(precache.version.startsWith('1.74.1-'));
  }
  // A bad override must stop before cleaning the destination.
  const sentinel = path.join(target, 'keep.txt');
  fs.writeFileSync(sentinel, 'keep');
  for (const value of ['invalid', 'http://fixture.invalid', 'https://fixture.invalid?key=fixture', 'https://user:password@fixture.invalid', 'https://fixture.invalid/#token']) {
    assert.notEqual(build(value).status, 0);
    assert.equal(fs.readFileSync(sentinel, 'utf8'), 'keep');
  }
  console.log('Build config: default server, blank environment, explicit override, precache, no embedded key, invalid URL rejection and output preservation passed.');
} finally {
  assert.ok(temporary.startsWith(path.join(os.tmpdir(), 'kampusai-config-')));
  fs.rmSync(temporary, { recursive: true, force: true });
}
