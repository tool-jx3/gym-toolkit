/** 由字串得到穩定的 32 位元整數種子（FNV-1a） */
export function seedOf(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h | 0;
}

export interface Random {
  /** [0, 1) */
  next(): number;
  /** [min, max) */
  range(min: number, max: number): number;
  /** [min, max] 的整數 */
  int(min: number, max: number): number;
  /** [-1, 1) */
  signed(): number;
  pick<T>(items: readonly T[]): T;
}

/** 有狀態的決定性亂數產生器（mulberry32）。種子可以是字串或數字。 */
export function createRandom(seed: string | number): Random {
  let s = (typeof seed === 'string' ? seedOf(seed) : seed | 0) >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (min, max) => min + (max - min) * next(),
    int: (min, max) => Math.floor(min + (max - min + 1) * next()),
    signed: () => next() * 2 - 1,
    pick: (items) => items[Math.floor(next() * items.length)],
  };
}
