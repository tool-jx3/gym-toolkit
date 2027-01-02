/**
 * 用關節的角度數次數（docs/menu.md 3.4）。每個動作要看哪個關節、彎到多少算一下，都從立體動作自己量出來，
 * 不用一個一個寫。純計算。
 */
import { type Clip, clipOf } from '@/motion/catalog';
import { marksOf } from '@/motion/figure';
import type { Kit } from '@/motion/library';
import { FRAME, PIVOTS } from '@/motion/library';
import { lay, sample } from '@/motion/pose';

export interface Point {
  x: number;
  y: number;
  z: number;
  /** 看得多清楚（0～1） */
  v: number;
}
const PARTS = ['shoulder', 'elbow', 'wrist', 'hip', 'knee', 'ankle'] as const;
type PartId = (typeof PARTS)[number];
type Side = 'L' | 'R';
type PointId = `${PartId}${Side}`;
export const POINTS: readonly PointId[] = PARTS.flatMap((p): PointId[] => [`${p}L`, `${p}R`]);
export type Points = Record<PointId, Point>;
/** 畫骨架要連的線 */
export const BONES: readonly (readonly [PointId, PointId])[] = [
  ['shoulderL', 'shoulderR'],
  ['hipL', 'hipR'],
  ...(['L', 'R'] as const).flatMap((s): [PointId, PointId][] => [
    [`shoulder${s}`, `elbow${s}`],
    [`elbow${s}`, `wrist${s}`],
    [`shoulder${s}`, `hip${s}`],
    [`hip${s}`, `knee${s}`],
    [`knee${s}`, `ankle${s}`],
  ]),
];

/** 哪個關節的角度：中間那一點、兩頭 */
const JOINTS = {
  knee: ['hip', 'knee', 'ankle'],
  hip: ['shoulder', 'hip', 'knee'],
  elbow: ['shoulder', 'elbow', 'wrist'],
  shoulder: ['elbow', 'shoulder', 'hip'],
} as const;
export type JointId = keyof typeof JOINTS;
export const JOINT_LABEL: Record<JointId, string> = {
  knee: '大腿、膝蓋和腳踝',
  hip: '肩膀、髖部和膝蓋',
  elbow: '肩膀、手肘和手腕',
  shoulder: '手肘、肩膀和髖部',
};
type At = Pick<Point, 'x' | 'y' | 'z'>;
/** 在 b 的夾角（度） */
function bend(a: At, b: At, c: At): number {
  const u = [a.x - b.x, a.y - b.y, a.z - b.z] as const;
  const w = [c.x - b.x, c.y - b.y, c.z - b.z] as const;
  const dot = u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
  const size = Math.hypot(...u) * Math.hypot(...w);
  return size ? (Math.acos(Math.max(-1, Math.min(1, dot / size))) * 180) / Math.PI : 180;
}
const angleOf = (p: Record<PointId, At>, joint: JointId, side: Side): number => {
  const [a, b, c] = JOINTS[joint];
  return bend(p[`${a}${side}`], p[`${b}${side}`], p[`${c}${side}`]);
};
const clearOf = (p: Points, joint: JointId, side: Side): number =>
  Math.min(...JOINTS[joint].map((k) => p[`${k}${side}`].v));

/* ---------- 看哪裡 ---------- */

export interface Plan {
  joint: JointId;
  /** 兩邊一起動（取平均），還是一次一邊（看動得多的那邊） */
  pair: boolean;
  /** 起點與最遠的角度 */
  from: number;
  to: number;
  /** 示範的一輪裡來回幾次 */
  times: number;
}
/** 至少要動這麼多度，鏡頭才看得準 */
const ENOUGH = 38;
const STEPS = 48;
/** 這一輪裡關節在哪裡 */
export function pathOf(kit: Kit): Record<PointId, At>[] {
  const good = kit.take.forms.good!;
  const open = kit.take.rig.startsWith('palm');
  return Array.from({ length: STEPS }, (_, i) =>
    marksOf(lay(sample(good, i / STEPS), FRAME, PIVOTS[kit.sex]), kit.sex, open),
  );
}
export function planOf(path: readonly Record<PointId, At>[]): Plan | null {
  let best: (Plan & { range: number }) | null = null;
  for (const joint of Object.keys(JOINTS) as JointId[]) {
    const [L, R] = (['L', 'R'] as const).map((s) => path.map((p) => angleOf(p, joint, s)));
    const range = (v: readonly number[]) => Math.max(...v) - Math.min(...v);
    const both = L!.map((v, i) => (v + R![i]!) / 2);
    const one = range(L!) >= range(R!) ? L! : R!;
    const pair = range(both) >= range(one) * 0.75;
    const line = pair ? both : one;
    /* 起點是停最久的那一頭 */
    const [lo, hi] = [Math.min(...line), Math.max(...line)];
    const from = Math.abs(line[0]! - lo) < Math.abs(line[0]! - hi) ? lo : hi;
    const to = from === lo ? hi : lo;
    const size = hi - lo;
    if (size >= ENOUGH && (!best || size > best.range))
      best = { joint, pair, from, to, times: 1, range: size };
  }
  if (!best) return null;
  const { range: _, ...plan } = best;
  /* 示範自己數一次：一輪裡來回好幾次的（踢腿…）要除掉 */
  const c = new Counter(plan);
  for (let k = 0; k < 3; k++)
    path.forEach((p, i) => {
      c.see(solid(p), (k * STEPS + i) * 0.25);
    });
  const times = Math.round(c.raw / 3);
  return times >= 1 && times <= 6 ? { ...plan, times } : null;
}
/** 每一點都看得清楚 */
export const solid = (p: Record<PointId, At>): Points =>
  Object.fromEntries(POINTS.map((k) => [k, { x: p[k].x, y: p[k].y, z: p[k].z, v: 1 }])) as Points;
const plans = new Map<string, Plan | null>();
/** 這個動作怎麼數；動得太少、不是一下一下做的是 null */
export function planFor(kit: Kit, id: string): Plan | null {
  const key = `${id}/${kit.sex}`;
  if (!plans.has(key)) plans.set(key, countable(clipOf(id)!) ? planOf(pathOf(kit)) : null);
  return plans.get(key)!;
}
/** 在水裡、騎車、划船機、一直往前走的，還有一串姿勢接起來的拜日式：不是一下一下的，數不準 */
const NOT = ['heel-and-toe-walks', 'yoga-sun-salutation'];
const countable = (c: Clip): boolean =>
  c.id === 'jumping-jack' || (c.group !== 'cardio' && !NOT.includes(c.id));

/* ---------- 數 ---------- */

/** 走到六成算到位，回到三成算一下 */
const DEEP = 0.6;
const HOME = 0.3;
/** 有在動、但沒到位 */
const TRIED = 0.38;
/** 一下至少幾秒 */
const QUICK = 0.35;

/** 一條線（一邊，或兩邊平均）的來回 */
class Line {
  count = 0;
  /** 到得不夠就回去的次數 */
  short = 0;
  private peak = 0;
  /** 先看到站回起點，才開始數：開始的時候可能正好蹲到一半 */
  private armed = false;
  private deep = false;
  private smooth = Number.NaN;
  private at = 0;
  private since = Number.NEGATIVE_INFINITY;
  /** p＝從起點走到最遠走了幾成 */
  see(p: number, t: number): void {
    const dt = Math.max(0, t - this.at);
    this.at = t;
    /* 鏡頭看到的會抖：大約 0.1 秒的平均 */
    this.smooth = Number.isNaN(this.smooth)
      ? p
      : this.smooth + (p - this.smooth) * (1 - Math.exp(-dt / 0.1));
    const v = this.smooth;
    if (this.armed) {
      this.peak = Math.max(this.peak, v);
      if (v >= DEEP) this.deep = true;
    }
    if (v > HOME) return;
    this.armed = true;
    if (this.deep && t - this.since >= QUICK) {
      this.count++;
      this.since = t;
    } else if (!this.deep && this.peak >= TRIED) this.short++;
    this.deep = false;
    this.peak = 0;
  }
}
export class Counter {
  private readonly lines = [new Line(), new Line()] as const;
  /** 現在走了幾成；看不清楚是 null */
  now: number | null = null;
  constructor(private readonly plan: Plan) {}
  /** 來回幾次（還沒除掉一輪好幾次的） */
  get raw(): number {
    return Math.max(...this.lines.map((l) => l.count));
  }
  get count(): number {
    return Math.floor(this.raw / this.plan.times);
  }
  /** 沒做到位的次數 */
  get short(): number {
    return Math.max(...this.lines.map((l) => l.short));
  }
  /** 看到一格；t 是秒。這個關節看不清楚時不數，傳回 false */
  see(p: Points, t: number): boolean {
    const { joint, pair, from, to } = this.plan;
    const part = (angle: number) => (angle - from) / (to - from);
    const sides = (['L', 'R'] as const).map((s) =>
      clearOf(p, joint, s) >= 0.5 ? part(angleOf(p, joint, s)) : null,
    );
    const seen = sides.filter((v) => v !== null);
    this.now = seen.length ? seen.reduce((a, v) => a + v, 0) / seen.length : null;
    if (this.now === null) return false;
    if (pair) this.lines[0].see(this.now, t);
    else
      sides.forEach((v, i) => {
        if (v !== null) this.lines[i]!.see(v, t);
      });
    return true;
  }
}
