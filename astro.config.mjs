import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://pjp-san-jose-obrero.vercel.app',
  vite: {
    plugins: [tailwindcss()],
  },
});
