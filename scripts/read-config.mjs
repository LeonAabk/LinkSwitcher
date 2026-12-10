// Reads the settings. The environment variables SUPABASE_URL and SUPABASE_KEY
// win over the values in public/config.js.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

export function readConfigFile(path) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(path, 'utf8'), ctx);
  return ctx.window.LINKSWITCHER || {};
}

export function getSettings(path = new URL('../public/config.js', import.meta.url)) {
  const file = readConfigFile(path);
  const url = (process.env.SUPABASE_URL || file.supabaseUrl || '').trim().replace(/\/+$/, '');
  const key = (process.env.SUPABASE_KEY || file.supabaseKey || '').trim();
  return { ...file, supabaseUrl: url, supabaseKey: key };
}
