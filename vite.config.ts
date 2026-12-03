import { defineConfig } from 'vite';

// Base relative : le build fonctionne aussi bien sur https://<user>.github.io/<repo>/
// qu'en local ou sur un domaine personnalisé.
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    target: 'es2022',
    sourcemap: true,
  },
});
