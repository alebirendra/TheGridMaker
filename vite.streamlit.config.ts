import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, '.'),
    },
  },
  build: {
    outDir: 'streamlit_dist',
    emptyOutDir: true,
    assetsInlineLimit: 2_000_000,
    rolldownOptions: {
      output: {
        codeSplitting: false,
      },
    },
  },
});
