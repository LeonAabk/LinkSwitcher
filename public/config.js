// Settings for LinkSwitcher.
//
// Fill in the project URL and the public key from Supabase
// (Project Settings → API). Use the public key
// (“publishable” or “anon”), never “secret” or “service_role”.
//
// If you deploy with GitHub Actions, you can add SUPABASE_URL and
// SUPABASE_KEY under Settings → Secrets and variables → Actions → Variables
// instead. The fields are then filled in automatically on deploy.
window.LINKSWITCHER = {
  supabaseUrl: '',
  supabaseKey: '',

  // Language for the control panel and the redirect page: 'en' or 'no'.
  language: 'en',

  // The name shown at the top of the control panel.
  name: 'LinkSwitcher',

  // Buttons that fill in the start of an address when you create a new link.
  presets: [
    { label: 'Google review', url: 'https://search.google.com/local/writereview?placeid=' },
    { label: 'Google Maps', url: 'https://maps.app.goo.gl/' },
    { label: 'Instagram', url: 'https://instagram.com/' },
  ],
};
