/** 練到哪裡（規格 3.7）：訓練表或這七天的紀錄，每塊肌肉大約幾組，畫成正面與背面的人體圖。純計算。 */
import type { Picture, Shape } from '@/core/vector';
import { type Bitmap, contain, fitSize, rect, text } from '@/core/vector/kit';
import { clipOf, MUSCLES } from '@/motion/catalog';
import type { PlanDoc } from './model';
import { doseOf } from './program';

/** 看一週的訓練表，還是這七天記下來的 */
export const HEATS = ['plan', 'log'] as const;
export type Heat = (typeof HEATS)[number];
/** 一週到幾組就塗到最深：一般建議大肌群一週 10 組上下 */
export const FULL = 12;

/** 每塊肌肉大約幾組：一個動作最用力的那塊算一整組，其他的照比例；太少的（不到四分之一）不算 */
export function setsPer(list: readonly { clip: string; sets: number }[]): number[] {
  const out = MUSCLES.map(() => 0);
  for (const { clip, sets } of list) {
    const c = clipOf(clip);
    const top = c?.muscles[0]?.[1] ?? 0;
    /* 按摩不是在練 */
    if (!c || !top || c.group === 'massage') continue;
    for (const [m, share] of c.muscles) if (share / top >= 0.25) out[m]! += (share / top) * sets;
  }
  return out.map((v) => Math.round(v * 2) / 2);
}
export function heatOf(d: PlanDoc, from: Heat, today: string): number[] {
  if (from === 'plan')
    return setsPer(
      d.plan.flatMap((p) =>
        p.items.map((x) => ({ clip: x.clip, sets: doseOf(clipOf(x.clip)!, d.goal).sets })),
      ),
    );
  const start = new Date(Date.parse(`${today}T00:00:00Z`) - 6 * 86_400_000)
    .toISOString()
    .slice(0, 10);
  return setsPer(
    d.log.filter((e) => e.date >= start && e.date <= today).map((e) => ({ clip: e.clip, sets: 1 })),
  );
}
/** 身體上的顏色：第幾塊、多深 */
export const tintOf = (sets: readonly number[]): [number, number][] =>
  sets.flatMap((v, i): [number, number][] => (v > 0 ? [[i, Math.min(1, v / FULL)]] : []));

const W = 1200;
const H = 860;
const INK = '#1f2430';
const SOFT = '#5c6475';
export const BODY = { width: 330, height: 640 };
export function heatPicture(
  sets: readonly number[],
  from: Heat,
  bodies: readonly Bitmap[] = [],
  color = '#ff5a4e',
): Picture {
  const title = from === 'plan' ? '照訓練表，一週練到哪裡' : '這七天練到哪裡';
  const items: Shape[] = [
    text(title, 60, 66, 40, { fill: INK, weight: 800 }),
    text(`越紅練得越多；每塊肌肉大約幾組，${FULL} 組以上最紅`, 60, 112, 22, { fill: SOFT }),
  ];
  ['正面', '背面'].forEach((name, i) => {
    const x = 50 + i * 345;
    const img = bodies[i];
    if (img) items.push(contain(img, x, 145, BODY.width, BODY.height));
    items.push(
      text(name, x + BODY.width / 2, 812, 22, { fill: SOFT, anchor: 'middle', weight: 700 }),
    );
  });
  const list = sets.map((v, i) => [MUSCLES[i]!, v] as const).sort((a, b) => b[1] - a[1]);
  const left = 760;
  const bar = { x: left + 130, w: 210 };
  const top = Math.max(FULL, ...sets);
  const rh = 690 / list.length;
  list.forEach(([name, v], i) => {
    const y = 140 + rh * (i + 0.5);
    items.push(
      text(name, left, y, fitSize(name, 20, 124), { fill: v ? INK : SOFT }),
      rect(bar.x, y - 7, bar.w, 14, { fill: '#eef1f6', radius: 4 }),
      ...(v
        ? [rect(bar.x, y - 7, Math.max(6, (v / top) * bar.w), 14, { fill: color, radius: 4 })]
        : []),
      text(v ? `${v} 組` : '沒有', W - 40, y, 18, { fill: v ? INK : SOFT, anchor: 'end' }),
    );
  });
  return { width: W, height: H, background: '#ffffff', items };
}
