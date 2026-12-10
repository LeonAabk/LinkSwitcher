import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface Preset {
  label: string;
  url: string;
}

export interface Config {
  supabaseUrl: string;
  supabaseKey: string;
  name: string;
  presets: Preset[];
}

declare global {
  interface Window {
    LINKSWITCHER?: Partial<Config>;
  }
}

// Innstillingene kommer fra public/config.js, som lastes før appen.
export function readConfig(): Config {
  const raw = window.LINKSWITCHER || {};
  return {
    supabaseUrl: String(raw.supabaseUrl || '').trim().replace(/\/+$/, ''),
    supabaseKey: String(raw.supabaseKey || '').trim(),
    name: String(raw.name || 'LinkSwitcher'),
    presets: Array.isArray(raw.presets) ? raw.presets.filter((p) => p && p.label && p.url) : [],
  };
}

export const config = readConfig();
export const isConfigured = Boolean(config.supabaseUrl && config.supabaseKey);

export const supabase: SupabaseClient | null = isConfigured
  ? createClient(config.supabaseUrl, config.supabaseKey)
  : null;
