import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// base './' makes the site work both on a custom domain and in a subfolder (GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
