// Tests the redirect in public/r.html with fake network answers.
// Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../public/r.html', import.meta.url), 'utf8');
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');

const DB = 'https://test-project.supabase.co';
const BACKUP = [{ id: 'menu', target_url: 'https://backup.example/menu' }];
const CFG = { supabaseUrl: DB, supabaseKey: 'public-test-key' };

const json = (body, status = 200) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });
const hang = () => new Promise(() => {});

// Runs r.html with the given ?id and a fake fetch. Returns where the user was sent and which calls were made.
async function run(id, { db, reserve = () => json(BACKUP), rpc, cfg = CFG }) {
  const calls = [];
  const els = {};
  const el = (name) => (els[name] ||= { style: {}, textContent: '', href: '' });
  let target = null;
  const fetch = (url, opts = {}) => {
    calls.push(url);
    if (url.startsWith(DB + '/rest/v1/links')) return db(url, opts);
    if (url.startsWith(DB + '/rest/v1/rpc/count_click')) return (rpc || (() => json(null)))(url, opts);
    if (url === 'links.json') return reserve();
    return json({}, 404);
  };
  const ctx = {
    window: { LINKSWITCHER: cfg, location: { search: '?id=' + encodeURIComponent(id), hash: '', replace: (u) => { target = u; } } },
    document: { documentElement: {}, getElementById: el, addEventListener: () => {} },
    fetch, URLSearchParams, AbortController, setTimeout, clearTimeout, Promise, JSON, Object, Array, String, Error, encodeURIComponent,
  };
  vm.createContext(ctx);
  vm.runInContext(script, ctx);
  await vm.runInContext('run()', ctx);
  return { target, calls, error: els.error?.style.display === 'block', errorTitle: els['error-title']?.textContent, loaderText: els['loader-text']?.textContent, lang: ctx.document.documentElement.lang };
}

test('database answers: uses it and counts the click', async () => {
  const r = await run('Menu', { db: () => json([{ id: 'menu', target_url: 'https://db.example/menu' }]) });
  assert.equal(r.target, 'https://db.example/menu');
  assert.ok(r.calls.some((u) => u.includes('count_click')));
  assert.ok(r.calls.some((u) => u.endsWith('id=eq.menu')), 'the ID should be lowercased');
});

test('database down (500): uses the backup without counting', async () => {
  const r = await run('menu', { db: () => json({}, 500) });
  assert.equal(r.target, 'https://backup.example/menu');
  assert.ok(!r.calls.some((u) => u.includes('count_click')));
});

test('network error: uses the backup', async () => {
  const r = await run('menu', { db: () => Promise.reject(new TypeError('Failed to fetch')) });
  assert.equal(r.target, 'https://backup.example/menu');
});

test('database hangs: uses the backup after the time limit', async () => {
  const start = Date.now();
  const r = await run('menu', { db: hang });
  assert.equal(r.target, 'https://backup.example/menu');
  assert.ok(Date.now() - start < 2500);
});

test('link missing from the database: the backup saves it', async () => {
  const r = await run('menu', { db: () => json([]) });
  assert.equal(r.target, 'https://backup.example/menu');
});

test('link unknown in both places: shows an error', async () => {
  const r = await run('does-not-exist', { db: () => json([]) });
  assert.equal(r.target, null);
  assert.ok(r.error);
  assert.equal(r.errorTitle, 'This link is not in use');
});

test('a hanging click count delays by 800 ms at most', async () => {
  const start = Date.now();
  const r = await run('menu', { db: () => json([{ id: 'menu', target_url: 'https://db.example/menu' }]), rpc: hang });
  assert.equal(r.target, 'https://db.example/menu');
  assert.ok(Date.now() - start < 1500);
});

test('an address without https:// gets it added', async () => {
  const r = await run('menu', { db: () => json([{ id: 'menu', target_url: 'example.com/menu' }]) });
  assert.equal(r.target, 'https://example.com/menu');
});

test('not set up: explains what is missing', async () => {
  const r = await run('menu', { db: hang, reserve: () => json({}, 404), cfg: {} });
  assert.equal(r.target, null);
  assert.equal(r.errorTitle, 'Not set up yet');
});

test('not set up, but a backup exists: still works', async () => {
  const r = await run('menu', { db: hang, cfg: {} });
  assert.equal(r.target, 'https://backup.example/menu');
});

test('a missing ID gives its own error message', async () => {
  const r = await run('', { db: () => json([]) });
  assert.equal(r.errorTitle, 'The link has no ID');
});

test("language: 'no' shows Norwegian text", async () => {
  const r = await run('does-not-exist', { db: () => json([]), cfg: { ...CFG, language: 'no' } });
  assert.equal(r.lang, 'no');
  assert.equal(r.loaderText, 'Sender deg videre …');
  assert.equal(r.errorTitle, 'Denne lenken er ikke i bruk');
});

test('an unknown language falls back to English', async () => {
  const r = await run('does-not-exist', { db: () => json([]), cfg: { ...CFG, language: 'xx' } });
  assert.equal(r.lang, 'en');
  assert.equal(r.errorTitle, 'This link is not in use');
});

test('r.html loads no external scripts', () => {
  const srcs = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(srcs, ['config.js']);
});
