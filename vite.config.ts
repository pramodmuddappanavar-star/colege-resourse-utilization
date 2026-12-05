import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  // GitHub Pages serves project sites below /<repository>/; local and Vercel
  // builds continue to use the domain root.
  base: process.env.GITHUB_PAGES === 'true'
    ? (() => {
        const [owner, repository] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
        return repository && repository !== `${owner}.github.io` ? `/${repository}/` : '/';
      })()
    : '/',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    open: true,
    cors: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    cors: true,
  },
});
