/** 菜單與跟著做（docs/menu.md）。好不好看另外目視，這裡看內容有沒有換、按鈕有沒有作用。 */
import { expect, type Page, test } from '@playwright/test';
import { bytesOf, download, noSideScroll, openTool } from './helpers';

const ID = 'gym-menu';
test.describe.configure({ timeout: 90_000 });
const press = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, ...(typeof name === 'string' ? { exact: true } : {}) }).click();
const radio = (page: Page, name: string) => page.getByRole('radio', { name, exact: true }).click();
const rows = (page: Page, part: string) =>
  page.getByTestId(`menu-${part}`).getByRole('button', { name: /怎麼做$/ });

test('排：類別、分鐘、現成的、換一個、移動、拿掉、留著', async ({ page }) => {
  const errors = await openTool(page, ID);
  await expect(page.getByTestId('menu-warm')).toBeVisible();
  await expect(page.getByTestId('menu-cool')).toBeVisible();
  const total = page.getByTestId('menu-total');
  const before = await total.textContent();
  await radio(page, '60');
  await expect(total).not.toHaveText(before!);
  await radio(page, '瑜珈');
  await expect(page.getByTestId('menu-warm')).toHaveCount(0);
  await press(page, /久坐肩頸伸展/);
  await expect(rows(page, 'main').first()).toHaveAccessibleName('看坐姿脖子側彎停留怎麼做');
  const second = await rows(page, 'main').nth(1).getAttribute('aria-label');
  await press(page, '坐姿脖子側彎停留：往後移');
  await expect(rows(page, 'main').first()).toHaveAccessibleName(second!);
  await press(page, '坐姿脖子側彎停留：換一個');
  await expect(rows(page, 'main').nth(1)).not.toHaveAccessibleName(/脖子側彎停留/);
  const n = await rows(page, 'main').count();
  await page
    .getByTestId('menu-main')
    .getByRole('button', { name: /：拿掉$/ })
    .first()
    .click();
  await expect(rows(page, 'main')).toHaveCount(n - 1);
  await page.getByRole('tab', { name: '我的菜單' }).click();
  await press(page, '留著這份菜單');
  await expect(page.getByTestId('menu-saved')).toContainText('久坐肩頸伸展');
  await press(page, /^第 1 天/);
  await expect(page.getByTestId('menu-warm')).toBeVisible();
  expect(errors).toEqual([]);
});

test('跟著做：準備、做、休息、做完記到紀錄', async ({ page }) => {
  const errors = await openTool(page, ID);
  await press(page, '開始跟著做');
  const canvas = page.getByTestId('menu-canvas');
  await expect(canvas).toHaveAttribute('data-state', 'ready');
  await expect(page.getByTestId('menu-kind')).toHaveText('準備');
  await press(page, '直接開始');
  await expect(page.getByTestId('menu-kind')).toHaveText('做');
  const time = await page.getByTestId('menu-clock').textContent();
  await expect(page.getByTestId('menu-clock')).not.toHaveText(time!);
  await press(page, '暫停');
  await press(page, '看全部的動作');
  await press(page, /^\d+ ?徒手深蹲 ?\d 組/);
  await expect(page.getByTestId('menu-now')).toHaveText('徒手深蹲');
  await expect(canvas).toHaveAttribute('data-clip', 'bodyweight-squat');
  await press(page, '直接開始');
  await press(page, '做完了');
  await expect(page.getByTestId('menu-kind')).toHaveText('休息');
  /* 其他的全部跳過 */
  while (await page.getByTestId('menu-player').isVisible()) await press(page, '跳過這個動作');
  const finish = page.getByTestId('menu-finish');
  await expect(finish).toContainText('1 個動作');
  await page.getByRole('spinbutton', { name: '徒手深蹲做了多少' }).fill('15');
  await press(page, '記下來');
  await page.getByRole('tab', { name: '我的菜單' }).click();
  await expect(page.getByTestId('menu-week')).toContainText('1 次');
  await page.goto('/#gym-plan');
  await page.getByRole('tab', { name: '紀錄', exact: true }).click();
  await expect(page.getByTestId('plan-history')).toContainText('15 下');
  expect(errors).toEqual([]);
});

test('動作 → 加到菜單；匯出 PDF、複製成文字', async ({ page, context, browserName }) => {
  if (browserName === 'chromium')
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const errors = await openTool(page, 'gym-motion');
  await press(page, '加到菜單');
  await expect(page.getByText(/^槓鈴深蹲加到菜單的「主要的動作」了/).first()).toBeVisible();
  await page.goto(`/#${ID}`);
  await expect(page.getByText(/^自己加的/)).toHaveCount(1);
  await page.getByRole('tab', { name: '匯出' }).click();
  await expect(page.getByTestId('menu-pdf')).toBeEnabled();
  const pdf = await download(page, () => page.getByTestId('menu-pdf').click());
  expect(pdf.suggestedFilename()).toBe('30 分鐘全身.pdf');
  expect((await bytesOf(pdf)).subarray(0, 5).toString()).toBe('%PDF-');
  await press(page, '複製成文字');
  await expect(page.getByText('菜單複製好了').first()).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('・槓鈴深蹲');
  expect(errors).toEqual([]);
});

test('手機寬度：排與跟著做都不會橫向捲動', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openTool(page, ID);
  await expect(page.getByTestId('menu-warm')).toBeVisible();
  await noSideScroll(page);
  await press(page, '開始跟著做');
  await expect(page.getByTestId('menu-player')).toBeVisible();
  await noSideScroll(page);
  expect(errors).toEqual([]);
});

test('用鏡頭數次數：拿立體示範當作鏡頭看到的人', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const c = document.createElement('canvas');
      [c.width, c.height] = [640, 480];
      const ctx = c.getContext('2d')!;
      const draw = () => {
        const from = document.querySelector<HTMLCanvasElement>('[data-testid=menu-canvas]');
        ctx.fillStyle = '#dfe3e8';
        ctx.fillRect(0, 0, 640, 480);
        if (from) ctx.drawImage(from, 44, 0, 552, 480);
        setTimeout(draw, 50);
      };
      draw();
      return c.captureStream(20);
    };
  });
  const away: string[] = [];
  page.on('request', (r) => {
    if (!/127\.0\.0\.1|localhost|^data:|^blob:|fonts\./.test(r.url())) away.push(r.url());
  });
  const errors = await openTool(page, ID);
  await press(page, '開始跟著做');
  await press(page, '看全部的動作');
  await press(page, /^\d+ ?徒手深蹲 ?\d 組/);
  await press(page, '用鏡頭數次數');
  await expect(page.getByTestId('camera')).toHaveAttribute('data-state', 'ready', {
    timeout: 30_000,
  });
  await expect(page.getByText('鏡頭幫你數')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('menu-clock')).toHaveText('2', { timeout: 40_000 });
  await press(page, '關掉鏡頭');
  await expect(page.getByTestId('camera')).toHaveCount(0);
  expect(away).toEqual([]);
  expect(errors).toEqual([]);
});
