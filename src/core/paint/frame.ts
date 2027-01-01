/** 圖的比例與大小 */
export const ASPECTS = ['1:1', '3:4', '2:3', '9:16', '4:3', '3:2', '16:9'] as const;
export type Aspect = (typeof ASPECTS)[number];
export const aspectOf = (a: Aspect): number => {
  const [w, h] = a.split(':').map(Number);
  return w! / h!;
};
/** long＝長邊 */
export function frameSize(d: { aspect: Aspect; long: number }): { width: number; height: number } {
  const a = aspectOf(d.aspect);
  /* 8 的倍數：畫圖 AI 的尺寸多半要求這樣 */
  const round = (v: number) => Math.max(8, Math.round(v / 8) * 8);
  return a >= 1
    ? { width: round(d.long), height: round(d.long / a) }
    : { width: round(d.long * a), height: round(d.long) };
}
