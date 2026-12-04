import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The API is proxied so the SPA and API share an origin: cookies stay SameSite/httpOnly and no CORS is needed.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': { target: 'http://127.0.0.1:5000', changeOrigin: false } },
  },
});
