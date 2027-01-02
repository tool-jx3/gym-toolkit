/** 菜單（gym-menu）：排、份量、時間、跟著做的順序、存檔。說明 docs/menu.md */
import { describe, expect, it } from 'vitest';
import { menuPicture, menuText } from '@/menu/art';
import {
  amountText,
  burnOf,
  FOCUS,
  focusOf,
  KINDS,
  type Kind,
  makeMenu,
  readAmount,
  type Setup,
  type Step,
  secondsOf,
  swapStep,
  totalOf,
  trained,
} from '@/menu/build';
import {
  addStep,
  fromPlan,
  initialDoc,
  keep,
  MAX_SAVED,
  moveStep,
  normalize,
  open,
  rebuild,
  takeList,
  takeReady,
  titleOf,
  weekOf,
} from '@/menu/model';
import { back, beatsOf, jump, leftOf, next, startRun, tick, waits } from '@/menu/run';
import { READY } from '@/menu/strings';
import { clipOf } from '@/motion/catalog';
import { initialDoc as planDoc } from '@/plan/model';
import { BIG, GOALS, KITS, slotOf } from '@/plan/program';

let n = 0;
const id = () => `t${n++}`;
const setup = (v: Partial<Setup> = {}): Setup => ({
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
  ...v,
});
const names = (list: readonly Step[]) => list.map((s) => s.clip);

describe('按摩', () => {
  it('哪裡緊排過來的：照順序，不認得的拿掉，重排還在', () => {
    const d = initialDoc();
    takeList(d, '小腿緊', [
      'massage-calf-roller',
      'nope',
      'calf-stretch-nope',
      'massage-calf-hand',
    ]);
    expect(d.steps.map((s) => s.clip)).toEqual(['massage-calf-roller', 'massage-calf-hand']);
    expect(d.title).toBe('小腿緊');
    expect(menuText(d)).toContain('按到：');
    rebuild(d);
    expect(d.steps.map((s) => s.clip)).toEqual(
      expect.arrayContaining(['massage-calf-roller', 'massage-calf-hand']),
    );
  });
  it('收操加按摩：多兩個按摩，不算練到', () => {
    const d = initialDoc();
    const rubbed = () => d.steps.filter((s) => s.clip.startsWith('massage-'));
    d.setup = { ...d.setup, kind: 'lift', focus: 'full', soft: false };
    rebuild(d);
    expect(rubbed()).toEqual([]);
    d.setup.soft = true;
    rebuild(d);
    expect(rubbed().length).toBeGreaterThan(0);
    expect(rubbed().every((s) => s.part === 'cool')).toBe(true);
  });
});
describe('排', () => {
  it('現成的順序裡每個動作都找得到', () => {
    for (const k of KINDS)
      for (const f of FOCUS[k])
        if ('flow' in f) for (const [clip] of f.flow) expect(clipOf(clip), clip).toBeDefined();
  });
  it('每一種都排得滿、不重複、時間差不多', () => {
    for (const kind of KINDS)
      for (const f of FOCUS[kind])
        for (const minutes of [10, 20, 30])
          for (const turn of [0, 1, 5]) {
            const list = makeMenu(setup({ kind, focus: f.id, minutes, turn }), [], id);
            const label = `${kind} ${f.id} ${minutes} ${turn}`;
            expect(new Set(names(list)).size, label).toBe(list.length);
            const got = totalOf(list) / 60;
            /* 10 分鐘的重訓至少要兩個動作，會超過一點 */
            expect(got, label).toBeGreaterThan(minutes * 0.72);
            expect(got, label).toBeLessThan(minutes * 1.4 + 2);
          }
  });
  it('重訓先暖身、最後收操；器材與難度照選的', () => {
    for (const kit of KITS)
      for (const goal of GOALS) {
        const list = makeMenu(setup({ kit, goal, level: 1 }), [], id);
        const parts = list.map((s) => s.part);
        expect(parts[0]).toBe('warm');
        expect(parts.at(-1)).toBe('cool');
        expect(parts.join()).toBe(
          [...parts].sort((a, b) => 'wmc'.indexOf(a[0]!) - 'wmc'.indexOf(b[0]!)).join(),
        );
        expect(list.every((s) => clipOf(s.clip)!.level <= 1 || s.part !== 'main')).toBe(true);
        if (kit === 'none')
          expect(names(list).filter((c) => /dumbbell|barbell|cable|machine/.test(c))).toEqual([]);
      }
    const bare = makeMenu(setup({ warm: false, cool: false }), [], id);
    expect(bare.every((s) => s.part === 'main')).toBe(true);
  });
  it('重訓的大動作在前、小動作在後、有氧最後；自己加的留在最前面', () => {
    for (const focus of FOCUS.lift.filter((f) => 'slots' in f))
      for (const goal of GOALS)
        for (const minutes of [15, 30, 60]) {
          const list = makeMenu(setup({ focus: focus.id, goal, minutes }), [], id);
          const order = list
            .filter((s) => s.part === 'main')
            .map((s) => slotOf(clipOf(s.clip)!))
            .map((slot) => (slot === 'cardio' ? 3 : BIG.includes(slot) ? 1 : 2));
          expect(order, `${focus.id} ${goal} ${minutes}`).toEqual([...order].sort());
        }
  });
  it('瑜珈最後是攤屍式；只要入門就沒有難的', () => {
    const list = makeMenu(setup({ kind: 'yoga', minutes: 20 }), [], id);
    expect(list.at(-1)!.clip).toBe('yoga-corpse');
    const easy = makeMenu(setup({ kind: 'yoga', level: 0 }), [], id);
    expect(easy.every((s) => clipOf(s.clip)!.level === 0)).toBe(true);
  });
  it('換一個：同一段、練差不多的地方、不和別的重複', () => {
    for (const kind of KINDS) {
      const s = setup({ kind });
      const list = makeMenu(s, [], id);
      for (const x of list.slice(0, 6)) {
        const y = swapStep(x, s, list, id);
        if (!y) continue;
        expect(y.part).toBe(x.part);
        expect(names(list)).not.toContain(y.clip);
      }
    }
  });
});

describe('份量與時間', () => {
  it('文字換成秒數或次數', () => {
    const of = (t: string) => Object.values(readAmount(t)).join();
    expect(of('每邊停 5 次呼吸（約 30 秒）')).toBe('time,30');
    expect(of('停 1～2 分鐘')).toBe('time,60');
    expect(of('每邊 8 下')).toBe('reps,8');
    expect(of('1 分鐘')).toBe('time,60');
  });
  it('單邊的動作算兩邊，組數與休息都算進去', () => {
    const one = makeMenu(setup({ kind: 'yoga', minutes: 20 }), [], id);
    const side = one.find((s) => amountText(s).startsWith('每邊'))!;
    expect(secondsOf(side)).toBe(side.n * 2 + 5 + 10);
    const lift: Step = { ...side, clip: 'push-up', sets: 3, by: 'reps', n: 10, rest: 60 };
    expect(secondsOf({ ...lift, sets: 2 })).toBeLessThan(secondsOf(lift));
    expect(amountText(lift)).toBe('3 組 × 10 下');
    expect(burnOf([lift], 80)).toBeGreaterThan(burnOf([lift], 50));
  });
});

describe('跟著做', () => {
  const step = (clip: string, v: Partial<Step> = {}): Step => ({
    id: id(),
    clip,
    part: 'main',
    sets: 1,
    by: 'time',
    n: 20,
    rest: 0,
    pick: false,
    ...v,
  });
  const steps = [
    step('push-up', { sets: 2, by: 'reps', n: 10, rest: 40 }),
    step('yoga-warrior-two', { n: 30 }),
  ];
  const beats = beatsOf(steps);
  it('準備、做、休息、換邊的順序與秒數', () => {
    expect(beats.map((b) => b.kind)).toEqual(
      'ready work rest work ready work turn work'.split(' '),
    );
    expect(beats.map((b) => b.side).join('')).toBe('00000011');
    /* 做完第一個的休息放在下一個的準備 */
    expect(beats[4]!.seconds).toBe(40);
    expect(leftOf(startRun(steps), beats)).toBe(beats.reduce((a, b) => a + b.seconds, 0));
  });
  it('照次數的等人按，照秒數的自己走；自動時也會走', () => {
    let run = tick(startRun(steps), beats, steps, 10, false);
    expect(run.at).toBe(1);
    run = tick(run, beats, steps, 500, false);
    expect(run.at).toBe(1);
    expect(waits(beats[1]!, steps, true)).toBe(false);
    expect(tick(run, beats, steps, 500, true).at).toBe(2);
    run = next(run, beats, steps);
    expect(run.sets).toEqual([1, 0]);
    /* 多給的秒數 */
    expect(tick({ ...run, extra: 15 }, beats, steps, 41, false).at).toBe(2);
    expect(tick(run, beats, steps, 41, false).at).toBe(3);
  });
  it('單邊的兩邊都做才算一組；上一段會扣回來；跳過的不算', () => {
    let run = jump(startRun(steps), beats, 1);
    expect(run.at).toBe(4);
    run = next(next(run, beats, steps), beats, steps);
    expect(run.sets).toEqual([0, 0]);
    run = next(next(run, beats, steps), beats, steps);
    expect(run.sets).toEqual([0, 1]);
    expect(run.at).toBe(beats.length);
    expect(tick(run, beats, steps, 1, true)).toBe(run);
    expect(back(run, beats, steps)).toMatchObject({ at: 7, sets: [0, 0] });
    expect(back({ ...run, at: 2, t: 9 }, beats, steps)).toMatchObject({ at: 2, t: 0 });
    expect(jump(run, beats, 9).at).toBe(beats.length);
  });
});

describe('存檔', () => {
  it('壞的內容補成能用的，讀兩次一樣', () => {
    for (const raw of [null, 3, {}, { steps: [{ clip: 'nope' }], setup: { kind: 'x', focus: 1 } }])
      expect(normalize(raw).setup).toEqual(initialDoc().setup);
    const d = normalize({
      steps: [
        { clip: 'yoga-tree', part: 'cool', sets: 99, n: -4, by: 'time' },
        { clip: 'push-up', part: 'warm', by: 'reps', n: 9999 },
      ],
      done: [{ date: 'x' }, { date: '2027-01-01', minutes: 12 }],
    });
    expect(d.steps.map((s) => [s.clip, s.sets, s.n])).toEqual([
      ['push-up', 1, 200],
      ['yoga-tree', 10, 1],
    ]);
    expect(d.done).toHaveLength(1);
    expect(normalize(d)).toEqual(d);
  });
  it('自己加的重排時留著；伸展放到收操', () => {
    const d = initialDoc();
    expect(addStep(d, 'yoga-sphinx')).toBe('cool');
    expect(addStep(d, 'dumbbell-bench-press')).toBe('main');
    d.setup.minutes = 20;
    rebuild(d);
    expect(names(d.steps)).toContain('dumbbell-bench-press');
    expect(names(d.steps)).toContain('yoga-sphinx');
    expect(addStep(d, 'nope')).toBeNull();
  });
  it('往前往後移不會跨到別段', () => {
    const d = initialDoc();
    const main = d.steps.filter((s) => s.part === 'main');
    moveStep(d, main[0]!.id, 1);
    expect(d.steps.filter((s) => s.part === 'main')[1]!.id).toBe(main[0]!.id);
    const before = names(d.steps);
    moveStep(d, main[1]!.id, -1);
    expect(names(d.steps)).toEqual(before);
  });
  it('留著、打開、現成的、從訓練表帶進來', () => {
    const d = initialDoc();
    for (const r of READY) {
      takeReady(d, r.name, r.setup);
      expect(d.steps.length, r.name).toBeGreaterThan(4);
      expect(focusOf(d.setup.kind as Kind, d.setup.focus).id, r.name).toBe(r.setup.focus);
      keep(d);
    }
    keep(d);
    expect(d.saved).toHaveLength(READY.length);
    expect(d.saved.length).toBeLessThanOrEqual(MAX_SAVED);
    const first = d.saved.at(-1)!;
    open(d, first.id);
    expect(titleOf(d)).toBe(READY[0]!.name);
    const plan = planDoc();
    fromPlan(d, plan, plan.plan[0]!.id);
    expect(d.steps.filter((s) => s.part === 'main').map((s) => s.clip)).toEqual(
      plan.plan[0]!.items.map((x) => x.clip),
    );
    expect(d.steps[0]!.part).toBe('warm');
    expect(d.title).toContain('第 1 天');
  });
  it('這七天做了幾次', () => {
    const one = (date: string) => ({ id: date, date, title: '', minutes: 10, kcal: 5 });
    const list = ['2026-12-25', '2026-12-26', '2027-01-01', '2027-01-02'].map(one);
    expect(weekOf(list, '2027-01-01')).toEqual({ times: 2, minutes: 20 });
  });
});

describe('圖與文字', () => {
  it('每個動作都在，字不會超出紙', () => {
    for (const r of READY) {
      const d = initialDoc();
      takeReady(d, r.name, r.setup);
      const pic = menuPicture(d);
      const words = pic.items.flatMap((s) => (s.type === 'text' ? [s] : []));
      for (const s of d.steps)
        expect(words.some((w) => w.text === clipOf(s.clip)!.name)).toBe(true);
      expect(Math.max(...words.map((w) => w.y))).toBeLessThan(pic.height);
      const t = menuText(d);
      expect(t).toContain(r.name);
      for (const s of d.steps) expect(t).toContain(clipOf(s.clip)!.name);
      expect(trained(d.steps).length).toBeGreaterThan(0);
    }
  });
});
