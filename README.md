# LinkSwitcher

English | [Norsk](README.no.md)

Fixed links for NFC tags and QR codes. The link that is printed or written to the tag never changes, but you can change where it sends people at any time.

![The LinkSwitcher control panel](docs/screenshot.png)

## What it does

- **Redirects:** `r.html?id=menu` sends people to the address you have chosen for `menu`.
- **Works even if the database is down:** Every deploy saves a backup copy of the links (`links.json`) with the site. If Supabase does not answer within 1.5 seconds, the copy is used.
- **QR codes:** Download as PNG or SVG (best for printing).
- **Fill-in buttons:** Buttons that fill in the start of common addresses, such as Google reviews or Instagram. You choose which ones in `config.js`.
- **Click counting:** Every scan or tap is counted.
- **English or Norwegian:** Set `language` in `config.js`.
- **Only you can make changes:** Everyone can read the links and count a click, but only logged-in admin users can create, edit and delete.

## Getting started

You need a free account on [GitHub](https://github.com) and [Supabase](https://supabase.com).

### 1. Create the database

1. Create a new project on supabase.com.
2. Open the **SQL Editor**, paste in the contents of [`supabase/setup.sql`](supabase/setup.sql) and run it.
3. Go to **Authentication → Users → Add user** and create your user.
4. Replace `YOUR-EMAIL-HERE` in step 6 of the SQL file with your email, and run only that part. This makes the user an admin.
5. Recommended: turn off **Allow new users to sign up** under Authentication → Sign In / Providers. Other users cannot change anything anyway, but it keeps the list tidy.

### 2. Publish the site

1. Click **Fork** (or **Use this template**) to get your own copy.
2. Go to **Settings → Pages** and choose **GitHub Actions** as the source.
3. Go to **Settings → Secrets and variables → Actions → Variables** and add:
   - `SUPABASE_URL`: the project URL, for example `https://abcd1234.supabase.co`
   - `SUPABASE_KEY`: the public key (**publishable** or **anon**) from Project Settings → API
4. Go to **Actions**, choose **Deploy to GitHub Pages** and click **Run workflow**.

The site is now at `https://<username>.github.io/<repo>/`. Log in and create your first link.

> Never use the `secret` or `service_role` key. The public key is made to be visible in websites, and the rules in `setup.sql` make sure it can only read links and count clicks.

### 3. Optional

- **Language, name and fill-in buttons:** Change `language`, `name` and `presets` in [`public/config.js`](public/config.js).
- **Hourly check:** The **Check links** workflow runs every hour. It deploys again when the links have changed, keeps a free Supabase project active, and GitHub emails you if something fails. In a fork you have to enable it under Actions.
- **Custom domain:** Settings → Pages → Custom domain.

## Running locally

```bash
npm install
npm run dev      # development server
npm test         # tests
npm run build    # builds to dist/
```

Locally, the settings are read from `public/config.js`. Fill in `supabaseUrl` and `supabaseKey` there, but do not commit them if you would rather use repo variables.

## How the redirect works

```
r.html?id=menu
  ├─ asks Supabase (1.5 s at most) ──── answer → counts the click → redirects
  └─ fetches links.json meanwhile ───── Supabase down/slow → redirects from the copy
```

`r.html` is plain HTML and JavaScript without a framework, so it loads quickly on phones.

## Adding a language

Translate the text in [`src/lib/i18n.tsx`](src/lib/i18n.tsx) and the `TEXT` object in [`public/r.html`](public/r.html). Pull requests are welcome.

## License

[MIT](LICENSE)
