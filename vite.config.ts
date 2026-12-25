import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // The showcase builds to site/; library output (dist/) is emitted by the package scripts.
  build: {
    outDir: 'site',
    emptyOutDir: true,
  },
});
