import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';
import { database } from './src/db/plugin.ts';

export default defineConfig({
  plugins: [svelte(), database()],
});
