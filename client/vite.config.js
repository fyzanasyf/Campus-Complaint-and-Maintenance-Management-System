import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // While developing, the page runs on 5173 and API calls go to the Express server.
  server: { port: 5173, proxy: { '/api': 'http://127.0.0.1:5000' } },
  // The finished site is placed where Express serves it from.
  build: { outDir: '../server/public', emptyOutDir: true },
});
