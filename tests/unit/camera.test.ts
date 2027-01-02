/** 用鏡頭數次數：從立體動作量出要看的關節，再拿同一個動作當作鏡頭看到的人來數。說明 docs/menu.md 3.4 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Counter, type Points, pathOf, planFor, planOf, solid } from '@/camera/counter';
import { FOCUS, KINDS, stepFor } from '@/menu/build';
import { CLIPS, clipOf } from '@/motion/catalog';
import { type Kit, LIST, packOf, takeIn } from '@/motion/library';
import { KITS, POOLS, SLOTS } from '@/plan/program';

const at = new Map(LIST.clips.map((c, i) => [c.id, i]));
function kitFor(id: string): Kit {
  const i = at.get(id)!;
  const pack = readFileSync(new URL(`../../src/motion/data/${packOf(i)}`, import.meta.url));
  return { sex: 'male', take: takeIn(new Uint8Array(pack), i, 'male') } as Kit;
}
const plan = (id: string) => planFor(kitFor(id), id);
/** 做幾輪；每輪幾秒、畫面抖多少、只做到幾成 */
function perform(id: string, rounds: number, { beat = 3, shake = 0, hide = '' } = {}): Counter {
  const path = pathOf(kitFor(id));
  const c = new Counter(planOf(path)!);
  let seed = 7;
  const noise = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647 - 0.5) * shake;
  };
  const frames = Math.round(rounds * beat * 15);
  for (let f = 0; f <= frames + 8; f++) {
    const p = Math.min(f, frames) / 15 / beat;
    const pts = solid(path[Math.floor((p % 1) * path.length)]!) as Points;
    for (const [k, v] of Object.entries(pts)) {
      v.x += noise();
      v.y += noise();
      v.z += noise() * 2;
      if (hide && k.endsWith(hide)) v.v = 0.1;
    }
    c.see(pts, f / 15);
  }
  return c;
}

describe('用鏡頭數次數', () => {
  it('看對地方：深蹲看膝蓋、彎舉看手肘、開合跳看肩膀', () => {
    expect(plan('bodyweight-squat')?.joint).toMatch(/knee|hip/);
    expect(plan('push-up')?.joint).toBe('elbow');
    expect(plan('dumbbell-curl')?.joint).toBe('elbow');
    expect(plan('jumping-jack')?.joint).toBe('shoulder');
    /* 幾乎不動的數不了 */
    expect(plan('front-plank-on-elbows')).toBeNull();
  });
  it('常用的動作做幾下就數幾下，抖動、只看到一邊也一樣', () => {
    for (const id of ['bodyweight-squat', 'push-up', 'dumbbell-curl', 'jumping-jack', 'crunches']) {
      if (!plan(id)) continue;
      expect(perform(id, 6).count, id).toBe(6);
      expect(perform(id, 6, { shake: 5 }).count, `${id} 抖`).toBe(6);
      expect(perform(id, 4, { hide: 'R' }).count, `${id} 一邊`).toBe(4);
      expect(perform(id, 5, { beat: 1.6 }).count, `${id} 快`).toBe(5);
    }
  });
  it('看不到關節就不數，也說得出來', () => {
    const c = new Counter(plan('bodyweight-squat')!);
    const p = solid(pathOf(kitFor('bodyweight-squat'))[0]!);
    for (const v of Object.values(p)) v.v = 0.2;
    expect(c.see(p, 0)).toBe(false);
    expect(c.now).toBeNull();
  });
  it('菜單會排到的動作，數得了的都數得對', () => {
    const ids = new Set([
      ...SLOTS.flatMap((s) => KITS.flatMap((k) => [...POOLS[s][k]])),
      ...KINDS.flatMap((k) =>
        FOCUS[k].flatMap((f) => ('flow' in f ? f.flow.map(([id]) => id) : [])),
      ),
    ]);
    let can = 0;
    let all = 0;
    const wrong: string[] = [];
    for (const id of ids) {
      let n = 0;
      if (stepFor(id, 'main', 'muscle', 'lift', () => String(n++)).by !== 'reps') continue;
      all++;
      if (!plan(id)) continue;
      can++;
      const got = perform(id, 4, { shake: 3 }).count;
      if (got !== 4) wrong.push(`${id} ${got}`);
    }
    expect(wrong).toEqual([]);
    expect(can / all).toBeGreaterThan(0.7);
    expect(CLIPS.length).toBe(at.size);
    expect(clipOf('push-up')).toBeDefined();
  });
});
