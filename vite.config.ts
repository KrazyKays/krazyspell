import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Base relative : le build fonctionne aussi bien sur https://<user>.github.io/<repo>/
// qu'en local ou sur un domaine personnalisé.
// Deux entrées : le jeu actuel (index.html) et le prototype v2 « Les Arpenteurs » (v2.html).
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    target: 'es2022',
    sourcemap: true,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        v2: resolve(import.meta.dirname, 'v2.html'),
      },
    },
  },
});
