/** 菜單印成一張（A4 直的）與文字。純資料，Node 也能用。 */
import type { Picture, Shape } from '@/core/vector';
import { contain, fitSize, line, path, rect, text, wrapText } from '@/core/vector/kit';
import { type Clip, clipOf } from '@/motion/catalog';
import { stepsOf } from '@/motion/howto';
import type { Thumbs } from '@/motion/useThumbs';
import { amountText, PARTS, type Part, type Step, totalOf, trained } from './build';
import { type MenuDoc, titleOf } from './model';
import { KIND_LABEL, PART_LABEL } from './strings';

export const A4 = { width: 210, height: 297 };
const W = 1240;
const H = 1754;
const M = 60;
const INK = '#1f2430';
const SOFT = '#5c6475';
const RULE = '#d5d9e2';
const HEAD: Record<Part, string> = { warm: '#b4540a', main: '#1f2430', cool: '#1d6f5c' };

export const minutesOf = (steps: readonly Step[]): number =>
  Math.max(1, Math.round(totalOf(steps) / 60));
export const restText = (s: Step): string => (s.sets > 1 ? `，休息 ${s.rest} 秒` : '');

function cell(
  s: Step,
  c: Clip,
  how: boolean,
  thumbs: Thumbs,
  [x, y, w, h]: readonly [number, number, number, number],
): Shape[] {
  const pad = Math.min(10, h * 0.08);
  const th = h - pad * 2;
  const tw = Math.min(th * 1.35, w * 0.28, 190);
  const img = thumbs.get(c.id);
  const left = x + tw + 16;
  const boxes = Math.min(6, s.sets);
  const box = Math.min(24, h * 0.3);
  const room = w - tw - 16 - boxes * (box + 6) - 8;
  const big = Math.min(25, h * 0.3);
  const small = Math.min(18, h * 0.24);
  const dose = `${amountText(s)}${restText(s)}`;
  const lineH = 24;
  /* 名稱、份量之下還放得下幾行 */
  const fits = how ? Math.max(0, Math.floor((th - big - small - 14) / lineH)) : 0;
  const words = wrapText(stepsOf(c).join(''), 17, w - tw - 16, Math.min(fits, 5));
  const tall = big + 8 + small + (words.length ? 8 + words.length * lineH : 0);
  const top = y + (h - tall) / 2;
  return [
    rect(x, y + pad, tw, th, { fill: '#eef1f6', radius: 8 }),
    ...(img ? [contain(img, x, y + pad, tw, th)] : []),
    text(c.name, left, top + big * 0.5, fitSize(c.name, big, room, 11), {
      fill: INK,
      weight: 700,
    }),
    text(dose, left, top + big + 8 + small * 0.5, fitSize(dose, small, room, 10), { fill: SOFT }),
    ...words.map((t, i) =>
      text(t, left, top + big + small + 16 + lineH * (i + 0.5), 17, { fill: INK }),
    ),
    ...Array.from({ length: boxes }, (_, i) =>
      rect(x + w - (boxes - i) * (box + 6) + 6, top, box, box, {
        stroke: '#8a92a3',
        width: 2,
        radius: 4,
      }),
    ),
    line(x, y + h, x + w, y + h, { stroke: RULE, width: 1 }),
  ];
}
export function menuPicture(
  d: Pick<MenuDoc, 'title' | 'setup' | 'steps' | 'how'>,
  thumbs: Thumbs = new Map(),
): Picture {
  const title = titleOf(d);
  const parts = PARTS.map((p) => ({ p, list: d.steps.filter((s) => s.part === p) })).filter(
    (v) => v.list.length,
  );
  const about = `${KIND_LABEL[d.setup.kind]}・${d.steps.length} 個動作・大約 ${minutesOf(d.steps)} 分鐘`;
  const items: Shape[] = [
    text(title, M, 84, fitSize(title, 46, 620, 24), { fill: INK, weight: 800 }),
    text(about, W - M, 86, 24, { fill: SOFT, anchor: 'end' }),
  ];
  const cols = d.steps.length > 9 ? 2 : 1;
  const gap = 32;
  const cw = (W - M * 2 - gap * (cols - 1)) / cols;
  const top = 130;
  const bottom = H - 90;
  const bar = 40;
  const space = 16;
  const rows = parts.reduce((a, v) => a + Math.ceil(v.list.length / cols), 0);
  const rh = Math.min(190, (bottom - top - parts.length * (bar + space)) / Math.max(1, rows));
  let y = top;
  for (const { p, list } of parts) {
    /* 只有一段的（瑜珈…）不用標題 */
    if (parts.length > 1 || p !== 'main') {
      items.push(
        path(`M${M} ${y}H${W - M}V${y + bar}H${M}Z`, { fill: HEAD[p] }),
        text(`${PART_LABEL[p]}　大約 ${minutesOf(list)} 分鐘`, M + 16, y + bar / 2, 22, {
          fill: '#ffffff',
          weight: 700,
        }),
      );
      y += bar;
    }
    /* 由上往下讀，左邊一排做完再做右邊 */
    const per = Math.ceil(list.length / cols);
    list.forEach((s, i) => {
      const c = clipOf(s.clip);
      if (c)
        items.push(
          ...cell(s, c, d.how, thumbs, [
            M + Math.floor(i / per) * (cw + gap),
            y + (i % per) * rh,
            cw,
            rh,
          ]),
        );
    });
    y += per * rh + space;
  }
  if (!d.steps.length) items.push(text('還沒有動作', M, 200, 28, { fill: SOFT }));
  const foot =
    '一般人的參考，不是教練或醫師的建議。會痛就停；受過傷、懷孕或很久沒動，先請教專業的人。';
  items.push(text(foot, M, H - 44, fitSize(foot, 19, W - M * 2, 12), { fill: SOFT }));
  return { width: W, height: H, background: '#ffffff', items };
}
export function menuText(d: Pick<MenuDoc, 'title' | 'setup' | 'steps' | 'how'>): string {
  const names = trained(d.steps);
  return [
    `${titleOf(d)}（${KIND_LABEL[d.setup.kind]}・大約 ${minutesOf(d.steps)} 分鐘）${
      names.length
        ? `\n${d.setup.kind === 'massage' ? '按到' : '主要練到'}：${names.join('、')}`
        : ''
    }`,
    ...PARTS.flatMap((p) => {
      const list = d.steps.filter((s) => s.part === p);
      if (!list.length) return [];
      return [
        [
          `【${PART_LABEL[p]}】`,
          ...list.map((s) => {
            const c = clipOf(s.clip)!;
            return `・${c.name}　${amountText(s)}${restText(s)}${d.how ? `\n　${stepsOf(c).join('')}` : ''}`;
          }),
        ].join('\n'),
      ];
    }),
  ].join('\n\n');
}
