import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      // The browser only talks to this origin, so the login cookie works without CORS.
      proxy: { '/api': env.API_PROXY_TARGET || 'http://localhost:5050' },
    },
  };
});
