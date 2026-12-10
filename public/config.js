// Innstillinger for LinkSwitcher.
//
// Fyll inn adressen og den offentlige nøkkelen fra Supabase
// (Project Settings → API). Bruk den offentlige nøkkelen
// («publishable» eller «anon»), aldri «secret» eller «service_role».
//
// Publiserer du med GitHub Actions, kan du i stedet legge inn
// SUPABASE_URL og SUPABASE_KEY under Settings → Secrets and variables
// → Actions → Variables. Da fylles feltene inn automatisk ved publisering.
window.LINKSWITCHER = {
  supabaseUrl: '',
  supabaseKey: '',

  // Navnet som vises i toppen av kontrollpanelet.
  name: 'LinkSwitcher',

  // Knapper som fyller inn starten på en adresse når du lager en ny lenke.
  presets: [
    { label: 'Google-anmeldelse', url: 'https://search.google.com/local/writereview?placeid=' },
    { label: 'Google Maps', url: 'https://maps.app.goo.gl/' },
    { label: 'Instagram', url: 'https://instagram.com/' },
  ],
};
