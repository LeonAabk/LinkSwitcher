// Tests the scripts that create the backup copy and read the settings.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildBackup } from '../scripts/export-links.mjs';
import { getSettings, readConfigFile } from '../scripts/read-config.mjs';

test('backup: cleans up, lowercases IDs and sorts', () => {
  const links = buildBackup([
    { id: ' B ', target_url: 'https://b', clicks: 4 },
    { id: 'a', target_url: 'https://a' },
    { id: 'empty', target_url: '' },
    null,
  ]);
  assert.deepEqual(links, [{ id: 'a', target_url: 'https://a' }, { id: 'b', target_url: 'https://b' }]);
});

test('backup: a bad answer from Supabase throws', () => {
  assert.throws(() => buildBackup({ message: 'error' }));
  assert.throws(() => buildBackup([]));
  assert.deepEqual(buildBackup([], { allowEmpty: true }), []);
});

test('config.js in the repo is empty (no keys checked in)', () => {
  const cfg = readConfigFile(new URL('../public/config.js', import.meta.url));
  assert.equal(cfg.supabaseUrl, '');
  assert.equal(cfg.supabaseKey, '');
  assert.ok(Array.isArray(cfg.presets) && cfg.presets.length > 0);
});

test('environment variables win over config.js', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ls-'));
  const file = join(dir, 'config.js');
  writeFileSync(file, "window.LINKSWITCHER = { supabaseUrl: 'https://file.supabase.co/', supabaseKey: 'file', name: 'Test' };");
  process.env.SUPABASE_URL = 'https://env.supabase.co/';
  process.env.SUPABASE_KEY = 'env';
  try {
    const cfg = getSettings(file);
    assert.equal(cfg.supabaseUrl, 'https://env.supabase.co');
    assert.equal(cfg.supabaseKey, 'env');
    assert.equal(cfg.name, 'Test');
  } finally {
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_KEY;
  }
});
