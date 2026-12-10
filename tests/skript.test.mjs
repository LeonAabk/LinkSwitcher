// Tester skriptene som lager reservekopien og leser innstillingene.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { byggReservekopi } from '../scripts/eksporter-lenker.mjs';
import { hentInnstillinger, lesConfigFil } from '../scripts/les-config.mjs';

test('reservekopi: rydder, gjør ID til små bokstaver og sorterer', () => {
  const lenker = byggReservekopi([
    { id: ' B ', target_url: 'https://b', clicks: 4 },
    { id: 'a', target_url: 'https://a' },
    { id: 'tom', target_url: '' },
    null,
  ]);
  assert.deepEqual(lenker, [{ id: 'a', target_url: 'https://a' }, { id: 'b', target_url: 'https://b' }]);
});

test('reservekopi: feil svar fra Supabase gir feil', () => {
  assert.throws(() => byggReservekopi({ message: 'error' }));
  assert.throws(() => byggReservekopi([]));
  assert.deepEqual(byggReservekopi([], { tillatTom: true }), []);
});

test('config.js i repoet er tom (ingen nøkler sjekket inn)', () => {
  const cfg = lesConfigFil(new URL('../public/config.js', import.meta.url));
  assert.equal(cfg.supabaseUrl, '');
  assert.equal(cfg.supabaseKey, '');
  assert.ok(Array.isArray(cfg.presets) && cfg.presets.length > 0);
});

test('miljøvariabler vinner over config.js', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ls-'));
  const fil = join(dir, 'config.js');
  writeFileSync(fil, "window.LINKSWITCHER = { supabaseUrl: 'https://fil.supabase.co/', supabaseKey: 'fil', name: 'Test' };");
  process.env.SUPABASE_URL = 'https://env.supabase.co/';
  process.env.SUPABASE_KEY = 'env';
  try {
    const cfg = hentInnstillinger(fil);
    assert.equal(cfg.supabaseUrl, 'https://env.supabase.co');
    assert.equal(cfg.supabaseKey, 'env');
    assert.equal(cfg.name, 'Test');
  } finally {
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_KEY;
  }
});
