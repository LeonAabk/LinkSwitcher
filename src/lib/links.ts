export interface Link {
  id: string;
  target_url: string;
  clicks: number;
  created_at?: string;
}

// Turns free text into a valid link ID: lowercase letters, digits, - and _.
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

// Adds https:// if the address has no protocol.
export function toUrl(input: string): string {
  const url = input.trim();
  if (!url) return '';
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

// Readable name from an ID: “corner-cafe” becomes “Corner cafe”.
export function displayName(id: string): string {
  const words = id.replace(/[-_]+/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function shortUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, '');
}

// The fixed address stored on the tag or in the QR code.
export function publicUrl(id: string): string {
  const path = window.location.pathname;
  const dir = path.substring(0, path.lastIndexOf('/') + 1);
  return `${window.location.origin}${dir}r.html?id=${encodeURIComponent(id)}`;
}
