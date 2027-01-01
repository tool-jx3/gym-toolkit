import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const dir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.join(dir, 'src') },
  },
  test: {
    root: dir,
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    restoreMocks: true,
    /*
     * 只是防止卡死的上限，不是效能的標準（要量時間的測試自己寫斷言，不受這裡影響）。
     * 全部一起跑、或同一台機器同時跑好幾份時，畫圖與建置類的測試會慢好幾倍，20 秒偶爾不夠
     */
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
