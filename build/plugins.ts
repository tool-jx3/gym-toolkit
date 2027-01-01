/**
 * 建置用的 Vite 外掛。
 * - siteHead：<head> 裡的說明、圖示、字型、深淺色與打不開時的救援畫面。
 * - notices：把打包進去的 npm 套件與參考的原作的授權全文寫進 `assets/THIRD_PARTY_NOTICES.md`。
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { SITE_NAME, SITE_SUMMARY } from '../src/registry.ts';
import { RESCUE_INIT } from './rescueInit.ts';
import { THEME_INIT } from './themeInit.ts';

const FONT_CSS =
  'https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&display=swap';
/** 分頁圖示：啞鈴 */
const ICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#1b1b1f"/><path d="M10 16h12M10 10v12M22 10v12M6 12.5v7M26 12.5v7" stroke="#f5a50c" stroke-width="3.2" stroke-linecap="round"/></svg>',
)}`;

export function siteHead(): Plugin {
  const meta = (attrs: Record<string, string>) => ({
    tag: 'meta',
    attrs,
    injectTo: 'head' as const,
  });
  const link = (attrs: Record<string, string>) => ({
    tag: 'link',
    attrs,
    injectTo: 'head' as const,
  });
  return {
    name: 'site-head',
    transformIndexHtml: {
      order: 'pre',
      handler: () => [
        meta({ name: 'description', content: SITE_SUMMARY }),
        meta({ property: 'og:title', content: SITE_NAME }),
        meta({ property: 'og:description', content: SITE_SUMMARY }),
        meta({ name: 'color-scheme', content: 'dark light' }),
        link({ rel: 'icon', type: 'image/svg+xml', href: ICON }),
        { tag: 'script', children: THEME_INIT, injectTo: 'head' },
        { tag: 'script', children: RESCUE_INIT, injectTo: 'head' },
        link({ rel: 'preconnect', href: 'https://fonts.googleapis.com' }),
        link({ rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }),
        link({ rel: 'stylesheet', href: FONT_CSS }),
      ],
    },
  };
}

const packages = new Set<string>();
const readText = (file: string) => readFileSync(file, 'utf8').replace(/\r\n?/g, '\n').trim();

/** 模組在哪個 npm 套件的資料夾裡；不是套件就是 null */
function packageDir(id: string): string | null {
  const file = id.replace(/\\/g, '/');
  const at = file.lastIndexOf('/node_modules/');
  if (at < 0) return null;
  const [a, b] = file.slice(at + '/node_modules/'.length).split('/');
  return `${file.slice(0, at)}/node_modules/${a?.startsWith('@') ? `${a}/${b}` : a}`;
}

function packageNotices(): { rows: string[]; texts: string[] } {
  const rows: string[] = [];
  const texts: string[] = [];
  for (const dir of [...packages].sort()) {
    const file = path.join(dir, 'package.json');
    if (!existsSync(file)) continue;
    const pkg = JSON.parse(readFileSync(file, 'utf8')) as {
      name: string;
      version: string;
      license?: string;
      homepage?: string;
    };
    rows.push(
      `| ${pkg.name} | ${pkg.version} | ${pkg.license ?? '（未標示）'} | ${pkg.homepage ?? ''} |`,
    );
    const license = readdirSync(dir).find((f) => /^(licen[cs]e|copying)(\.|$)/i.test(f));
    if (license)
      texts.push(
        `### ${pkg.name}@${pkg.version}\n\n\`\`\`\n${readText(path.join(dir, license))}\n\`\`\``,
      );
  }
  return { rows, texts };
}

/** 主程式與 Worker 都要掛；upstream：原作的授權全文（只有主程式那一份要給） */
export function notices(upstream: readonly string[] = []): Plugin {
  return {
    name: 'third-party-notices',
    apply: 'build',
    generateBundle(_options, bundle) {
      for (const item of Object.values(bundle)) {
        if (item.type !== 'chunk') continue;
        for (const id of item.moduleIds) {
          const dir = packageDir(id);
          if (dir) packages.add(dir);
        }
      }
      if (!upstream.length) return;
      const { rows, texts } = packageNotices();
      this.emitFile({
        type: 'asset',
        fileName: 'assets/THIRD_PARTY_NOTICES.md',
        source: [
          '# 第三方授權',
          '',
          '建置時自動產生：打包進來的 npm 套件，以及動作、身體、器材資料與偵測人的模型的原作。',
          '',
          '| 套件 | 版本 | 授權 | 網址 |',
          '|---|---|---|---|',
          ...rows,
          '',
          '## 動作、身體、器材的資料，偵測人的模型',
          '',
          ...upstream.flatMap((f) => ['```', readText(f), '```', '']),
          '## 套件的授權全文',
          '',
          ...texts,
          '',
        ].join('\n'),
      });
    },
  };
}
