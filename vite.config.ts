/// <reference types="vitest" />
import { defineConfig } from 'vite';

// base relativo: la stessa build funziona su GitHub Pages (sottocartella), Vercel o un server interno.
export default defineConfig({
  base: './',
  test: {
    environment: 'node',
  },
});
