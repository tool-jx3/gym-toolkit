/** 菜單的資料。規格 docs/menu.md */
import {
  asArray,
  asBool,
  asInt,
  asNumber,
  asOneOf,
  asRecord,
  asText,
  createDocTool,
} from '@/core/storage';
import { clipOf, LEVELS } from '@/motion/catalog';
import { suits } from '@/motion/routine';
import { dayName, isDate, type PlanDoc, uid } from '@/plan/model';
import { GOALS, KITS } from '@/plan/program';
import {
  around,
  focusOf,
  KINDS,
  MAX_STEPS,
  makeMenu,
  musclesIn,
  PARTS,
  type Part,
  type Setup,
  type Step,
  stepFor,
  swapStep,
} from './build';

export const TOOL_ID = 'gym-menu';
export const MAX_SAVED = 40;
export const MAX_DONE = 400;
/** 沒有聲音、嗶聲、把動作念出來 */
export const SOUNDS = ['off', 'beep', 'voice'] as const;
export type Sound = (typeof SOUNDS)[number];

/** 留下來的一份菜單 */
export interface Saved {
  id: string;
  title: string;
  setup: Setup;
  steps: Step[];
}
/** 做完的一次 */
export interface Done {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  title: string;
  minutes: number;
  kcal: number;
}
export interface MenuDoc {
  title: string;
  setup: Setup;
  steps: Step[];
  saved: Saved[];
  done: Done[];
  sound: Sound;
  /** 照次數做的，照節奏做完就自動往下 */
  auto: boolean;
  /** 圖上寫做法 */
  how: boolean;
}
const SETUP: Setup = {
  kind: 'lift',
  focus: 'full',
  minutes: 30,
  kit: 'none',
  goal: 'muscle',
  level: 1,
  warm: true,
  cool: true,
  soft: false,
  turn: 0,
};
export const initialDoc = (): MenuDoc => ({
  title: '',
  setup: { ...SETUP },
  steps: makeMenu(SETUP, [], uid),
  saved: [],
  done: [],
  sound: 'beep',
  auto: false,
  how: true,
});

function tidySetup(raw: unknown): Setup {
  const r = asRecord(raw);
  const kind = asOneOf(r.kind, KINDS, SETUP.kind);
  return {
    kind,
    focus: focusOf(kind, asText(r.focus, '', 20)).id,
    minutes: asInt(r.minutes, SETUP.minutes, 5, 120),
    kit: asOneOf(r.kit, KITS, SETUP.kit),
    goal: asOneOf(r.goal, GOALS, SETUP.goal),
    level: asInt(r.level, SETUP.level, 0, LEVELS.length - 1),
    warm: asBool(r.warm, true),
    cool: asBool(r.cool, true),
    soft: asBool(r.soft, false),
    turn: asInt(r.turn, 0, 0, 999),
  };
}
/** 每一組最多幾秒、幾下 */
export const MAX_N = { time: 3600, reps: 200 } as const;
function tidySteps(raw: unknown): Step[] {
  const used = new Set<string>();
  const list = asArray(raw)
    .slice(0, MAX_STEPS)
    .flatMap((v): Step[] => {
      const x = asRecord(v);
      const c = clipOf(asText(x.clip, '', 80));
      if (!c) return [];
      const kept = asText(x.id, '', 20);
      const id = kept && !used.has(kept) ? kept : uid();
      used.add(id);
      const by = asOneOf(x.by, ['reps', 'time'] as const, 'time');
      return [
        {
          id,
          clip: c.id,
          part: asOneOf(x.part, PARTS, 'main'),
          sets: asInt(x.sets, 1, 1, 10),
          by,
          n: asInt(x.n, 10, 1, MAX_N[by]),
          rest: asInt(x.rest, 0, 0, 600),
          pick: asBool(x.pick, false),
        },
      ];
    });
  return byPart(list);
}
/** 暖身在前、收操在後；同一段的順序不變 */
const byPart = (list: readonly Step[]): Step[] =>
  PARTS.flatMap((p) => list.filter((s) => s.part === p));
export function normalize(raw: unknown): MenuDoc {
  const r = asRecord(raw);
  const d = initialDoc();
  const setup = tidySetup(r.setup);
  return {
    title: asText(r.title, '', 40),
    setup,
    steps: Array.isArray(r.steps) ? tidySteps(r.steps) : makeMenu(setup, [], uid),
    saved: asArray(r.saved)
      .slice(0, MAX_SAVED)
      .map((v): Saved => {
        const x = asRecord(v);
        return {
          id: asText(x.id, '', 20) || uid(),
          title: asText(x.title, '', 40) || '沒有名稱的菜單',
          setup: tidySetup(x.setup),
          steps: tidySteps(x.steps),
        };
      })
      .filter((s) => s.steps.length),
    done: asArray(r.done)
      .slice(-MAX_DONE)
      .flatMap((v): Done[] => {
        const x = asRecord(v);
        if (!isDate(x.date)) return [];
        return [
          {
            id: asText(x.id, '', 20) || uid(),
            date: x.date,
            title: asText(x.title, '', 40),
            minutes: asInt(x.minutes, 0, 0, 600),
            kcal: Math.round(asNumber(x.kcal, 0, 0, 10000)),
          },
        ];
      }),
    sound: asOneOf(r.sound, SOUNDS, d.sound),
    auto: asBool(r.auto, d.auto),
    how: asBool(r.how, d.how),
  };
}
export const tool = createDocTool<MenuDoc>({ id: TOOL_ID, initial: initialDoc, normalize });

/* ---------- 改菜單 ---------- */

/** 照現在的設定重排；自己加的留著 */
export function rebuild(d: MenuDoc): void {
  d.setup.focus = focusOf(d.setup.kind, d.setup.focus).id;
  d.steps = makeMenu(
    d.setup,
    d.steps.filter((s) => s.pick),
    uid,
  );
}
/** 換成一份現成的 */
export function takeReady(d: MenuDoc, title: string, setup: Partial<Setup>): void {
  d.title = title;
  d.setup = { ...SETUP, kit: d.setup.kit, goal: d.setup.goal, ...setup };
  d.steps = makeMenu(d.setup, [], uid);
}
/** 換成指定的這幾個動作（「哪裡緊」送過來的） */
export function takeList(d: MenuDoc, title: string, clips: readonly string[]): void {
  d.title = title;
  d.setup = { ...d.setup, kind: 'massage', focus: 'full' };
  d.steps = clips.flatMap((clip) =>
    clipOf(clip) ? [{ ...stepFor(clip, 'main', d.setup.goal, 'massage', uid), pick: true }] : [],
  );
}
/** 加一個動作，傳回放在哪一段；滿了是 null */
export function addStep(d: MenuDoc, clip: string): Part | null {
  const c = clipOf(clip);
  if (!c) return null;
  const has = d.steps.find((s) => s.clip === clip);
  if (has) {
    has.pick = true;
    return has.part;
  }
  if (d.steps.length >= MAX_STEPS) return null;
  /* 重訓的菜單裡，伸展放到收操 */
  const part: Part =
    d.setup.kind !== 'lift' || suits(c, 'train')
      ? 'main'
      : suits(c, 'stretch') || c.group === 'massage'
        ? 'cool'
        : 'warm';
  const step = { ...stepFor(clip, part, d.setup.goal, d.setup.kind, uid), pick: true };
  d.steps = byPart([...d.steps, step]);
  return part;
}
export function swapAt(d: MenuDoc, id: string): boolean {
  const i = d.steps.findIndex((s) => s.id === id);
  const next = i < 0 ? null : swapStep(d.steps[i]!, d.setup, d.steps, uid);
  if (next) d.steps[i] = next;
  return !!next;
}
/** 在同一段裡往前、往後移一格 */
export function moveStep(d: MenuDoc, id: string, by: -1 | 1): void {
  const i = d.steps.findIndex((s) => s.id === id);
  const [a, b] = [d.steps[i], d.steps[i + by]];
  if (!a || !b || a.part !== b.part) return;
  d.steps[i] = b;
  d.steps[i + by] = a;
}
/** 把一週訓練表的一天帶進來，前後加上暖身與收操 */
export function fromPlan(d: MenuDoc, plan: PlanDoc, dayId: string): void {
  const i = plan.plan.findIndex((x) => x.id === dayId);
  const day = plan.plan[i];
  if (!day) return;
  d.title = dayName(day, i).replace('　', '・');
  d.setup = { ...SETUP, kit: plan.kit, goal: plan.goal };
  const make = (clip: string, part: Part, more: Partial<Step> = {}): Step => ({
    ...stepFor(clip, part, plan.goal, 'lift', uid),
    ...more,
  });
  const main = day.items.map((x) => make(x.clip, 'main', { pick: true }));
  const muscles = musclesIn(main);
  const taken = new Set(main.map((s) => s.clip));
  const warm = around('warm', muscles, 300, taken, make, 'lift');
  for (const s of warm) taken.add(s.clip);
  const cool = around('cool', muscles, 300, taken, make, 'lift');
  d.steps = [...warm, ...main, ...cool].slice(0, MAX_STEPS);
}

/* ---------- 留下來的、做過的 ---------- */

export const titleOf = (d: Pick<MenuDoc, 'title' | 'setup'>): string =>
  d.title.trim() ||
  `${d.setup.minutes} 分鐘${focusOf(d.setup.kind, d.setup.focus).name.replace(/（.*/, '')}`;
/** 留下現在這一份；同名的換成新的 */
export function keep(d: MenuDoc): void {
  const title = titleOf(d);
  const one: Saved = {
    id: uid(),
    title,
    setup: { ...d.setup },
    steps: d.steps.map((s) => ({ ...s })),
  };
  d.saved = [one, ...d.saved.filter((s) => s.title !== title)].slice(0, MAX_SAVED);
}
export function open(d: MenuDoc, id: string): void {
  const s = d.saved.find((x) => x.id === id);
  if (!s) return;
  d.title = s.title;
  d.setup = { ...s.setup };
  d.steps = s.steps.map((x) => ({ ...x }));
}
/** 這七天做了幾次、幾分鐘（連今天） */
export function weekOf(done: readonly Done[], today: string): { times: number; minutes: number } {
  const from = new Date(Date.parse(`${today}T00:00:00Z`) - 6 * 86_400_000)
    .toISOString()
    .slice(0, 10);
  const mine = done.filter((x) => x.date >= from && x.date <= today);
  return { times: mine.length, minutes: mine.reduce((a, x) => a + x.minutes, 0) };
}
