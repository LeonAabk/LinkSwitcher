// Brukes ved publisering: skriver dist/config.js med verdiene fra
// SUPABASE_URL og SUPABASE_KEY hvis de er satt. Resten (navn, fyll inn-knapper)
// hentes fra public/config.js.
//
// Bruk: node scripts/skriv-config.mjs dist/config.js
import { writeFileSync } from 'node:fs';
import { hentInnstillinger } from './les-config.mjs';

const ut = process.argv[2];
if (!ut) {
  console.error('Oppgi utfil, for eksempel dist/config.js');
  process.exit(1);
}

const cfg = hentInnstillinger();
const tekst = `// Laget automatisk ved publisering fra public/config.js og repo-variabler.\nwindow.LINKSWITCHER = ${JSON.stringify(cfg, null, 2)};\n`;
writeFileSync(ut, tekst);
console.log(cfg.supabaseUrl ? `config.js skrevet for ${cfg.supabaseUrl}` : 'config.js skrevet uten Supabase (ikke satt opp ennå)');
