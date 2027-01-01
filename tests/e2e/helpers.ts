/** 端對端測試共用的小工具 */
import { readFile } from 'node:fs/promises';
import { type Download, expect, type Page } from '@playwright/test';
import { getTool } from '../../src/registry';

/** 打開其中一頁（registry 的 `parts` 的 id），回傳之後出現的錯誤 */
export async function openTool(page: Page, id: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) =>
    r.fulfill({ status: 200, contentType: 'text/css', body: '' }),
  );
  await page.goto(`/#${id}`);
  await expect(page.getByRole('heading', { level: 1, name: getTool(id)?.name })).toBeVisible();
  return errors;
}

export async function download(page: Page, click: () => Promise<unknown>): Promise<Download> {
  const [d] = await Promise.all([page.waitForEvent('download'), click()]);
  return d;
}
export const bytesOf = async (d: Download): Promise<Buffer> => readFile(await d.path());

/** 0.4 秒內的變更會併成一步復原；要分成兩步時先等一下 */
export const nextStep = (page: Page) => page.waitForTimeout(450);

/** 手機寬度不可以橫向捲動 */
export async function noSideScroll(page: Page): Promise<void> {
  const over = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(over).toBeLessThanOrEqual(0);
}
