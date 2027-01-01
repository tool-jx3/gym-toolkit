/**
 * 跟著做（docs/menu.md 3.3）：把菜單攤成一段一段（準備、做、換邊、休息），時間到了往下走。純計算。
 */
import { SHIFT, type Step, sidesOf, TURN, workOf } from './build';

export interface Beat {
  /** 第幾列 */
  step: number;
  /** 第幾組（從 0 開始） */
  set: number;
  /** 單邊的動作：先做的那一邊、換邊之後 */
  side: 0 | 1;
  kind: 'ready' | 'work' | 'turn' | 'rest';
  seconds: number;
}
export function beatsOf(steps: readonly Step[]): Beat[] {
  const out: Beat[] = [];
  steps.forEach((s, step) => {
    const add = (kind: Beat['kind'], seconds: number, set = 0, side: 0 | 1 = 0) =>
      out.push({ step, set, side, kind, seconds });
    /* 上一個動作做完要休息多久，就在準備的時候休息 */
    add('ready', step ? Math.max(SHIFT, steps[step - 1]!.rest) : SHIFT);
    for (let set = 0; set < s.sets; set++) {
      if (set) add('rest', Math.max(TURN, s.rest), set);
      add('work', workOf(s), set);
      if (sidesOf(s) > 1) {
        add('turn', TURN, set, 1);
        add('work', workOf(s), set, 1);
      }
    }
  });
  return out;
}
export interface Run {
  /** 第幾段；等於段數＝全部做完 */
  at: number;
  /** 這一段過了幾秒 */
  t: number;
  /** 這一段多給幾秒 */
  extra: number;
  /** 每一列做完幾組 */
  sets: number[];
  /** 一共動了幾秒（暫停不算） */
  spent: number;
}
export const startRun = (steps: readonly Step[]): Run => ({
  at: 0,
  t: 0,
  extra: 0,
  sets: steps.map(() => 0),
  spent: 0,
});
/** 這一段時間到了還要等人按「做完了」 */
export const waits = (b: Beat, steps: readonly Step[], auto: boolean): boolean =>
  b.kind === 'work' && !auto && steps[b.step]!.by === 'reps';

/** 往下一段；正在做的算做完 */
export function next(run: Run, beats: readonly Beat[], steps: readonly Step[]): Run {
  const b = beats[run.at];
  if (!b) return run;
  const sets = [...run.sets];
  if (b.kind === 'work' && b.side === sidesOf(steps[b.step]!) - 1) sets[b.step]!++;
  return { ...run, at: run.at + 1, t: 0, extra: 0, sets };
}
/** 回到上一次要做的地方；這一段已經過了三秒就從這一段的開頭 */
export function back(run: Run, beats: readonly Beat[], steps: readonly Step[]): Run {
  if (run.t > 3) return { ...run, t: 0, extra: 0 };
  let at = run.at - 1;
  while (at > 0 && beats[at]!.kind !== 'work') at--;
  at = Math.max(0, at);
  const b = beats[at]!;
  const sets = [...run.sets];
  if (b.kind === 'work' && b.side === sidesOf(steps[b.step]!) - 1)
    sets[b.step] = Math.max(0, sets[b.step]! - 1);
  return { ...run, at, t: 0, extra: 0, sets };
}
/** 跳到某一列的準備；這一列沒做完的不算 */
export function jump(run: Run, beats: readonly Beat[], step: number): Run {
  const at = beats.findIndex((b) => b.step === step);
  return { ...run, at: at < 0 ? beats.length : at, t: 0, extra: 0 };
}
/** 過了 dt 秒 */
export function tick(
  run: Run,
  beats: readonly Beat[],
  steps: readonly Step[],
  dt: number,
  auto: boolean,
): Run {
  const b = beats[run.at];
  if (!b) return run;
  const t = run.t + dt;
  const spent = run.spent + dt;
  if (t < b.seconds + run.extra || waits(b, steps, auto)) return { ...run, t, spent };
  return { ...next(run, beats, steps), spent };
}
/** 還剩幾秒（照份量算） */
export const leftOf = (run: Run, beats: readonly Beat[]): number =>
  beats.slice(run.at).reduce((a, b) => a + b.seconds, 0) +
  run.extra -
  Math.min(run.t, beats[run.at]?.seconds ?? 0);
