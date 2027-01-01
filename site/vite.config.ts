import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Builds into the repository root, which is what GitHub Pages serves.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: '..',
    emptyOutDir: false,
    chunkSizeWarningLimit: 800,
    rollupOptions: { output: { entryFileNames: 'assets/site.js', chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/site[extname]' } },
  },
});
