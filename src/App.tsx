import React, { useCallback, useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import type { Session } from '@supabase/supabase-js';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  LogOut,
  Pencil,
  Plus,
  QrCode as QrIcon,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { config, isConfigured, supabase } from './lib/config';
import { displayName, publicUrl, shortUrl, toId, toUrl, type Link } from './lib/links';

// Logomerke: én inngang som kan sendes til to ulike steder.
function Mark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="4.5" cy="12" r="2" />
      <path d="M6.5 12h4c2 0 3-1 4-2.5L16 7.5" />
      <path d="M10.5 12c2 0 3 1 4 2.5l1.5 2" opacity="0.45" />
      <circle cx="18.5" cy="6" r="2" />
      <circle cx="18.5" cy="18" r="2" opacity="0.45" />
    </svg>
  );
}

const btn = 'inline-flex items-center justify-center gap-1.5 rounded-md text-sm font-medium transition-colors min-h-11 sm:min-h-9 px-3 cursor-pointer disabled:opacity-50 disabled:cursor-wait focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';
const btnPrimary = `${btn} bg-ink text-surface hover:bg-ink/85`;
const btnSecondary = `${btn} border border-line bg-surface text-ink hover:bg-hover`;
const btnGhost = `${btn} text-muted hover:text-ink hover:bg-hover`;
const btnDanger = `${btn} text-danger hover:bg-danger/10`;
const inputCls = 'w-full rounded-md border border-line bg-surface px-3 py-2 text-base sm:text-sm text-ink placeholder:text-subtle focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 min-h-11 sm:min-h-10';
const selectCls = 'rounded-md border border-line bg-surface px-3 py-2 text-base sm:text-sm text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 min-h-11 sm:min-h-10 cursor-pointer';
const labelCls = 'block text-sm font-medium text-ink mb-1.5';

function Presets({ onPick }: { onPick: (url: string) => void }) {
  if (config.presets.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <span className="text-subtle">Fyll inn:</span>
      {config.presets.map((p) => (
        <button key={p.label} type="button" onClick={() => onPick(p.url)} className="text-accent hover:underline cursor-pointer">
          {p.label}
        </button>
      ))}
    </div>
  );
}

// Vises når config.js ikke er fylt ut.
function SetupScreen() {
  return (
    <main className="min-h-screen bg-page text-ink flex items-center justify-center p-5">
      <div className="w-full max-w-lg">
        <p className="flex items-center gap-2 text-sm font-semibold"><Mark className="w-5 h-5 text-accent" />{config.name}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Ikke satt opp ennå</h1>
        <p className="mt-2 text-muted">LinkSwitcher trenger en Supabase-database. Det tar rundt fem minutter:</p>
        <ol className="mt-6 space-y-3 list-decimal pl-5 marker:text-subtle">
          <li>Lag et gratis prosjekt på supabase.com.</li>
          <li>Kjør <span className="font-mono text-sm">supabase/oppsett.sql</span> i SQL Editor.</li>
          <li>Opprett brukeren din under Authentication → Users, og gjør den til admin (steg 6 i SQL-filen).</li>
          <li>Lim inn prosjektadressen og den offentlige nøkkelen i <span className="font-mono text-sm">config.js</span>.</li>
        </ol>
        <p className="mt-6 text-sm text-subtle">Mer hjelp står i README-filen i prosjektet.</p>
      </div>
    </main>
  );
}

function LoginScreen({ onToast }: { onToast: (msg: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (err) {
      setError(true);
    } else {
      setPassword('');
      onToast('Logget inn');
    }
  };

  return (
    <main className="min-h-screen bg-page text-ink flex items-center justify-center p-5">
      <div className="w-full max-w-sm">
        <p className="flex items-center gap-2 text-sm font-semibold"><Mark className="w-5 h-5 text-accent" />{config.name}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Logg inn</h1>
        <p className="mt-2 text-muted">Bruk admin-kontoen din for å styre lenkene.</p>

        <form onSubmit={submit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="login-email" className={labelCls}>E-post</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(false); }}
              autoFocus
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="login-password" className={labelCls}>Passord</label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(false); }}
                autoComplete="current-password"
                required
                aria-invalid={error}
                className={`${inputCls} pr-12 ${error ? 'border-danger' : ''}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 top-0 h-full w-11 flex items-center justify-center text-subtle hover:text-ink cursor-pointer"
                aria-label={showPassword ? 'Skjul passord' : 'Vis passord'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {error && <p className="text-sm text-danger mt-2" role="alert">Feil e-post eller passord.</p>}
          </div>
          <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>
            {busy ? 'Logger inn …' : 'Logg inn'}
          </button>
        </form>

        <p className="mt-8 text-sm text-subtle">Lenkene og QR-kodene virker uten innlogging.</p>
      </div>
    </main>
  );
}

function Dialog({ title, onClose, children }: { title: React.ReactNode; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        onClick={(e) => e.stopPropagation()}
        className="bg-surface text-ink w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-xl sm:rounded-lg shadow-xl"
      >
        <div className="flex items-center justify-between px-5 sm:px-6 h-14 border-b border-line">
          <h2 id="dialog-title" className="font-semibold min-w-0 truncate">{title}</h2>
          <button onClick={onClose} className={`${btnGhost} w-11 sm:w-9 px-0`} aria-label="Lukk">
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [links, setLinks] = useState<Link[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [tab, setTab] = useState<'links' | 'qr'>('links');

  const [newId, setNewId] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'clicks' | 'name'>('recent');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [editing, setEditing] = useState<Link | null>(null);
  const [editId, setEditId] = useState('');
  const [editUrl, setEditUrl] = useState('');

  const [qrId, setQrId] = useState<string | null>(null);
  const [qrPng, setQrPng] = useState('');
  const [qrSvg, setQrSvg] = useState('');

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  }, []);

  // Innlogging
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const loadLinks = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('links').select('*').order('created_at', { ascending: false });
    if (error) {
      setLoadError(true);
      return;
    }
    setLoadError(false);
    setLinks(data as Link[]);
  }, []);

  useEffect(() => {
    if (!session) return;
    loadLinks();
    // Hent ferske trykktall når du kommer tilbake til fanen etter en test.
    const onFocus = () => loadLinks();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [session, loadLinks]);

  const qrLink = links.find((l) => l.id === qrId) || links[0] || null;

  // QR-kode i PNG (for skjerm) og SVG (for trykk)
  useEffect(() => {
    if (!qrLink) return;
    const url = publicUrl(qrLink.id);
    const opts = { margin: 4, color: { dark: '#000000', light: '#ffffff' } };
    QRCode.toDataURL(url, { ...opts, width: 1024 }).then(setQrPng).catch(() => setQrPng(''));
    QRCode.toString(url, { ...opts, type: 'svg' }).then(setQrSvg).catch(() => setQrSvg(''));
  }, [qrLink?.id]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = links.filter((l) => !q || l.id.includes(q) || l.target_url.toLowerCase().includes(q));
    if (sortBy === 'clicks') return [...list].sort((a, b) => b.clicks - a.clicks);
    if (sortBy === 'name') return [...list].sort((a, b) => a.id.localeCompare(b.id, 'nb'));
    return list;
  }, [links, search, sortBy]);

  const totalClicks = links.reduce((sum, l) => sum + (l.clicks || 0), 0);
  const mostUsed = links.reduce<Link | null>((best, l) => (!best || l.clicks > best.clicks ? l : best), null);
  const maxClicks = Math.max(1, ...links.map((l) => l.clicks || 0));
  const share = (c: number) => `${Math.max(2, Math.round(((c || 0) / maxClicks) * 100))}%`;
  const idExists = (id: string) => links.some((l) => l.id === id);

  const addLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    const id = toId(newId);
    const url = toUrl(newUrl);
    if (!id) return showToast('Skriv inn en ID med bokstaver eller tall.');
    if (idExists(id)) return showToast(`${id} finnes fra før. Bruk Endre for å bytte adresse.`);
    setSaving(true);
    const { error } = await supabase.from('links').insert({ id, target_url: url });
    setSaving(false);
    if (error) return showToast(`Fikk ikke lagret: ${error.message}`);
    setNewId('');
    setNewUrl('');
    showToast(`La til ${id}`);
    loadLinks();
  };

  const copyLink = async (id: string) => {
    try {
      await navigator.clipboard.writeText(publicUrl(id));
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showToast('Fikk ikke kopiert. Merk og kopier adressen selv.');
    }
  };

  const deleteLink = async (id: string) => {
    if (!supabase) return false;
    if (!confirm(`Slette ${id}? QR-koder og brikker med denne lenken slutter å virke.`)) return false;
    const { error } = await supabase.from('links').delete().eq('id', id);
    if (error) {
      showToast(`Fikk ikke slettet: ${error.message}`);
      return false;
    }
    showToast(`Slettet ${id}`);
    loadLinks();
    return true;
  };

  const openEdit = (link: Link) => {
    setEditing(link);
    setEditId(link.id);
    setEditUrl(link.target_url);
  };
  const closeEdit = useCallback(() => setEditing(null), []);

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !editing) return;
    const id = toId(editId);
    const url = toUrl(editUrl);
    if (!id) return showToast('Skriv inn en ID med bokstaver eller tall.');
    if (id !== editing.id && idExists(id)) return showToast(`${id} finnes fra før.`);
    setSaving(true);
    const { error } = await supabase.from('links').update({ id, target_url: url }).eq('id', editing.id);
    setSaving(false);
    if (error) return showToast(`Fikk ikke lagret: ${error.message}`);
    if (qrId === editing.id) setQrId(id);
    setEditing(null);
    showToast(`Lagret ${id}`);
    loadLinks();
  };

  const toastEl = toast && (
    <div role="status" className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-[60] sm:max-w-sm rounded-md bg-ink text-surface px-4 py-3 text-sm shadow-lg flex items-start gap-2">
      <Check className="w-4 h-4 mt-0.5 shrink-0" />
      <span className="break-words min-w-0">{toast}</span>
    </div>
  );

  if (!isConfigured) return <SetupScreen />;
  if (!authReady) return <div className="min-h-screen bg-page" />;
  if (!session) return <>{toastEl}<LoginScreen onToast={showToast} /></>;

  return (
    <div className="min-h-screen bg-page text-ink pb-16">
      {toastEl}

      <header className="bg-surface border-b border-line sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-6 min-w-0">
            <span className="flex items-center gap-2 font-semibold tracking-tight min-w-0">
              <Mark className="w-5 h-5 text-accent shrink-0" />
              <span className="truncate">{config.name}</span>
            </span>
            <nav className="flex items-center gap-1 h-14" aria-label="Hovedmeny">
              {([['links', 'Lenker'], ['qr', 'QR-koder']] as const).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  aria-current={tab === key ? 'page' : undefined}
                  className={`h-14 px-2 sm:px-3 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors cursor-pointer ${
                    tab === key ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {label}
                </button>
              ))}
            </nav>
          </div>
          <button onClick={() => supabase?.auth.signOut()} className={btnGhost} title="Logg ut">
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logg ut</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10">
        {loadError && (
          <p className="mb-8 text-sm border-l-2 border-danger pl-3" role="alert">
            Fikk ikke hentet lenkene. Sjekk at <span className="font-mono">supabase/oppsett.sql</span> er kjørt, og at brukeren din er admin.
          </p>
        )}

        {tab === 'links' && (
          <div className="space-y-10">
            <section>
              <h1 className="text-2xl font-semibold tracking-tight">Lenker</h1>
              <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-4">
                <div>
                  <dt className="text-sm text-muted">Lenker</dt>
                  <dd className="text-3xl font-semibold tabular-nums tracking-tight">{links.length}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted">Trykk totalt</dt>
                  <dd className="text-3xl font-semibold tabular-nums tracking-tight">{totalClicks}</dd>
                </div>
                {mostUsed && mostUsed.clicks > 0 && (
                  <div className="min-w-0">
                    <dt className="text-sm text-muted">Mest brukt</dt>
                    <dd className="text-3xl font-semibold tracking-tight truncate">
                      {displayName(mostUsed.id)} <span className="text-muted font-normal tabular-nums">{mostUsed.clicks}</span>
                    </dd>
                  </div>
                )}
              </dl>
            </section>

            <section aria-labelledby="new-heading" className="border-t border-line pt-8">
              <h2 id="new-heading" className="text-lg font-semibold">Ny lenke</h2>
              <p className="mt-1 text-muted max-w-2xl">
                ID-en blir en del av den faste adressen, for eksempel <span className="font-mono text-ink">r.html?id=meny</span>. Adressen den sender til kan du bytte når som helst.
              </p>
              <form onSubmit={addLink} className="mt-5 grid grid-cols-1 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_auto] gap-4 items-end">
                <div>
                  <label htmlFor="new-id" className={labelCls}>ID</label>
                  <input id="new-id" type="text" value={newId} onChange={(e) => setNewId(e.target.value)} autoCapitalize="none" autoCorrect="off" spellCheck={false} required className={`${inputCls} font-mono`} />
                </div>
                <div>
                  <label htmlFor="new-url" className={labelCls}>Sender til</label>
                  <input id="new-url" type="text" inputMode="url" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="https://" autoCapitalize="none" spellCheck={false} required className={inputCls} />
                </div>
                <button type="submit" disabled={saving} className={btnPrimary}>
                  <Plus className="w-4 h-4" /> Legg til
                </button>
                <div className="md:col-span-3"><Presets onPick={setNewUrl} /></div>
                {newId && toId(newId) !== newId.trim() && (
                  <p className="md:col-span-3 text-sm text-muted">Lagres som <span className="font-mono text-ink">{toId(newId) || '…'}</span></p>
                )}
              </form>
            </section>

            <section aria-labelledby="list-heading" className="border-t border-line pt-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <h2 id="list-heading" className="text-lg font-semibold">
                  Alle lenker <span className="text-muted font-normal tabular-nums">{shown.length}</span>
                </h2>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-4 h-4 text-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Søk" aria-label="Søk i lenker" className={`${inputCls} pl-9`} />
                  </div>
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} aria-label="Sorter" className={`${selectCls} shrink-0`}>
                    <option value="recent">Nyeste</option>
                    <option value="clicks">Flest trykk</option>
                    <option value="name">A–Å</option>
                  </select>
                </div>
              </div>

              {shown.length === 0 ? (
                <p className="mt-6 py-10 text-center text-muted border border-dashed border-line rounded-lg">
                  {search ? `Ingen lenker passer «${search}».` : 'Ingen lenker ennå. Legg til den første over.'}
                </p>
              ) : (
                <>
                  <ul className="mt-5 md:hidden divide-y divide-line border-y border-line">
                    {shown.map((l) => (
                      <li key={l.id} className="py-4">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="min-w-0">
                            <span className="block font-medium truncate">{displayName(l.id)}</span>
                            <span className="block font-mono text-xs text-subtle truncate">{l.id}</span>
                          </span>
                          <span className="text-sm text-muted tabular-nums shrink-0">{l.clicks} trykk</span>
                        </div>
                        <div className="mt-2 h-1 rounded-full bg-line overflow-hidden" aria-hidden="true">
                          <div className="h-full rounded-full bg-accent" style={{ width: share(l.clicks) }} />
                        </div>
                        <a href={l.target_url} target="_blank" rel="noreferrer" className="mt-2 block text-sm text-muted truncate hover:text-ink hover:underline">
                          {shortUrl(l.target_url)}
                        </a>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button onClick={() => openEdit(l)} className={btnSecondary}><Pencil className="w-4 h-4" /> Endre</button>
                          <button onClick={() => copyLink(l.id)} className={btnSecondary}>
                            {copiedId === l.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                            {copiedId === l.id ? 'Kopiert' : 'Kopier lenke'}
                          </button>
                          <button onClick={() => { setQrId(l.id); setTab('qr'); }} className={btnSecondary}><QrIcon className="w-4 h-4" /> QR</button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 hidden md:block bg-surface border border-line rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-line text-left text-muted">
                          <th scope="col" className="py-2.5 px-4 font-medium">Lenke</th>
                          <th scope="col" className="py-2.5 px-4 font-medium">Sender til</th>
                          <th scope="col" className="py-2.5 px-4 font-medium text-right">Trykk</th>
                          <th scope="col" className="py-2.5 px-4"><span className="sr-only">Handlinger</span></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {shown.map((l) => (
                          <tr key={l.id} className="hover:bg-hover/60">
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span className="block font-medium">{displayName(l.id)}</span>
                              <span className="block font-mono text-xs text-subtle">{l.id}</span>
                            </td>
                            <td className="py-3 px-4 max-w-0 w-full">
                              <a href={l.target_url} target="_blank" rel="noreferrer" className="block truncate text-muted hover:text-ink hover:underline" title={l.target_url}>
                                {shortUrl(l.target_url)}
                              </a>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center justify-end gap-3">
                                <div className="w-20 h-1 rounded-full bg-line overflow-hidden" aria-hidden="true">
                                  <div className="h-full rounded-full bg-accent" style={{ width: share(l.clicks) }} />
                                </div>
                                <span className="w-8 text-right tabular-nums">{l.clicks}</span>
                              </div>
                            </td>
                            <td className="py-2 px-3 whitespace-nowrap text-right">
                              <button onClick={() => openEdit(l)} className={btnGhost}>Endre</button>
                              <button onClick={() => copyLink(l.id)} className={btnGhost}>{copiedId === l.id ? 'Kopiert' : 'Kopier lenke'}</button>
                              <button onClick={() => { setQrId(l.id); setTab('qr'); }} className={btnGhost}>QR</button>
                              <a href={publicUrl(l.id)} target="_blank" rel="noreferrer" className={btnGhost}>Test</a>
                              <button onClick={() => deleteLink(l.id)} className={`${btnDanger} w-9 px-0`} aria-label={`Slett ${l.id}`} title="Slett">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </section>
          </div>
        )}

        {tab === 'qr' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">QR-koder</h1>
                <p className="mt-1 text-muted max-w-xl">Last ned QR-koden til trykk, eller kopier adressen du skriver til en NFC-brikke. Koden endres ikke når du bytter hvor lenken sender.</p>
              </div>
              {links.length > 0 && (
                <div className="sm:w-64">
                  <label htmlFor="qr-select" className={labelCls}>Lenke</label>
                  <select id="qr-select" value={qrLink?.id || ''} onChange={(e) => setQrId(e.target.value)} className={`${selectCls} w-full font-mono`}>
                    {links.map((l) => <option key={l.id} value={l.id}>{l.id}</option>)}
                  </select>
                </div>
              )}
            </div>

            {qrLink ? (
              <div className="mt-10 grid grid-cols-1 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] gap-10 items-start">
                <div className="bg-white rounded-lg border border-line p-4 w-full max-w-xs mx-auto md:mx-0">
                  {qrPng && <img src={qrPng} alt={`QR-kode for ${qrLink.id}`} className="w-full aspect-square" />}
                </div>
                <div className="space-y-8">
                  <div>
                    <h2 className="text-sm font-medium text-muted">Fast adresse</h2>
                    <p className="mt-1.5 font-mono text-sm break-all">{publicUrl(qrLink.id)}</p>
                    <button onClick={() => copyLink(qrLink.id)} className={`${btnSecondary} mt-3`}>
                      {copiedId === qrLink.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copiedId === qrLink.id ? 'Kopiert' : 'Kopier adressen'}
                    </button>
                  </div>
                  <div>
                    <h2 className="text-sm font-medium text-muted">Sender til</h2>
                    <p className="mt-1.5 text-sm break-all">{qrLink.target_url}</p>
                    <button onClick={() => openEdit(qrLink)} className={`${btnSecondary} mt-3`}><Pencil className="w-4 h-4" /> Endre</button>
                  </div>
                  <div className="border-t border-line pt-6 flex flex-wrap gap-2">
                    {qrPng && <a href={qrPng} download={`qr-${qrLink.id}.png`} className={btnPrimary}><Download className="w-4 h-4" /> Last ned PNG</a>}
                    {qrSvg && (
                      <a href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvg)}`} download={`qr-${qrLink.id}.svg`} className={btnSecondary}>
                        <Download className="w-4 h-4" /> Last ned SVG
                      </a>
                    )}
                    <a href={publicUrl(qrLink.id)} target="_blank" rel="noreferrer" className={btnSecondary}><ExternalLink className="w-4 h-4" /> Test</a>
                  </div>
                  <p className="text-sm text-subtle -mt-4">SVG er best til trykk. En test telles som et trykk.</p>
                </div>
              </div>
            ) : (
              <p className="mt-10 py-10 text-center text-muted border border-dashed border-line rounded-lg">Ingen lenker ennå. Legg til en under «Lenker» først.</p>
            )}
          </div>
        )}
      </main>

      {editing && (
        <Dialog title={<>Endre <span className="font-mono">{editing.id}</span></>} onClose={closeEdit}>
          <form onSubmit={saveEdit} className="p-5 sm:p-6 space-y-5">
            <div>
              <label htmlFor="edit-url" className={labelCls}>Sender til</label>
              <input id="edit-url" type="text" inputMode="url" value={editUrl} onChange={(e) => setEditUrl(e.target.value)} autoCapitalize="none" spellCheck={false} required autoFocus className={inputCls} />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <Presets onPick={setEditUrl} />
                {editUrl && (
                  <a href={toUrl(editUrl)} target="_blank" rel="noreferrer" className="text-sm text-accent hover:underline inline-flex items-center gap-1">
                    Åpne adressen <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
            <div>
              <label htmlFor="edit-id" className={labelCls}>ID</label>
              <input id="edit-id" type="text" value={editId} onChange={(e) => setEditId(e.target.value)} autoCapitalize="none" autoCorrect="off" spellCheck={false} required className={`${inputCls} font-mono`} />
              {toId(editId) !== editing.id ? (
                <p className="mt-2 text-sm border-l-2 border-warn pl-3">
                  QR-koder og brikker med <span className="font-mono">{editing.id}</span> slutter å virke hvis du bytter ID. Trykktallene blir med.
                </p>
              ) : (
                <p className="mt-1.5 text-sm text-subtle">Bytt bare ID hvis lenken ikke er trykt eller skrevet til en brikke ennå.</p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button type="button" onClick={async () => { if (await deleteLink(editing.id)) closeEdit(); }} className={btnDanger}>
                <Trash2 className="w-4 h-4" /> Slett
              </button>
              <a href={publicUrl(editing.id)} target="_blank" rel="noreferrer" className={btnGhost}>Test</a>
              <span className="flex-1" />
              <button type="button" onClick={closeEdit} className={btnGhost}>Avbryt</button>
              <button type="submit" disabled={saving} className={btnPrimary}>{saving ? 'Lagrer …' : 'Lagre'}</button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}
