import { defineConfig } from 'vite';

// Base relative : le build marche sur https://<user>.github.io/<repo>/ comme en local.
export default defineConfig({
  base: './',
  build: { outDir: 'dist', target: 'es2022' },
});
