import type { ReactNode } from 'react';
import { config } from './config';

// All text in the control panel. To add a language: copy `en`, translate it,
// add it to `languages`, and add the same code to `TEXT` in public/r.html.

const mono = (text: string) => <span className="font-mono text-ink">{text}</span>;

const en = {
  // Setup
  setupTitle: 'Not set up yet',
  setupIntro: 'LinkSwitcher needs a Supabase database. Setting it up takes about five minutes:',
  setupSteps: [
    'Create a free project on supabase.com.',
    <>Run {mono('supabase/setup.sql')} in the SQL Editor.</>,
    'Create your user under Authentication → Users and make it an admin (step 6 in the SQL file).',
    <>Paste the project URL and the public key into {mono('config.js')}.</>,
  ] as ReactNode[],
  setupHelp: 'The README has more help.',

  // Login
  login: 'Log in',
  loggingIn: 'Logging in …',
  loggedIn: 'Logged in',
  logout: 'Log out',
  loginIntro: 'Use your admin account to manage your links.',
  loginNote: 'Links and QR codes work without logging in.',
  email: 'Email',
  password: 'Password',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  wrongLogin: 'Wrong email or password.',

  // Common
  mainMenu: 'Main menu',
  links: 'Links',
  link: 'Link',
  qrCodes: 'QR codes',
  clicks: 'Clicks',
  clickCount: (n: number) => (n === 1 ? '1 click' : `${n} clicks`),
  sendsTo: 'Sends to',
  fillIn: 'Fill in:',
  close: 'Close',
  cancel: 'Cancel',
  edit: 'Edit',
  remove: 'Delete',
  save: 'Save',
  saving: 'Saving …',
  test: 'Test',
  copied: 'Copied',
  copyLink: 'Copy link',
  actions: 'Actions',

  // Links
  totalClicks: 'Total clicks',
  mostUsed: 'Most used',
  newLink: 'New link',
  newLinkHelp: <>The ID becomes part of the fixed address, for example {mono('r.html?id=menu')}. You can change where it sends people at any time.</> as ReactNode,
  add: 'Add',
  savedAs: 'Will be saved as',
  allLinks: 'All links',
  search: 'Search',
  searchLinks: 'Search links',
  sort: 'Sort',
  newest: 'Newest',
  mostClicks: 'Most clicks',
  alphabetical: 'A–Z',
  noMatch: (q: string) => `No links match “${q}”.`,
  noLinks: 'No links yet. Add your first one above.',
  noLinksQr: 'No links yet. Add one under “Links” first.',

  // QR codes
  qrIntro: 'Download the QR code for printing, or copy the address to write to an NFC tag. The code stays the same when you change where the link sends people.',
  qrAlt: (id: string) => `QR code for ${id}`,
  fixedAddress: 'Fixed address',
  copyAddress: 'Copy address',
  downloadPng: 'Download PNG',
  downloadSvg: 'Download SVG',
  qrNote: 'SVG is best for printing. A test counts as a click.',

  // Editing
  openAddress: 'Open address',
  idWarning: (id: string): ReactNode => <>QR codes and tags with {mono(id)} will stop working if you change the ID. The click count is kept.</>,
  idHint: 'Only change the ID if the link has not been printed or written to a tag yet.',

  // Messages
  loadError: <>Could not load the links. Check that {mono('supabase/setup.sql')} has been run and that your user is an admin.</> as ReactNode,
  invalidId: 'Enter an ID with letters or numbers.',
  idTaken: (id: string) => `${id} already exists.`,
  idTakenUseEdit: (id: string) => `${id} already exists. Use Edit to change its address.`,
  saveFailed: (msg: string) => `Could not save: ${msg}`,
  deleteFailed: (msg: string) => `Could not delete: ${msg}`,
  added: (id: string) => `Added ${id}`,
  saved: (id: string) => `Saved ${id}`,
  deleted: (id: string) => `Deleted ${id}`,
  confirmDelete: (id: string) => `Delete ${id}? QR codes and tags with this link will stop working.`,
  copyFailed: 'Could not copy. Select the address and copy it yourself.',
};

type Strings = typeof en;

const no: Strings = {
  setupTitle: 'Ikke satt opp ennå',
  setupIntro: 'LinkSwitcher trenger en Supabase-database. Det tar rundt fem minutter:',
  setupSteps: [
    'Lag et gratis prosjekt på supabase.com.',
    <>Kjør {mono('supabase/setup.sql')} i SQL Editor.</>,
    'Opprett brukeren din under Authentication → Users, og gjør den til admin (steg 6 i SQL-filen).',
    <>Lim inn prosjektadressen og den offentlige nøkkelen i {mono('config.js')}.</>,
  ],
  setupHelp: 'Mer hjelp står i README-filen i prosjektet.',

  login: 'Logg inn',
  loggingIn: 'Logger inn …',
  loggedIn: 'Logget inn',
  logout: 'Logg ut',
  loginIntro: 'Bruk admin-kontoen din for å styre lenkene.',
  loginNote: 'Lenkene og QR-kodene virker uten innlogging.',
  email: 'E-post',
  password: 'Passord',
  showPassword: 'Vis passord',
  hidePassword: 'Skjul passord',
  wrongLogin: 'Feil e-post eller passord.',

  mainMenu: 'Hovedmeny',
  links: 'Lenker',
  link: 'Lenke',
  qrCodes: 'QR-koder',
  clicks: 'Trykk',
  clickCount: (n) => `${n} trykk`,
  sendsTo: 'Sender til',
  fillIn: 'Fyll inn:',
  close: 'Lukk',
  cancel: 'Avbryt',
  edit: 'Endre',
  remove: 'Slett',
  save: 'Lagre',
  saving: 'Lagrer …',
  test: 'Test',
  copied: 'Kopiert',
  copyLink: 'Kopier lenke',
  actions: 'Handlinger',

  totalClicks: 'Trykk totalt',
  mostUsed: 'Mest brukt',
  newLink: 'Ny lenke',
  newLinkHelp: <>ID-en blir en del av den faste adressen, for eksempel {mono('r.html?id=meny')}. Adressen den sender til kan du bytte når som helst.</>,
  add: 'Legg til',
  savedAs: 'Lagres som',
  allLinks: 'Alle lenker',
  search: 'Søk',
  searchLinks: 'Søk i lenker',
  sort: 'Sorter',
  newest: 'Nyeste',
  mostClicks: 'Flest trykk',
  alphabetical: 'A–Å',
  noMatch: (q) => `Ingen lenker passer «${q}».`,
  noLinks: 'Ingen lenker ennå. Legg til den første over.',
  noLinksQr: 'Ingen lenker ennå. Legg til en under «Lenker» først.',

  qrIntro: 'Last ned QR-koden til trykk, eller kopier adressen du skriver til en NFC-brikke. Koden endres ikke når du bytter hvor lenken sender.',
  qrAlt: (id) => `QR-kode for ${id}`,
  fixedAddress: 'Fast adresse',
  copyAddress: 'Kopier adressen',
  downloadPng: 'Last ned PNG',
  downloadSvg: 'Last ned SVG',
  qrNote: 'SVG er best til trykk. En test telles som et trykk.',

  openAddress: 'Åpne adressen',
  idWarning: (id) => <>QR-koder og brikker med {mono(id)} slutter å virke hvis du bytter ID. Trykktallene blir med.</>,
  idHint: 'Bytt bare ID hvis lenken ikke er trykt eller skrevet til en brikke ennå.',

  loadError: <>Fikk ikke hentet lenkene. Sjekk at {mono('supabase/setup.sql')} er kjørt, og at brukeren din er admin.</>,
  invalidId: 'Skriv inn en ID med bokstaver eller tall.',
  idTaken: (id) => `${id} finnes fra før.`,
  idTakenUseEdit: (id) => `${id} finnes fra før. Bruk Endre for å bytte adresse.`,
  saveFailed: (msg) => `Fikk ikke lagret: ${msg}`,
  deleteFailed: (msg) => `Fikk ikke slettet: ${msg}`,
  added: (id) => `La til ${id}`,
  saved: (id) => `Lagret ${id}`,
  deleted: (id) => `Slettet ${id}`,
  confirmDelete: (id) => `Slette ${id}? QR-koder og brikker med denne lenken slutter å virke.`,
  copyFailed: 'Fikk ikke kopiert. Merk og kopier adressen selv.',
};

const languages: Record<string, Strings> = { en, no };

export const language = languages[config.language] ? config.language : 'en';
export const t = languages[language];
