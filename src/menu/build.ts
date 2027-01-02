/**
 * 排一份菜單（docs/menu.md 3.1）：暖身 → 主要的動作 → 收操伸展，剛好排滿想練的時間。
 * 順序是本站照一般常識排的，份量對照過公開的指引（docs/motion.md 3.14），沒有請教練看過。純計算。
 */
import { CLIPS, type Clip, clipOf, MUSCLES, trains } from '@/motion/catalog';
import { isHold, isTimed, needsOf, oneSide } from '@/motion/howto';
import { amountOf, STRETCH, WARM } from '@/motion/routine';
import {
  BIG,
  doseOf,
  type Goal,
  type KitId,
  loaded,
  POOLS,
  type Slot,
  slotOf,
} from '@/plan/program';

export const KINDS = ['lift', 'yoga', 'pilates', 'stretch', 'gentle', 'massage'] as const;
export type Kind = (typeof KINDS)[number];
export const PARTS = ['warm', 'main', 'cool'] as const;
export type Part = (typeof PARTS)[number];
export const MINUTES = [10, 15, 20, 30, 45, 60] as const;
export const MAX_STEPS = 40;

/** 菜單上的一列 */
export interface Step {
  id: string;
  clip: string;
  part: Part;
  sets: number;
  /** 照次數做，還是照秒數做；單邊的動作是每邊的 */
  by: 'reps' | 'time';
  n: number;
  /** 組與組之間、做完到下一個之前休息幾秒 */
  rest: number;
  /** 自己加的：重排時留著 */
  pick: boolean;
}
export interface Setup {
  kind: Kind;
  focus: string;
  minutes: number;
  kit: KitId;
  goal: Goal;
  /** 最難到哪裡：LEVELS 的編號 */
  level: number;
  warm: boolean;
  cool: boolean;
  /** 收操再加一、兩個按摩 */
  soft: boolean;
  /** 換一批動作 */
  turn: number;
}

/* ---------- 練哪裡 ---------- */

/** 動作與重要的程度（1 最重要，時間不夠先拿掉數字大的）；照這個順序做 */
type Flow = readonly (readonly [id: string, rank: number])[];
type Focus = { id: string; name: string } & ({ slots: readonly Slot[] } | { flow: Flow });
export const FOCUS: Record<Kind, readonly Focus[]> = {
  lift: [
    {
      id: 'full',
      name: '全身',
      slots: ['squat', 'chest', 'row', 'hinge', 'press', 'core', 'pull', 'lunge', 'waist', 'glute'],
    },
    {
      id: 'upper',
      name: '上半身',
      slots: ['chest', 'row', 'press', 'pull', 'side', 'triceps', 'biceps', 'rear', 'chest2'],
    },
    {
      id: 'lower',
      name: '下半身',
      slots: ['squat', 'hinge', 'lunge', 'glute', 'quad', 'calf', 'core'],
    },
    { id: 'arms', name: '手臂與肩膀', slots: ['press', 'biceps', 'triceps', 'side', 'rear'] },
    {
      id: 'belly',
      name: '肚子',
      flow: [
        ['front-plank-on-elbows', 1],
        ['dead-bug', 1],
        ['bicycle-crunches', 2],
        ['elbow-side-plank', 1],
        ['reverse-crunch', 2],
        ['bird-dog', 3],
        ['mountain-climber', 3],
        ['bodyweight-russian-twist', 4],
        ['crunches', 5],
        ['hollow-body-hold', 5],
      ],
    },
  ],
  yoga: [
    {
      id: 'full',
      name: '全身',
      flow: [
        ['yoga-easy-seat', 3],
        ['cat-camel', 2],
        ['yoga-child', 4],
        ['yoga-downward-dog', 1],
        ['yoga-sun-salutation', 2],
        ['yoga-chair', 5],
        ['yoga-warrior-one', 2],
        ['yoga-warrior-two', 1],
        ['yoga-reverse-warrior', 5],
        ['yoga-side-angle', 6],
        ['yoga-triangle', 3],
        ['yoga-tree', 3],
        ['yoga-garland', 7],
        ['yoga-low-lunge', 4],
        ['yoga-cobra', 4],
        ['yoga-pigeon', 5],
        ['yoga-boat', 7],
        ['yoga-bridge', 4],
        ['yoga-seated-fold', 3],
        ['yoga-seated-twist', 6],
        ['yoga-supine-twist', 2],
        ['yoga-corpse', 1],
      ],
    },
    {
      id: 'power',
      name: '力量與平衡',
      flow: [
        ['yoga-sun-salutation', 1],
        ['yoga-chair', 2],
        ['yoga-crescent-lunge', 3],
        ['yoga-warrior-one', 4],
        ['yoga-warrior-two', 1],
        ['yoga-side-angle', 3],
        ['yoga-half-moon', 4],
        ['yoga-tree', 1],
        ['yoga-dancer', 3],
        ['yoga-chaturanga', 4],
        ['yoga-downward-dog', 2],
        ['yoga-locust', 2],
        ['yoga-bow', 6],
        ['yoga-boat', 2],
        ['yoga-bridge', 5],
        ['yoga-child', 3],
        ['yoga-supine-twist', 4],
        ['yoga-corpse', 1],
      ],
    },
    {
      id: 'neck',
      name: '肩頸與背',
      flow: [
        ['yoga-easy-seat', 2],
        ['stretch-cross-body-arm', 3],
        ['stretch-overhead-triceps', 5],
        ['stretch-seated-side', 3],
        ['cat-camel', 1],
        ['yoga-thread-needle', 1],
        ['yoga-puppy', 1],
        ['yoga-downward-dog', 4],
        ['yoga-sphinx', 2],
        ['yoga-cobra', 4],
        ['yoga-child', 2],
        ['stretch-seated-neck-shoulder', 4],
        ['yoga-supine-twist', 3],
        ['yoga-corpse', 2],
      ],
    },
    {
      id: 'hips',
      name: '髖部與腿',
      flow: [
        ['cat-camel', 3],
        ['yoga-downward-dog', 2],
        ['yoga-low-lunge', 1],
        ['yoga-lizard', 4],
        ['yoga-wide-fold', 5],
        ['yoga-garland', 3],
        ['yoga-pigeon', 1],
        ['yoga-butterfly', 1],
        ['yoga-head-to-knee', 2],
        ['yoga-happy-baby', 2],
        ['yoga-legs-up-wall', 6],
        ['yoga-corpse', 3],
      ],
    },
    {
      id: 'sleep',
      name: '睡前放鬆',
      flow: [
        ['yoga-easy-seat', 2],
        ['cat-camel', 2],
        ['yoga-child', 1],
        ['yoga-thread-needle', 4],
        ['yoga-butterfly', 3],
        ['yoga-seated-fold', 3],
        ['stretch-knees-to-chest', 2],
        ['yoga-happy-baby', 4],
        ['yoga-supine-twist', 1],
        ['yoga-legs-up-wall', 3],
        ['yoga-corpse', 1],
      ],
    },
  ],
  pilates: [
    {
      id: 'full',
      name: '全身',
      flow: [
        ['pilates-roll-down', 3],
        ['pilates-pelvic-curl', 2],
        ['pilates-hundred', 1],
        ['pilates-roll-up', 2],
        ['pilates-leg-circles', 4],
        ['pilates-rolling-ball', 5],
        ['pilates-single-leg-stretch', 1],
        ['pilates-double-leg-stretch', 3],
        ['pilates-spine-stretch', 2],
        ['pilates-saw', 5],
        ['pilates-swan', 2],
        ['pilates-single-leg-kick', 6],
        ['pilates-shoulder-bridge', 4],
        ['pilates-side-kick', 3],
        ['pilates-teaser', 6],
        ['pilates-swimming', 1],
        ['pilates-leg-pull-front', 5],
        ['pilates-mermaid', 4],
      ],
    },
    {
      id: 'belly',
      name: '肚子',
      flow: [
        ['pilates-toe-taps', 1],
        ['pilates-hundred', 1],
        ['pilates-roll-up', 2],
        ['pilates-single-leg-stretch', 1],
        ['pilates-double-leg-stretch', 2],
        ['pilates-scissors', 3],
        ['pilates-lower-lift', 4],
        ['pilates-criss-cross', 2],
        ['pilates-teaser', 5],
        ['pilates-leg-pull-front', 4],
        ['pilates-spine-stretch', 3],
      ],
    },
    {
      id: 'hips',
      name: '臀與腿',
      flow: [
        ['pilates-pelvic-curl', 1],
        ['pilates-shoulder-bridge', 2],
        ['pilates-leg-circles', 2],
        ['pilates-side-leg-lift', 1],
        ['pilates-side-kick', 1],
        ['pilates-single-leg-kick', 3],
        ['pilates-swimming', 3],
        ['pilates-leg-pull-back', 5],
        ['pilates-mermaid', 4],
      ],
    },
    {
      id: 'back',
      name: '背與姿勢',
      flow: [
        ['pilates-roll-down', 2],
        ['cat-camel', 2],
        ['pilates-spine-twist', 2],
        ['pilates-spine-stretch', 1],
        ['pilates-saw', 3],
        ['pilates-swan', 1],
        ['pilates-swimming', 1],
        ['pilates-rolling-ball', 4],
        ['pilates-mermaid', 2],
        ['bird-dog', 3],
      ],
    },
  ],
  stretch: [
    {
      id: 'full',
      name: '全身',
      flow: [
        ['stretch-side-bend', 2],
        ['stretch-chest-opener', 1],
        ['stretch-cross-body-arm', 2],
        ['stretch-overhead-triceps', 4],
        ['stretch-standing-quad', 1],
        ['stretch-calf-lunge', 2],
        ['stretch-hamstring-heel', 1],
        ['yoga-low-lunge', 3],
        ['yoga-child', 2],
        ['yoga-butterfly', 3],
        ['stretch-straddle', 5],
        ['stretch-figure-four', 2],
        ['stretch-knees-to-chest', 3],
        ['yoga-supine-twist', 2],
      ],
    },
    {
      id: 'office',
      name: '久坐、肩頸',
      flow: [
        ['seated-lateral-neck-flexion-hold', 1],
        ['seated-chin-tuck-neck-retraction', 2],
        ['stretch-cross-body-arm', 1],
        ['stretch-overhead-triceps', 2],
        ['stretch-chest-opener', 1],
        ['stretch-side-bend', 2],
        ['seated-wrist-extensor-stretch', 3],
        ['seated-wrist-flexor-stretch', 3],
        ['stretch-hamstring-heel', 3],
        ['stretch-seated-neck-shoulder', 4],
      ],
    },
    {
      id: 'back',
      name: '腰與背',
      flow: [
        ['cat-camel', 1],
        ['yoga-child', 1],
        ['yoga-thread-needle', 2],
        ['yoga-sphinx', 2],
        ['stretch-knee-to-chest', 2],
        ['stretch-knees-to-chest', 1],
        ['stretch-figure-four', 2],
        ['yoga-supine-twist', 1],
        ['stretch-seated-side', 3],
      ],
    },
    {
      id: 'legs',
      name: '腿（跑步、走路之後）',
      flow: [
        ['stretch-calf-lunge', 1],
        ['stretch-standing-quad', 1],
        ['stretch-hamstring-heel', 1],
        ['yoga-low-lunge', 2],
        ['adductor-groin-stretch', 4],
        ['yoga-pigeon', 3],
        ['stretch-figure-four', 1],
        ['stretch-supine-hamstring', 2],
        ['yoga-butterfly', 3],
        ['yoga-legs-up-wall', 4],
      ],
    },
  ],
  gentle: [
    {
      id: 'full',
      name: '全身',
      flow: [
        ['gentle-neck-turn', 2],
        ['gentle-chair-chest', 2],
        ['gentle-chair-twist', 3],
        ['gentle-chair-march', 1],
        ['gentle-knee-straighten', 2],
        ['gentle-chair-ankle', 4],
        ['gentle-sit-to-stand', 1],
        ['gentle-mini-squat', 3],
        ['gentle-calf-raise', 1],
        ['gentle-side-leg', 1],
        ['gentle-back-leg', 2],
        ['gentle-wall-push', 1],
        ['gentle-one-leg', 2],
        ['gentle-heel-toe', 3],
        ['gentle-side-step', 4],
        ['gentle-chair-hamstring', 3],
      ],
    },
    {
      id: 'seat',
      name: '坐著做',
      flow: [
        ['seated-shoulder-rolls-scapular-retraction', 3],
        ['gentle-neck-turn', 1],
        ['seated-lateral-neck-flexion-hold', 3],
        ['gentle-chair-chest', 1],
        ['gentle-chair-twist', 1],
        ['gentle-chair-march', 1],
        ['gentle-knee-straighten', 2],
        ['gentle-chair-ankle', 2],
        ['gentle-sit-to-stand', 2],
        ['gentle-chair-hamstring', 2],
      ],
    },
    {
      id: 'balance',
      name: '腿力與平衡',
      flow: [
        ['gentle-chair-march', 3],
        ['gentle-sit-to-stand', 1],
        ['gentle-mini-squat', 3],
        ['gentle-calf-raise', 1],
        ['gentle-side-leg', 2],
        ['gentle-back-leg', 2],
        ['gentle-one-leg', 1],
        ['gentle-heel-toe', 1],
        ['gentle-side-step', 2],
        ['heel-and-toe-walks', 4],
        ['gentle-chair-hamstring', 4],
      ],
    },
    {
      id: 'back',
      name: '腰',
      flow: [
        ['gentle-pelvic-rock', 1],
        ['cat-camel', 1],
        ['yoga-child', 1],
        ['stretch-knee-to-chest', 1],
        ['stretch-knees-to-chest', 3],
        ['glute-bridge', 2],
        ['bird-dog', 3],
        ['gentle-back-leg', 3],
        ['gentle-chair-twist', 2],
        ['gentle-chair-hamstring', 3],
      ],
    },
    {
      id: 'knee',
      name: '膝蓋',
      flow: [
        ['gentle-knee-straighten', 1],
        ['gentle-chair-hamstring', 1],
        ['gentle-sit-to-stand', 1],
        ['gentle-mini-squat', 2],
        ['gentle-calf-raise', 2],
        ['gentle-side-leg', 2],
        ['gentle-back-leg', 3],
        ['glute-bridge', 3],
        ['gentle-one-leg', 3],
        ['stretch-calf-lunge', 2],
        ['stretch-standing-quad', 3],
      ],
    },
  ],
  massage: [
    {
      id: 'full',
      name: '全身',
      flow: [
        ['massage-neck-base', 2],
        ['massage-shoulder-hand', 1],
        ['massage-back-wall', 1],
        ['massage-chest-wall', 2],
        ['massage-forearm', 3],
        ['massage-lowback-wall', 3],
        ['massage-glute-wall', 1],
        ['massage-thigh-hand', 2],
        ['massage-calf-hand', 1],
        ['massage-foot-ball', 2],
        ['stretch-chest-opener', 4],
        ['stretch-figure-four', 4],
        ['stretch-calf-lunge', 5],
        ['yoga-child', 3],
      ],
    },
    {
      id: 'office',
      name: '肩頸、久坐',
      flow: [
        ['massage-neck-base', 1],
        ['massage-shoulder-hand', 1],
        ['massage-jaw', 4],
        ['massage-back-wall', 1],
        ['massage-chest-wall', 2],
        ['massage-forearm', 3],
        ['massage-hand', 4],
        ['massage-lowback-wall', 3],
        ['massage-glute-wall', 4],
        ['gentle-neck-turn', 2],
        ['gentle-chair-chest', 2],
        ['gentle-chair-twist', 3],
      ],
    },
    {
      id: 'legs',
      name: '腿',
      flow: [
        ['massage-quad-roller', 1],
        ['massage-hamstring-roller', 1],
        ['massage-calf-roller', 1],
        ['massage-glute-roller', 2],
        ['massage-foot-ball', 2],
        ['stretch-standing-quad', 3],
        ['stretch-hamstring-heel', 3],
        ['stretch-calf-lunge', 2],
        ['stretch-figure-four', 4],
      ],
    },
    {
      id: 'hands',
      name: '只用手，不用工具',
      flow: [
        ['massage-neck-base', 2],
        ['massage-jaw', 4],
        ['massage-shoulder-hand', 1],
        ['massage-forearm', 1],
        ['massage-hand', 2],
        ['massage-thigh-hand', 1],
        ['massage-calf-hand', 1],
        ['gentle-neck-turn', 3],
        ['gentle-chair-chest', 3],
        ['gentle-chair-hamstring', 4],
      ],
    },
  ],
};
export const focusOf = (kind: Kind, id: string): Focus =>
  FOCUS[kind].find((f) => f.id === id) ?? FOCUS[kind][0]!;

/* ---------- 做多少、要多久 ---------- */

/** 一下大約幾秒；一整套連續的照那一套的長度 */
export const beat = (c: Clip): number =>
  c.id === 'yoga-sun-salutation' || c.group === 'gentle'
    ? c.seconds
    : Math.min(6, Math.max(2, c.seconds));
/** 換動作（站起來、躺下去、拿器材）與換邊，最少幾秒 */
export const SHIFT = 10;
export const TURN = 5;
export const sidesOf = (s: Step): number => (oneSide(clipOf(s.clip)!) ? 2 : 1);
/** 做一邊的一組要幾秒 */
export const workOf = (s: Step): number => {
  const c = clipOf(s.clip)!;
  return Math.round(s.by === 'time' ? s.n : s.n * beat(c));
};
/** 這一列從頭到尾幾秒，連同之後換到下一個動作 */
export const secondsOf = (s: Step): number => {
  const sides = sidesOf(s);
  return (
    s.sets * (workOf(s) * sides + (sides - 1) * TURN) +
    (s.sets - 1) * Math.max(TURN, s.rest) +
    Math.max(SHIFT, s.rest)
  );
};
export const totalOf = (steps: readonly Step[]): number =>
  steps.reduce((a, s) => a + secondsOf(s), 0);
/** 大約消耗的熱量：MET × 公斤 × 小時，休息算 1.5 */
export function burnOf(steps: readonly Step[], kg: number): number {
  let sum = 0;
  for (const s of steps) {
    const work = s.sets * workOf(s) * sidesOf(s);
    sum += work * clipOf(s.clip)!.met + (secondsOf(s) - work) * 1.5;
  }
  return Math.round((sum / 3600) * kg);
}
/** 「每邊 12 下」「停 5 次呼吸（約 30 秒）」這種文字 → 秒數或次數 */
export function readAmount(text: string): { by: Step['by']; n: number } {
  const pick = (re: RegExp) => Number(re.exec(text)?.[1] ?? 0);
  const seconds = pick(/(\d+)(?:～\d+)? 秒(?!）?，|鐘)/);
  const reps = pick(/(\d+)(?:～\d+)? (?:下|圈|步|輪)/);
  const breaths = pick(/停 (\d+)(?:～\d+)? 次呼吸/);
  const minutes = pick(/(\d+)(?:～\d+)? 分鐘/);
  /* 「8 下，每下停 5 秒」算次數；「停 5 次呼吸（約 30 秒）」算秒數 */
  if (reps && !/停 \d/.test(text.slice(0, 3))) return { by: 'reps', n: reps };
  if (seconds) return { by: 'time', n: seconds };
  if (breaths) return { by: 'time', n: breaths * 6 };
  if (minutes) return { by: 'time', n: minutes * 60 };
  return { by: 'time', n: 30 };
}
export const amountText = (s: Step): string => {
  const side = sidesOf(s) > 1 ? '每邊 ' : '';
  const one =
    s.by === 'reps'
      ? `${side}${s.n} 下`
      : `${side}${s.n >= 60 && s.n % 60 === 0 ? `${s.n / 60} 分鐘` : `${s.n} 秒`}`;
  return s.sets > 1 ? `${s.sets} 組 × ${one}` : one;
};

const REST = { muscle: 75, strength: 120, fit: 35 } as const;
type Make = (clip: string, part: Part, more?: Partial<Step>) => Step;
/** 一個動作放在菜單的某一段，平常做多少 */
export function stepFor(
  clip: string,
  part: Part,
  goal: Goal,
  kind: Kind,
  newId: () => string,
): Step {
  const c = clipOf(clip)!;
  const base = { id: newId(), clip, part, sets: 1, rest: 0, pick: false };
  if (part !== 'main' || kind !== 'lift') {
    const phase = part === 'warm' ? 'warm' : part === 'cool' ? 'stretch' : 'all';
    const a = readAmount(amountOf(c, phase));
    /* 暖身、收操裡的動作短一點；百次拍水的 100 下是拍子，不是次數 */
    if (clip === 'pilates-hundred') return { ...base, by: 'time', n: 60 };
    if (a.by === 'time' && part === 'warm') a.n = Math.min(a.n, isHold(c) ? 20 : 60);
    return { ...base, ...a };
  }
  const d = doseOf(c, goal);
  const sets = Math.max(1, Math.min(d.sets, 3));
  const rest = loaded(c) ? REST[goal] : goal === 'fit' ? 30 : 60;
  if (isTimed(c) || isHold(c))
    return c.group === 'cardio' && d.sets === 1
      ? { ...base, by: 'time', n: 300 }
      : { ...base, sets, rest: Math.min(rest, 45), by: 'time', n: 30 };
  return { ...base, sets, rest, by: 'reps', n: loaded(c) ? d.top : Math.min(d.top, 12) };
}

/* ---------- 排 ---------- */

/** 照要練的肌肉挑暖身、收操：先挑一次顧到最多塊的，動作不重複 */
export function around(
  phase: 'warm' | 'cool',
  muscles: readonly number[],
  seconds: number,
  skip: ReadonlySet<string>,
  make: Make,
  kind: Kind,
  turn = 0,
): Step[] {
  const table = phase === 'warm' ? WARM : STRETCH;
  const left = new Set(muscles);
  const out: Step[] = [];
  let used = 0;
  /* 重訓的暖身先讓身體熱起來 */
  if (phase === 'warm' && kind === 'lift') {
    const start = ['jumping-jack', 'high-knees-running', 'shadow-boxing'][turn % 3]!;
    if (!skip.has(start)) {
      out.push(make(start, 'warm', { by: 'time', n: 60 }));
      used += secondsOf(out[0]!);
    }
  }
  /* 要器材或場地的不自動挑 */
  const pool = Object.entries(table).filter(
    ([id]) =>
      !skip.has(id) &&
      !out.some((s) => s.clip === id) &&
      !/band|suspension|foam|gentle|broomstick|cycling|running-cooldown|jump-rope|dead-hang|scapular|pull-up|wall|thomas|test|corpse|easy-seat|sun-salutation|abdominals|lizard|camel|bow|dancer|triangle/.test(
        id,
      ),
  );
  while (used < seconds && pool.length) {
    const score = ([id, [, list]]: (typeof pool)[number]) =>
      list.filter((m, i) => left.has(m) && i < 4).length * 10 +
      (clipOf(id)!.level ? 0 : 2) +
      /* 暖身先挑會動的，不先停著拉 */
      (phase === 'warm' && isHold(clipOf(id)!) ? 0 : 8) +
      /* 換一批時換不一樣的 */
      ((id.length * 7 + turn * 13) % 5);
    pool.sort((a, b) => score(b) - score(a));
    const [id, [, list]] = pool.shift()!;
    if (!list.some((m) => left.has(m)) && left.size) break;
    const step = make(id, phase === 'warm' ? 'warm' : 'cool');
    if (used && used + secondsOf(step) > seconds * 1.25) continue;
    out.push(step);
    used += secondsOf(step);
    for (const m of list) left.delete(m);
    if (!left.size) for (const m of muscles) left.add(m);
  }
  return out;
}
/** 照練到的肌肉挑兩個按摩，不用工具的優先 */
function rubs(muscles: readonly number[], skip: ReadonlySet<string>, make: Make): Step[] {
  const out: Step[] = [];
  const list = CLIPS.filter((c) => c.group === 'massage' && !skip.has(c.id)).sort(
    (a, b) => needsOf(a).length - needsOf(b).length,
  );
  for (const m of muscles) {
    const c = list.find((x) => x.muscles[0]![0] === m);
    if (c) out.push(make(c.id, 'cool'));
    if (out.length === 2) break;
  }
  return out;
}
/** 主要的動作用到哪些肌肉（三成以上） */
export const musclesIn = (steps: readonly Step[]): number[] => {
  const sum = new Map<number, number>();
  for (const s of steps)
    for (const [m, share] of clipOf(s.clip)!.muscles)
      if (share >= 0.3) sum.set(m, (sum.get(m) ?? 0) + share * s.sets);
  return [...sum].sort((a, b) => b[1] - a[1]).map(([m]) => m);
};

function choose(slot: Slot, { kit, level, turn }: Setup, used: ReadonlySet<string>): string | null {
  const pool: readonly string[] = POOLS[slot][kit];
  const spun = pool.map((_, i) => pool[(i + turn) % pool.length]!);
  const free = spun.filter((id) => !used.has(id));
  return free.find((id) => clipOf(id)!.level <= level) ?? null;
}
/** 排一份；picks＝自己加的動作，一定排進去 */
export function makeMenu(setup: Setup, picks: readonly Step[], newId: () => string): Step[] {
  const { kind, goal } = setup;
  const total = setup.minutes * 60;
  const make: Make = (clip, part, more) => ({
    ...stepFor(clip, part, goal, kind, newId),
    ...more,
  });
  const edge = kind === 'lift' ? Math.min(420, Math.max(100, total * 0.17)) : 0;
  const room = total - (setup.warm ? edge : 0) - (setup.cool ? edge : 0);
  const mine = picks.filter((p) => p.part === 'main');
  const skip = new Set(picks.map((p) => p.clip));
  const focus = focusOf(kind, setup.focus);
  let main: Step[];
  if ('slots' in focus) {
    /* 一種一個往下加；時間不夠時先減組數 */
    main = [...mine];
    const sets = setup.minutes <= 15 ? 2 : 3;
    const list: Slot[] = goal === 'fit' ? [...focus.slots, 'cardio'] : [...focus.slots];
    for (let round = 0; round < 2; round++)
      for (const slot of list) {
        const id = choose(
          slot,
          { ...setup, turn: setup.turn + round },
          new Set([...skip, ...main.map((s) => s.clip)]),
        );
        if (!id) continue;
        const s = make(id, 'main');
        s.sets = Math.min(s.sets, sets);
        if (main.length >= 2 && totalOf(main) + secondsOf(s) > room * 1.06) continue;
        main.push(s);
      }
    /* 先排進來的是重要的；做的時候大動作在前、小動作在後、有氧最後，自己加的留在最前面 */
    const late = (s: Step) => {
      const slot = slotOf(clipOf(s.clip)!);
      return s.pick ? 0 : slot === 'cardio' ? 3 : BIG.includes(slot) ? 1 : 2;
    };
    main.sort((a, b) => late(a) - late(b));
  } else {
    /* 重要的先放進來，最後照原本的順序排 */
    const wanted = focus.flow
      .map(([clip, rank], i) => ({ clip, rank, i }))
      .filter((v) => !skip.has(v.clip) && clipOf(v.clip)!.level <= setup.level)
      .sort(
        (a, b) =>
          a.rank - b.rank ||
          ((a.i + setup.turn * 5) % 7) - ((b.i + setup.turn * 5) % 7) ||
          a.i - b.i,
      );
    const got: { i: number; s: Step }[] = [];
    let used = totalOf(mine);
    for (const { clip, i } of wanted) {
      const s = make(clip, 'main');
      if (setup.minutes <= 15) s.sets = Math.min(s.sets, 2);
      if (got.length > 1 && used + secondsOf(s) > room * 1.05) continue;
      got.push({ i, s });
      used += secondsOf(s);
    }
    /* 還有時間：停久一點、多做幾下 */
    /* 按摩同一個地方不要按太久 */
    const grow = Math.min(
      kind === 'lift' ? 1.5 : kind === 'massage' ? 1.4 : 2.5,
      room / Math.max(1, used),
    );
    if (grow > 1.1)
      for (const { s } of got) {
        if (s.by === 'time') s.n = Math.min(300, Math.round((s.n * grow) / 5) * 5);
        else s.n = Math.round(s.n * grow);
      }
    /* 還是剩很多：重要的多做一輪 */
    for (const rank of [1, 2, 3, 4, 5, 6])
      for (const { s, i } of got) {
        const now = totalOf(mine) + totalOf(got.map((v) => v.s));
        if (focus.flow[i]![1] !== rank || s.clip === 'yoga-corpse') continue;
        const more = { ...s, sets: s.sets + 1, rest: Math.max(s.rest, 15) };
        if (now + secondsOf(more) - secondsOf(s) <= room * 1.03) Object.assign(s, more);
      }
    main = [...mine, ...got.sort((a, b) => a.i - b.i).map((v) => v.s)];
  }
  const muscles = musclesIn(main);
  const taken = new Set([...skip, ...main.map((s) => s.clip)]);
  const warm =
    setup.warm && edge ? around('warm', muscles, edge, taken, make, kind, setup.turn) : [];
  for (const s of warm) taken.add(s.clip);
  const cool =
    setup.cool && edge ? around('cool', muscles, edge, taken, make, kind, setup.turn) : [];
  if (setup.soft && setup.cool && kind === 'lift')
    cool.push(...rubs(muscles, new Set([...taken, ...cool.map((s) => s.clip)]), make));
  const own = (part: Part) => picks.filter((p) => p.part === part);
  return [...own('warm'), ...warm, ...main, ...own('cool'), ...cool].slice(0, MAX_STEPS);
}
/** 換一個練差不多地方的；沒有別的可以換是 null */
export function swapStep(
  s: Step,
  setup: Setup,
  all: readonly Step[],
  newId: () => string,
): Step | null {
  const c = clipOf(s.clip)!;
  const used = new Set(all.map((x) => x.clip));
  const first = c.muscles.slice(0, 2).map(([m]) => m);
  const focus = focusOf(setup.kind, setup.focus);
  const ids =
    s.part === 'warm'
      ? Object.keys(WARM)
      : s.part === 'cool'
        ? Object.keys(STRETCH)
        : 'slots' in focus
          ? focus.slots.flatMap((slot) => [...POOLS[slot][setup.kit]])
          : FOCUS[setup.kind].flatMap((f) => ('flow' in f ? f.flow.map(([id]) => id) : []));
  const pool = [...new Set(ids)].filter(
    (id) =>
      !used.has(id) &&
      clipOf(id)!.level <= Math.max(setup.level, c.level) &&
      first.some((m) => trains(clipOf(id)!, m)),
  );
  /* 越像的越前面 */
  const like = (id: string) =>
    clipOf(id)!.muscles.reduce(
      (a, [m, share]) => a + share * (c.muscles.find(([k]) => k === m)?.[1] ?? 0),
      0,
    );
  const next = pool.sort((a, b) => like(b) - like(a))[0];
  return next ? { ...stepFor(next, s.part, setup.goal, setup.kind, newId), id: s.id } : null;
}
/** 主要練到哪些地方：名稱，最用力的在前面 */
export const trained = (steps: readonly Step[], n = 5): string[] =>
  musclesIn(steps.filter((s) => s.part === 'main'))
    .slice(0, n)
    .map((m) => MUSCLES[m]!);
export const clock = (seconds: number): string => {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
