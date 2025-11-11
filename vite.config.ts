import { defineConfig } from 'vite';
import { resolve } from 'path';
import react from '@vitejs/plugin-react';

export default defineConfig(() => ({
  plugins: [react()],
  resolve: {
    alias: {
      // allow imports like: import { foo } from '@/path/to/foo'
      '@': resolve(__dirname, 'src'),
    },
  },
  server: { port: 5173, open: true },
  build: { sourcemap: false },
}));
