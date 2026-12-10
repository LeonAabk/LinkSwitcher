// Fetches all links from Supabase and writes them as a backup copy (links.json).
// r.html uses the file when Supabase is down or slow.
//
// Usage: node scripts/export-links.mjs <output file>
// Fails (exit code 1) without writing anything if Supabase gives no valid answer.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { getSettings } from './read-config.mjs';

// Turns rows from Supabase into the backup format. Throws if the data looks wrong.
export function buildBackup(rows, { allowEmpty = false } = {}) {
  if (!Array.isArray(rows)) throw new Error('The answer from Supabase is not a list.');
  const links = rows
    .filter((r) => r && typeof r.id === 'string' && r.id.trim() && typeof r.target_url === 'string' && r.target_url.trim())
    .map((r) => ({ id: r.id.trim().toLowerCase(), target_url: r.target_url.trim() }))
    .sort((a, b) => a.id.localeCompare(b.id));
  if (links.length === 0 && !allowEmpty) throw new Error('Supabase returned no links.');
  return links;
}

export async function fetchLinks({ supabaseUrl, supabaseKey }) {
  if (!supabaseUrl || !supabaseKey) throw new Error('Missing Supabase URL or key (config.js or SUPABASE_URL/SUPABASE_KEY).');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/links?select=id,target_url&order=id`, {
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` },
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`Supabase answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const out = process.argv[2];
  if (!out) throw new Error('Give an output file, for example dist/links.json');
  const links = buildBackup(await fetchLinks(getSettings()), { allowEmpty: true });
  await writeFile(out, JSON.stringify(links, null, 2) + '\n');
  console.log(`Backup written: ${links.length} links → ${out}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((err) => {
    console.error('Could not create the backup:', err.message);
    process.exit(1);
  });
}
