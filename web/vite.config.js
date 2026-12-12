import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { mssql: '/src/empty.js' } }, // the browser never talks to SQL Server
  server: { port: 5173, proxy: { '/api': 'http://localhost:4000' } }
});
