import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface Preset {
  label: string;
  url: string;
}

export interface Config {
  supabaseUrl: string;
  supabaseKey: string;
  name: string;
  language: string;
  presets: Preset[];
}

declare global {
  interface Window {
    LINKSWITCHER?: Partial<Config>;
  }
}

// The settings come from public/config.js, which loads before the app.
export function readConfig(): Config {
  const raw = window.LINKSWITCHER || {};
  return {
    supabaseUrl: String(raw.supabaseUrl || '').trim().replace(/\/+$/, ''),
    supabaseKey: String(raw.supabaseKey || '').trim(),
    name: String(raw.name || 'LinkSwitcher'),
    language: String(raw.language || 'en'),
    presets: Array.isArray(raw.presets) ? raw.presets.filter((p) => p && p.label && p.url) : [],
  };
}

export const config = readConfig();
export const isConfigured = Boolean(config.supabaseUrl && config.supabaseKey);

export const supabase: SupabaseClient | null = isConfigured
  ? createClient(config.supabaseUrl, config.supabaseKey)
  : null;
