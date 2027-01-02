/** 訓練表與紀錄（docs/plan.md）。好不好看另外目視，這裡看內容有沒有換、檔案對不對。 */
import { expect, type Page, test } from '@playwright/test';
import { bytesOf, download, nextStep, noSideScroll, openTool } from './helpers';

const ID = 'gym-plan';
test.describe.configure({ timeout: 90_000 });
const tab = (page: Page, name: string) => page.getByRole('tab', { name, exact: true }).click();
const radio = (page: Page, name: string) => page.getByRole('radio', { name, exact: true }).click();
const rows = (page: Page) => page.getByTestId('plan-day').getByRole('button', { name: /怎麼做$/ });
const fill = async (page: Page, name: string, v: string) => {
  const box = page.getByRole('spinbutton', { name, exact: true });
  await box.fill(v);
  await box.press('Enter');
};

test('排一週：天數、器材、目標、換一個、拿掉、復原、改份量', async ({ page }) => {
  const errors = await openTool(page, ID);
  await expect(page.getByTestId('plan-day')).toHaveCount(3);
  await radio(page, '5 天');
  await radio(page, '健身房');
  await radio(page, '練體能');
  await expect(page.getByTestId('plan-day')).toHaveCount(5);
  await expect(rows(page).first()).toHaveAccessibleName('看槓鈴臥推怎麼做');
  await page.getByRole('button', { name: '槓鈴臥推：換一個' }).click();
  await expect(rows(page).first()).toHaveAccessibleName('看啞鈴上斜臥推怎麼做');
  const n = await rows(page).count();
  await nextStep(page);
  await page.getByRole('button', { name: '啞鈴上斜臥推：拿掉' }).first().click();
  await expect(rows(page)).toHaveCount(n - 1);
  await page.keyboard.press('Control+z');
  await expect(rows(page)).toHaveCount(n);
  const dose = page.getByRole('textbox', { name: '啞鈴上斜臥推的份量' }).first();
  await dose.fill('5 組 × 5 下');
  await expect(dose).toHaveValue('5 組 × 5 下');
  await expect(page.getByTestId('plan-often').getByRole('listitem')).toHaveCount(9);
  expect(errors).toEqual([]);
});

test('為什麼這樣排：跟著設定改、有依據、沒有連結', async ({ page }) => {
  const errors = await openTool(page, ID);
  await radio(page, '4 天');
  await page.getByRole('button', { name: '為什麼這樣排' }).click();
  const why = page.getByTestId('plan-why');
  await expect(why).toContainText('你選一週 4 天：上半身兩天、下半身兩天');
  await expect(page.getByTestId('plan-sets').getByRole('listitem')).toHaveCount(9);
  await why.getByRole('button', { name: '依據的資料' }).click();
  await expect(page.getByTestId('plan-sources').getByRole('listitem')).toHaveCount(14);
  await expect(why.getByRole('link')).toHaveCount(0);
  await noSideScroll(page);
  await tab(page, '訓練表');
  await radio(page, '2 天');
  await tab(page, '為什麼');
  await expect(why).toContainText('你選一週 2 天：兩天都練全身');
  expect(errors).toEqual([]);
});

test('啞鈴重量：照體重、經驗、單位換', async ({ page }) => {
  const errors = await openTool(page, ID);
  await tab(page, '拿多重');
  const start = page.getByTestId('plan-start');
  const first = await start.textContent();
  await radio(page, '一年以上');
  await expect(start).not.toHaveText(first!);
  await radio(page, '磅');
  await expect(start).toContainText('lb');
  await expect(page.getByTestId('plan-pairs').getByRole('listitem').first()).toContainText('lb');
  expect(errors).toEqual([]);
});

test('紀錄：新紀錄、大約最多、刪掉、關掉再開還在', async ({ page }) => {
  const errors = await openTool(page, ID);
  await radio(page, '健身房');
  await tab(page, '紀錄');
  await page.getByTestId('plan-clip').click();
  await page.getByRole('option', { name: '槓鈴深蹲' }).click();
  await fill(page, '重量', '60');
  await fill(page, '幾下', '10');
  await page.getByRole('button', { name: '記下這一組' }).click();
  await expect(page.getByText(/^記下了：槓鈴深蹲/).first()).toBeVisible();
  await expect(page.getByTestId('plan-best')).toContainText('80 kg');
  await fill(page, '重量', '70');
  await page.getByRole('button', { name: '記下這一組' }).click();
  await expect(page.getByText(/^新紀錄！槓鈴深蹲/).first()).toBeVisible();
  await expect(page.getByTestId('plan-below')).toContainText('1 天的紀錄');
  await page.waitForTimeout(800);
  await page.reload();
  await expect(page.getByTestId('plan-history')).toContainText('70 kg × 10');
  await page.getByRole('button', { name: /^刪掉 .* 70 kg/ }).click();
  await expect(page.getByTestId('plan-history')).not.toContainText('70 kg × 10');
  /* 訓練表上寫著上次做多少 */
  await tab(page, '訓練表');
  await expect(page.getByText(/上次 60 kg × 10/).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('動作 → 加到訓練表、記一組；訓練表 → 看怎麼做', async ({ page }) => {
  const errors = await openTool(page, 'gym-motion');
  await page.waitForFunction(() => (window.__gym as { ready(): boolean } | undefined)?.ready());
  await page.getByRole('button', { name: '加到訓練表', exact: true }).click();
  await expect(page.getByText(/^槓鈴深蹲加到「第 1 天/).first()).toBeVisible();
  await page.getByRole('button', { name: '記一組', exact: true }).click();
  await expect(page.getByRole('button', { name: '記下這一組' })).toBeVisible();
  await expect(page.getByTestId('plan-clip')).toContainText('槓鈴深蹲');
  await tab(page, '訓練表');
  await expect(page.getByText('自己加的', { exact: true })).toHaveCount(1);
  await radio(page, '4 天');
  await expect(page.getByText('自己加的', { exact: true })).toHaveCount(1);
  await rows(page).nth(1).click();
  await expect(page.getByTestId('gym-steps')).toBeVisible();
  await expect(page.getByRole('heading', { name: /^怎麼做：/ })).toBeVisible();
  await page.waitForFunction(() => (window.__gym as { ready(): boolean } | undefined)?.ready());
  await expect(page.getByTestId('gym-canvas')).toHaveAttribute('data-state', 'ready');
  expect(errors).toEqual([]);
});

test('印出來的 PDF、PNG、複製成文字', async ({ page, context, browserName }) => {
  if (browserName === 'chromium')
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const errors = await openTool(page, ID);
  await tab(page, '匯出');
  await page.getByRole('textbox', { name: '標題' }).fill('一月的訓練');
  await expect(page.getByTestId('plan-pdf')).toBeEnabled();
  const pdf = await download(page, () => page.getByTestId('plan-pdf').click());
  expect(pdf.suggestedFilename()).toBe('一月的訓練.pdf');
  expect((await bytesOf(pdf)).subarray(0, 5).toString()).toBe('%PDF-');
  await page.getByRole('button', { name: '複製成文字' }).click();
  await expect(page.getByText('訓練表複製好了').first()).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(
    /^一月的訓練（一週 3 天・有啞鈴・練肌肉）\n\n【第 1 天　全身 A】\n・啞鈴高腳杯深蹲/,
  );
  expect(errors).toEqual([]);
});

test('手機寬度：不會橫向捲動', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openTool(page, ID);
  await expect(page.getByTestId('plan-day').first()).toBeVisible();
  await noSideScroll(page);
  expect(errors).toEqual([]);
});

test('槓片、練到哪裡的圖、CSV 存出去再讀回來', async ({ page }) => {
  const errors = await openTool(page, ID);
  await tab(page, '拿多重');
  await fill(page, '想要一共多重', '100');
  await expect(page.getByTestId('plan-plates')).toContainText('兩邊各掛 25、15 kg');
  await page.getByRole('button', { name: '25', exact: true }).click();
  await expect(page.getByTestId('plan-plates')).toContainText('兩邊各掛 20、20 kg');
  await expect(page.getByTestId('plan-warm').getByRole('listitem')).toHaveCount(4);
  await radio(page, '練到哪裡');
  await expect(page.getByTestId('plan-below')).toContainText(/組/);
  await radio(page, '這七天的紀錄');
  await expect(page.getByTestId('plan-below')).toContainText('這七天還沒有紀錄');
  await tab(page, '紀錄');
  await page.getByRole('button', { name: '記下這一組' }).click();
  await page.getByRole('button', { name: /搬紀錄/ }).click();
  const csv = await download(page, () => page.getByRole('button', { name: '存成 CSV' }).click());
  const body = (await bytesOf(csv)).toString('utf8');
  expect(body).toContain('日期,動作,重量（公斤）');
  const open = async (text: string) => {
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      page.getByRole('button', { name: '從 CSV 加進來' }).click(),
    ]);
    await chooser.setFiles({ name: 'log.csv', mimeType: 'text/csv', buffer: Buffer.from(text) });
  };
  await open(body);
  await expect(page.getByText('沒有新的紀錄可以加').first()).toBeVisible();
  await open(
    'Date,Exercise Name,Weight,Reps\n2026-12-01,Squat (Barbell),60,5\n2026-12-01,Nope,1,1',
  );
  await expect(page.getByText('加了 1 組紀錄').first()).toBeVisible();
  await expect(page.getByText(/認不出來.*Nope/)).toBeVisible();
  expect(errors).toEqual([]);
});
