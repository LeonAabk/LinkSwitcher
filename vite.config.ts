import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// base './' gjør at siden virker både på eget domene og i en undermappe (GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
