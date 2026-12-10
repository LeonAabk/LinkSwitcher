export interface Link {
  id: string;
  target_url: string;
  clicks: number;
  created_at?: string;
}

// Gjør fritekst om til en gyldig lenke-ID: små bokstaver, tall, - og _.
export function toId(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/æ/g, 'ae')
    .replace(/ø/g, 'o')
    .replace(/å/g, 'a')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9_-]/g, '')
    .replace(/^[-_]+/, '');
}

// Legger til https:// hvis adressen mangler protokoll.
export function toUrl(input: string): string {
  const url = input.trim();
  if (!url) return '';
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

// Lesbart navn fra en ID: «kafe-hansen» blir «Kafe hansen».
export function displayName(id: string): string {
  const words = id.replace(/[-_]+/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function shortUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, '');
}

// Den faste adressen som ligger på brikken eller i QR-koden.
export function publicUrl(id: string): string {
  const path = window.location.pathname;
  const dir = path.substring(0, path.lastIndexOf('/') + 1);
  return `${window.location.origin}${dir}r.html?id=${encodeURIComponent(id)}`;
}
