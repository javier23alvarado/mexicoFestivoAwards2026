import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'firebase-core': [
            'firebase/app',
            'firebase/analytics',
            'firebase/auth',
            'firebase/storage',
          ],
          'firebase-firestore': ['firebase/firestore'],
          'motion-vendor': ['framer-motion', 'canvas-confetti'],
          'query-vendor': ['@tanstack/react-query', 'zustand', 'zod'],
        },
      },
    },
  },
});
