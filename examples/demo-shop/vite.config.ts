import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // @notifyhubjs/react is linked from ../../packages/react: use one copy of React.
  resolve: { dedupe: ['react', 'react-dom'] },
  // The shop's backend (server/index.mjs) answers /api/*.
  server: { port: 5174, proxy: { '/api': 'http://127.0.0.1:4100' } },
});
