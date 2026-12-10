// Used on deploy: writes dist/config.js with the values from SUPABASE_URL and
// SUPABASE_KEY if they are set. The rest (name, language, fill-in buttons)
// comes from public/config.js.
//
// Usage: node scripts/write-config.mjs dist/config.js
import { writeFileSync } from 'node:fs';
import { getSettings } from './read-config.mjs';

const out = process.argv[2];
if (!out) {
  console.error('Give an output file, for example dist/config.js');
  process.exit(1);
}

const cfg = getSettings();
const text = `// Generated on deploy from public/config.js and the repo variables.\nwindow.LINKSWITCHER = ${JSON.stringify(cfg, null, 2)};\n`;
writeFileSync(out, text);
console.log(cfg.supabaseUrl ? `config.js written for ${cfg.supabaseUrl}` : 'config.js written without Supabase (not set up yet)');
