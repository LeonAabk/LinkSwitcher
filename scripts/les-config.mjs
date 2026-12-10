// Leser innstillingene. Miljøvariablene SUPABASE_URL og SUPABASE_KEY vinner
// over det som står i public/config.js.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

export function lesConfigFil(path) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(path, 'utf8'), ctx);
  return ctx.window.LINKSWITCHER || {};
}

export function hentInnstillinger(path = new URL('../public/config.js', import.meta.url)) {
  const fil = lesConfigFil(path);
  const url = (process.env.SUPABASE_URL || fil.supabaseUrl || '').trim().replace(/\/+$/, '');
  const key = (process.env.SUPABASE_KEY || fil.supabaseKey || '').trim();
  return { ...fil, supabaseUrl: url, supabaseKey: key };
}
