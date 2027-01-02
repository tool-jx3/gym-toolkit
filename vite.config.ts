import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { notices, siteHead } from './build/plugins.ts';

const dir = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(dir, 'src');

export default defineConfig({
  root: src,
  /* 相對路徑：放在網域根目錄或子路徑（例如 GitHub Pages）都能跑 */
  base: './',
  publicDir: false,
  resolve: { alias: { '@': src } },
  plugins: [
    react(),
    tailwindcss(),
    siteHead(),
    notices([
      path.join(src, 'motion/UPSTREAM_LICENSE'),
      path.join(src, 'motion/relief/UPSTREAM_LICENSE'),
      path.join(src, 'camera/UPSTREAM_LICENSE'),
    ]),
  ],
  worker: { format: 'es', plugins: () => [notices()] },
  build: {
    outDir: path.join(dir, 'dist'),
    emptyOutDir: true,
    target: 'es2022',
    chunkSizeWarningLimit: 1000,
  },
});
