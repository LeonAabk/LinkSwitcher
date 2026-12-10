// Henter alle lenker fra Supabase og skriver dem som reservekopi (links.json).
// r.html bruker filen når Supabase er nede eller tregt.
//
// Bruk: node scripts/eksporter-lenker.mjs <utfil>
// Feiler (kode 1) uten å skrive noe hvis Supabase ikke gir et gyldig svar.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { hentInnstillinger } from './les-config.mjs';

// Gjør om rader fra Supabase til reservekopi-format. Kaster feil hvis dataene ser feil ut.
export function byggReservekopi(rows, { tillatTom = false } = {}) {
  if (!Array.isArray(rows)) throw new Error('Svaret fra Supabase er ikke en liste.');
  const lenker = rows
    .filter((r) => r && typeof r.id === 'string' && r.id.trim() && typeof r.target_url === 'string' && r.target_url.trim())
    .map((r) => ({ id: r.id.trim().toLowerCase(), target_url: r.target_url.trim() }))
    .sort((a, b) => a.id.localeCompare(b.id));
  if (lenker.length === 0 && !tillatTom) throw new Error('Supabase ga ingen lenker.');
  return lenker;
}

export async function hentLenker({ supabaseUrl, supabaseKey }) {
  if (!supabaseUrl || !supabaseKey) throw new Error('Mangler Supabase-adresse eller nøkkel (config.js eller SUPABASE_URL/SUPABASE_KEY).');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/links?select=id,target_url&order=id`, {
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` },
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`Supabase svarte ${res.status}: ${(await res.text()).slice(0, 200)}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const ut = process.argv[2];
  if (!ut) throw new Error('Oppgi utfil, for eksempel dist/links.json');
  const lenker = byggReservekopi(await hentLenker(hentInnstillinger()), { tillatTom: true });
  await writeFile(ut, JSON.stringify(lenker, null, 2) + '\n');
  console.log(`Reservekopi skrevet: ${lenker.length} lenker → ${ut}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((err) => {
    console.error('Klarte ikke lage reservekopi:', err.message);
    process.exit(1);
  });
}
