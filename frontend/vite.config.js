import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the two services run on their own ports; Vite forwards /api calls to them.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api/auth': 'http://localhost:3001',
      '/api/courses': 'http://localhost:3002'
    }
  }
});
