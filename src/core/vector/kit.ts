/**
 * 畫向量圖的小零件：常用圖元的簡寫、字縮到放得下、平滑的封閉曲線、
 * 影子與紙的底。純資料，Node 也能用。
 */
import { createRandom, type Random } from '@/core/timeline/random';
import { estimateTextWidth, num, type Paint, type Shape } from './index';

type TextShape = Extract<Shape, { type: 'text' }>;

export const path = (d: string, p: Paint): Shape => ({ type: 'path', d, ...p });
export const line = (x1: number, y1: number, x2: number, y2: number, p: Paint): Shape =>
  path(`M${num(x1)} ${num(y1)}L${num(x2)} ${num(y2)}`, p);
export const rect = (
  x: number,
  y: number,
  w: number,
  h: number,
  p: Paint & { radius?: number },
): Shape => ({ type: 'rect', x, y, w, h, ...p });
export const circle = (x: number, y: number, r: number, p: Paint): Shape => ({
  type: 'circle',
  x,
  y,
  r,
  ...p,
});
export const text = (
  t: string,
  x: number,
  y: number,
  size: number,
  p: Partial<Omit<TextShape, 'type' | 'x' | 'y' | 'text' | 'size'>> = {},
): Shape => ({ type: 'text', text: t, x, y, size, ...p });

/** 字太長時縮小到放得下（估計寬度；不小於 min） */
export const fitSize = (t: string, size: number, maxWidth: number, min = 6): number => {
  const w = estimateTextWidth(t, size);
  return w <= maxWidth ? size : Math.max(min, (size * maxWidth) / w);
};
export { createRandom, num, type Random };
export interface Bitmap {
  source: CanvasImageSource;
  width: number;
  height: number;
}
/** 圖放進格子裡，不裁切 */
export function contain(img: Bitmap, x: number, y: number, w: number, h: number): Shape {
  const k = Math.min(w / img.width, h / img.height);
  const [iw, ih] = [img.width * k, img.height * k];
  return {
    type: 'image',
    source: img.source,
    x: x + (w - iw) / 2,
    y: y + (h - ih) / 2,
    w: iw,
    h: ih,
  };
}
/** 不可以放在一行開頭的標點 */
const TAIL = /^[，。、；：！？）」』…～]/;
/** 照寬度換行，最多幾行；放不下的結尾是「…」 */
export function wrapText(t: string, size: number, width: number, max: number): string[] {
  const lines: string[] = [];
  let rest = t;
  while (rest && lines.length < max) {
    let n = rest.length;
    while (n > 1 && estimateTextWidth(rest.slice(0, n), size) > width) n--;
    while (n > 1 && n < rest.length && TAIL.test(rest.slice(n))) n--;
    lines.push(rest.slice(0, n));
    rest = rest.slice(n);
  }
  if (rest && lines.length) lines.push(`${lines.pop()!.slice(0, -1)}…`);
  return lines;
}
