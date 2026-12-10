// Tester videresendingen i public/r.html med falske nettverkssvar.
// Kjør: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../public/r.html', import.meta.url), 'utf8');
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');

const DB = 'https://test-prosjekt.supabase.co';
const RESERVE = [{ id: 'meny', target_url: 'https://reserve.example/meny' }];
const CFG = { supabaseUrl: DB, supabaseKey: 'offentlig-testnokkel' };

const json = (body, status = 200) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });
const hang = () => new Promise(() => {});

// Kjører r.html med gitt ?id og falsk fetch. Gir hvor brukeren ble sendt og hvilke kall som ble gjort.
async function run(id, { db, reserve = () => json(RESERVE), rpc, cfg = CFG }) {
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
    document: { getElementById: el, addEventListener: () => {} },
    fetch, URLSearchParams, AbortController, setTimeout, clearTimeout, Promise, JSON, Object, Array, String, Error, encodeURIComponent,
  };
  vm.createContext(ctx);
  vm.runInContext(script, ctx);
  await vm.runInContext('run()', ctx);
  return { target, calls, error: els.error?.style.display === 'block', errorTitle: els['error-title']?.textContent };
}

test('databasen svarer: bruker den og teller trykket', async () => {
  const r = await run('Meny', { db: () => json([{ id: 'meny', target_url: 'https://db.example/meny' }]) });
  assert.equal(r.target, 'https://db.example/meny');
  assert.ok(r.calls.some((u) => u.includes('count_click')));
  assert.ok(r.calls.some((u) => u.endsWith('id=eq.meny')), 'ID skal gjøres om til små bokstaver');
});

test('databasen nede (500): bruker reservekopien uten å telle', async () => {
  const r = await run('meny', { db: () => json({}, 500) });
  assert.equal(r.target, 'https://reserve.example/meny');
  assert.ok(!r.calls.some((u) => u.includes('count_click')));
});

test('nettverksfeil: bruker reservekopien', async () => {
  const r = await run('meny', { db: () => Promise.reject(new TypeError('Failed to fetch')) });
  assert.equal(r.target, 'https://reserve.example/meny');
});

test('databasen henger: bruker reservekopien etter tidsgrensen', async () => {
  const start = Date.now();
  const r = await run('meny', { db: hang });
  assert.equal(r.target, 'https://reserve.example/meny');
  assert.ok(Date.now() - start < 2500);
});

test('databasen mangler lenken: reservekopien redder den', async () => {
  const r = await run('meny', { db: () => json([]) });
  assert.equal(r.target, 'https://reserve.example/meny');
});

test('ukjent lenke begge steder: viser feil', async () => {
  const r = await run('finnes-ikke', { db: () => json([]) });
  assert.equal(r.target, null);
  assert.ok(r.error);
  assert.equal(r.errorTitle, 'Denne lenken er ikke i bruk');
});

test('telling som henger forsinker maks 800 ms', async () => {
  const start = Date.now();
  const r = await run('meny', { db: () => json([{ id: 'meny', target_url: 'https://db.example/meny' }]), rpc: hang });
  assert.equal(r.target, 'https://db.example/meny');
  assert.ok(Date.now() - start < 1500);
});

test('adresse uten https:// får det lagt til', async () => {
  const r = await run('meny', { db: () => json([{ id: 'meny', target_url: 'eksempel.no/meny' }]) });
  assert.equal(r.target, 'https://eksempel.no/meny');
});

test('ikke satt opp: forklarer hva som mangler', async () => {
  const r = await run('meny', { db: hang, reserve: () => json({}, 404), cfg: {} });
  assert.equal(r.target, null);
  assert.equal(r.errorTitle, 'Ikke satt opp ennå');
});

test('ikke satt opp, men reservekopi finnes: virker likevel', async () => {
  const r = await run('meny', { db: hang, cfg: {} });
  assert.equal(r.target, 'https://reserve.example/meny');
});

test('manglende ID gir egen feilmelding', async () => {
  const r = await run('', { db: () => json([]) });
  assert.equal(r.errorTitle, 'Lenken mangler ID');
});

test('r.html laster ingen eksterne skript', () => {
  const srcs = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(srcs, ['config.js']);
});
