# LinkSwitcher

[English](README.md) | Norsk

Faste lenker for NFC-brikker og QR-koder. Lenken som er trykt eller skrevet til brikken endres aldri, men du kan bytte hvor den sender folk når som helst.

![Kontrollpanelet i LinkSwitcher](docs/screenshot.png)

## Hva den gjør

- **Videresending:** `r.html?id=meny` sender videre til adressen du har valgt for `meny`.
- **Virker selv om databasen er nede:** Ved hver publisering lagres en reservekopi av lenkene (`links.json`) sammen med siden. Svarer ikke Supabase innen 1,5 sekunder, brukes kopien.
- **QR-koder:** Last ned som PNG eller SVG (best til trykk).
- **Fyll inn:** Knapper som fyller inn starten på vanlige adresser, for eksempel Google-anmeldelser eller Instagram. Du velger selv hvilke i `config.js`.
- **Telling av trykk:** Hver gang noen skanner eller trykker, telles det.
- **Engelsk eller norsk:** Velg språk med `language` i `config.js`.
- **Bare du kan endre:** Alle kan lese lenkene og telle et trykk, men bare innloggede admin-brukere kan opprette, endre og slette.

## Kom i gang

Du trenger en gratis konto på [GitHub](https://github.com) og [Supabase](https://supabase.com).

### 1. Lag databasen

1. Lag et nytt prosjekt på supabase.com.
2. Åpne **SQL Editor**, lim inn innholdet i [`supabase/setup.sql`](supabase/setup.sql) og kjør det.
3. Gå til **Authentication → Users → Add user** og opprett brukeren din.
4. Bytt ut `YOUR-EMAIL-HERE` i steg 6 i SQL-filen med e-posten din, og kjør bare den delen. Da blir brukeren admin.
5. Anbefalt: slå av **Allow new users to sign up** under Authentication → Sign In / Providers. Andre brukere kan uansett ikke endre noe, men det holder listen ryddig.

### 2. Publiser siden

1. Trykk **Fork** (eller **Use this template**) for å få din egen kopi.
2. Gå til **Settings → Pages** og velg **GitHub Actions** som kilde.
3. Gå til **Settings → Secrets and variables → Actions → Variables** og legg inn:
   - `SUPABASE_URL`: prosjektadressen, for eksempel `https://abcd1234.supabase.co`
   - `SUPABASE_KEY`: den offentlige nøkkelen (**publishable** eller **anon**) fra Project Settings → API
4. Gå til **Actions**, velg **Deploy to GitHub Pages** og trykk **Run workflow**.

Siden ligger da på `https://<brukernavn>.github.io/<repo>/`. Logg inn og lag den første lenken.

> Bruk aldri `secret`- eller `service_role`-nøkkelen. Den offentlige nøkkelen er laget for å ligge i nettsider, og reglene i `setup.sql` sørger for at den bare kan lese lenker og telle trykk.

### 3. Valgfritt

- **Norsk språk:** Sett `language: 'no'` i [`public/config.js`](public/config.js). Det gjelder både kontrollpanelet og siden folk ser når de skanner.
- **Navn og fyll inn-knapper:** Endre `name` og `presets` i [`public/config.js`](public/config.js).
- **Timevis sjekk:** Workflowen **Check links** kjører hver time. Den publiserer på nytt når lenkene er endret, holder et gratis Supabase-prosjekt aktivt, og sender deg e-post hvis noe feiler. I en fork må du slå den på under Actions.
- **Eget domene:** Settings → Pages → Custom domain.

## Kjøre lokalt

```bash
npm install
npm run dev      # utviklingsserver
npm test         # tester
npm run build    # bygger til dist/
```

Lokalt leses innstillingene fra `public/config.js`. Fyll inn `supabaseUrl` og `supabaseKey` der, men ikke commit dem hvis du heller bruker repo-variabler.

## Slik virker videresendingen

```
r.html?id=meny
  ├─ spør Supabase (maks 1,5 sek) ──── svar → teller trykket → videre
  └─ henter links.json samtidig ────── Supabase nede/treg → videre fra kopien
```

`r.html` er ren HTML og JavaScript uten rammeverk, så den laster raskt på mobil.

## Lisens

[MIT](LICENSE)
