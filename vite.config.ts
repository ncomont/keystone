import { cloudflare } from '@cloudflare/vite-plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { DATABASE_DIR, HOST, PORT } from './scripts/local.ts';

export default defineConfig({
  // Tests run in Node, and create their own database.
  plugins: [
    react(),
    !process.env.VITEST &&
      cloudflare({ persistState: { path: DATABASE_DIR }, remoteBindings: false }),
  ],
  server: { host: HOST, port: 5173 },
  preview: { host: HOST, port: PORT, strictPort: true },
});
