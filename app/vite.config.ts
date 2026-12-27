import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { database } from './src/db/plugin.ts';

export default defineConfig({
  plugins: [tailwindcss(), svelte(), database()],
});
