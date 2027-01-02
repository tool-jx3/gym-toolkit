/** 跟著做：立體的人示範，旁邊寫做法，倒數、換邊、休息；做完記到紀錄。 */
import {
  Camera,
  Check,
  ListOrdered,
  NotebookPen,
  Pause,
  Play,
  Plus,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CameraCount } from '@/camera/CameraCount';
import { careOf } from '@/motion/care';
import { type Clip, clipOf, ownOf } from '@/motion/catalog';
import { isHold, needsOf, stepsOf } from '@/motion/howto';
import { Mannequin } from '@/motion/Mannequin';
import { tool as motionTool } from '@/motion/model';
import { thumbUrl } from '@/motion/thumbs';
import { entryText } from '@/plan/art';
import {
  addEntry,
  bySeconds,
  type Entry,
  firstWeight,
  lastOf,
  tool as planTool,
  today,
  uid,
} from '@/plan/model';
import { toKg, toUnit } from '@/plan/weights';
import { Button, Chips, NumberInput, Section, Toggle, useToast } from '@/ui';
import { amountText, burnOf, clock, beat as paceOf, type Step, sidesOf } from './build';
import { MAX_DONE, SOUNDS, type Sound, titleOf, tool } from './model';
import {
  type Beat,
  back,
  beatsOf,
  jump,
  leftOf,
  next,
  type Run,
  startRun,
  tick,
  waits,
} from './run';
import { patchView } from './session';
import { beep, canSpeak, hush, speak, wakeSound } from './sound';
import { KIND_LABEL, PART_LABEL, SOUND_LABEL } from './strings';

/** 示範演到第幾秒：數次數的跟著數，停住的演到停的樣子就停 */
function demoAt(s: Step, c: Clip, b: Beat, t: number): number {
  const own = ownOf(c.id);
  if (b.kind !== 'work') return own?.hold ? Math.min(t, c.peak) : t;
  if (s.by === 'reps') return (t / paceOf(c)) * c.seconds;
  return own?.hold && isHold(c) ? Math.min(t, c.peak) : t;
}
const sideText = (s: Step, b: Beat): string =>
  sidesOf(s) < 2 ? '' : b.side ? '換另一邊' : '先做一邊';
/** 這一段開始時要說的話 */
function say(b: Beat, steps: readonly Step[]): string {
  const s = steps[b.step]!;
  const name = clipOf(s.clip)!.name;
  if (b.kind === 'ready')
    return `${b.step ? '下一個' : '第一個'}，${name}，${amountText(s).replace('×', '，')}`;
  if (b.kind === 'rest') return `休息 ${b.seconds} 秒`;
  if (b.kind === 'turn') return '換邊';
  return '開始';
}

export function Player() {
  const d = tool.use((v) => v);
  const { auto, sound } = d;
  /* 開始之後菜單就定下來 */
  const [steps] = useState(() => d.steps.map((s) => ({ ...s })));
  const beats = useMemo(() => beatsOf(steps), [steps]);
  const live = useRef<Run>(startRun(steps));
  const [run, show] = useState(live.current);
  const [playing, setPlaying] = useState(true);
  const [list, setList] = useState(false);
  /* 用鏡頭數：開著沒有、數到幾下（null＝這個動作數不了） */
  const [camera, setCamera] = useState(false);
  const [counted, setCounted] = useState<number | null>(null);
  const sex = motionTool.use((v) => v.sex);
  const last = useRef(0);
  /* 鏡頭在數的時候，數到了才往下，不照節奏 */
  const pace = auto && !(camera && counted !== null);
  const now = useRef({ auto: pace, sound, playing });
  now.current = { auto: pace, sound, playing };
  const over = run.at >= beats.length;

  const noise = useCallback(
    (from: Run, to: Run) => {
      const { sound } = now.current;
      if (sound === 'off') return;
      const b = beats[to.at];
      if (from.at !== to.at) {
        if (sound === 'voice') speak(b ? say(b, steps) : '全部做完了，辛苦了');
        if (b?.kind !== 'ready') beep(true);
        return;
      }
      if (!b || waits(b, steps, now.current.auto)) return;
      /* 最後三秒 */
      const left = (r: Run) => Math.ceil(b.seconds + r.extra - r.t);
      if (left(to) !== left(from) && left(to) <= 3 && left(to) > 0) beep();
    },
    [beats, steps],
  );
  const set = useCallback(
    (to: Run) => {
      const from = live.current;
      live.current = to;
      last.current = performance.now();
      noise(from, to);
      show(to);
    },
    [noise],
  );
  useEffect(() => {
    if (now.current.sound === 'voice' && beats[0]) speak(say(beats[0], steps));
    return hush;
  }, [beats, steps]);
  useEffect(() => {
    if (!playing || over) return;
    last.current = performance.now();
    const id = window.setInterval(() => {
      const at = performance.now();
      /* 螢幕關掉、切到別的程式時不偷跑 */
      const dt = Math.min(1.5, (at - last.current) / 1000);
      last.current = at;
      const from = live.current;
      const to = tick(from, beats, steps, dt, now.current.auto);
      live.current = to;
      noise(from, to);
      if (from.at !== to.at || Math.floor(from.t * 2) !== Math.floor(to.t * 2)) show(to);
    }, 100);
    return () => window.clearInterval(id);
  }, [playing, over, beats, steps, noise]);
  /* 做的時候螢幕不要自己關掉 */
  useEffect(() => {
    if (!playing || over || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let on = true;
    const ask = () => {
      if (document.visibilityState !== 'visible') return;
      navigator.wakeLock.request('screen').then(
        (l) => {
          if (on) lock = l;
          else void l.release();
        },
        () => {},
      );
    };
    ask();
    document.addEventListener('visibilitychange', ask);
    return () => {
      on = false;
      document.removeEventListener('visibilitychange', ask);
      void lock?.release();
    };
  }, [playing, over]);
  /* 空白鍵暫停、左右鍵換段 */
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        el.closest('input, textarea, button, [role=switch]')
      )
        return;
      if (e.key === ' ') setPlaying((v) => !v);
      else if (e.key === 'ArrowRight') set(next(live.current, beats, steps));
      else if (e.key === 'ArrowLeft') set(back(live.current, beats, steps));
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, [beats, steps, set]);

  const b = beats[Math.min(run.at, beats.length - 1)];
  const time = useCallback(() => {
    const r = live.current;
    const beat = beats[Math.min(r.at, beats.length - 1)];
    if (!beat) return 0;
    const s = steps[beat.step]!;
    const more = now.current.playing ? Math.min(0.5, (performance.now() - last.current) / 1000) : 0;
    return demoAt(s, clipOf(s.clip)!, beat, r.t + more);
  }, [beats, steps]);

  /* 鏡頭數到一下：出聲，數滿就往下 */
  const heard = (n: number | null) => {
    setCounted(n);
    const beat = beats[live.current.at];
    if (!n || beat?.kind !== 'work') return;
    const full = n >= steps[beat.step]!.n;
    if (now.current.sound === 'voice') speak(String(n));
    else if (now.current.sound === 'beep' && !full) beep();
    if (full) set(next(live.current, beats, steps));
  };

  if (over || !b) return <Finish run={run} steps={steps} />;
  const s = steps[b.step]!;
  const c = clipOf(s.clip)!;
  const after = steps[b.step + 1];
  const tap = waits(b, steps, pace);
  const counting = b.kind === 'work' && s.by === 'reps';
  const seeing = camera && counted !== null;
  const count = seeing ? Math.min(s.n, counted) : Math.min(s.n, Math.floor(run.t / paceOf(c)) + 1);
  const left = Math.max(0, Math.ceil(b.seconds + run.extra - run.t));
  const word = { ready: '準備', work: sideText(s, b) || '做', turn: '換邊', rest: '休息' }[b.kind];
  const needs = needsOf(c);
  const done = run.at / beats.length;
  return (
    <div className="flex min-w-0 flex-col gap-4" data-testid="menu-player">
      <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
        <h2 className="m-0 min-w-0 basis-full truncate text-base font-bold sm:flex-1 sm:basis-0">
          {titleOf(d)}
        </h2>
        <span className="text-sm text-muted tabular-nums">
          第 {b.step + 1} 個，共 {steps.length} 個；大約還有{' '}
          {Math.max(1, Math.round(leftOf(run, beats) / 60))} 分鐘
        </span>
        <Button size="sm" icon={<X />} onClick={() => patchView({ running: false })}>
          不做了
        </Button>
      </div>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-surface-3"
        role="progressbar"
        aria-label="做了多少"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(done * 100)}
      >
        <div className="h-full bg-accent" style={{ width: `${done * 100}%` }} />
      </div>
      <div className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Mannequin
          clip={c.id}
          mirror={b.side === 1}
          time={time}
          aspect={1.15}
          maxHeight="min(44dvh, 640px)"
          label={`${c.name}的示範`}
          testId="menu-canvas"
        />
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-sm text-muted">
              {steps.some((x) => x.part !== s.part) ? PART_LABEL[s.part] : KIND_LABEL[d.setup.kind]}
              {s.sets > 1 && `，第 ${b.set + 1} 組，共 ${s.sets} 組`}
            </span>
            <h3 className="m-0 text-xl font-bold" data-testid="menu-now">
              {c.name}
            </h3>
            <span className="text-sm">
              {amountText(s)}
              {needs.length > 0 && `。要準備：${needs.join('、')}`}
            </span>
          </div>
          <div
            className={`flex flex-wrap items-center gap-x-5 gap-y-3 rounded-lg border px-4 py-3 ${
              b.kind === 'work' ? 'border-accent bg-accent-soft' : 'border-border bg-surface-2'
            }`}
          >
            <div className="flex flex-col gap-1">
              <span className="text-sm font-bold" data-testid="menu-kind">
                {word}
              </span>
              <span
                className="text-[3.25rem] leading-none font-bold tabular-nums"
                data-testid="menu-clock"
              >
                {counting ? `${count}` : clock(left)}
              </span>
              <span className="text-xs text-muted">
                {counting
                  ? `共 ${s.n} 下，${seeing ? '鏡頭幫你數' : '照示範的速度數'}`
                  : b.kind === 'work'
                    ? '還要撐多久'
                    : '之後開始'}
              </span>
            </div>
            <div className="ml-auto flex flex-wrap gap-2">
              <Button
                variant="primary"
                size="lg"
                icon={b.kind === 'work' ? <Check /> : <SkipForward />}
                onClick={() => {
                  wakeSound(sound);
                  set(next(live.current, beats, steps));
                }}
              >
                {b.kind === 'work' ? '做完了' : '直接開始'}
              </Button>
              {b.kind !== 'work' && (
                <Button
                  size="lg"
                  icon={<Plus />}
                  onClick={() => set({ ...live.current, extra: live.current.extra + 15 })}
                >
                  多 15 秒
                </Button>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              icon={playing ? <Pause /> : <Play />}
              onClick={() => {
                wakeSound(sound);
                setPlaying((v) => !v);
              }}
            >
              {playing ? '暫停' : '繼續'}
            </Button>
            <Button icon={<SkipBack />} onClick={() => set(back(live.current, beats, steps))}>
              上一段
            </Button>
            <Button
              icon={<SkipForward />}
              onClick={() => set(jump(live.current, beats, b.step + 1))}
            >
              跳過這個動作
            </Button>
          </div>
          {camera ? (
            <CameraCount
              clip={c.id}
              name={c.name}
              sex={sex}
              round={run.at}
              active={playing && counting}
              onCount={heard}
              onClose={() => {
                setCamera(false);
                setCounted(null);
              }}
            />
          ) : (
            s.by === 'reps' && (
              <div>
                <Button
                  icon={<Camera />}
                  onClick={() => {
                    wakeSound(sound);
                    setCamera(true);
                  }}
                >
                  用鏡頭數次數
                </Button>
              </div>
            )
          )}
          {tap && !seeing && (
            <p className="m-0 text-sm text-muted">
              照自己的速度做，做完按「做完了」。想讓它自己往下走，打開下面的「照節奏自動往下」。
            </p>
          )}
          <Section title="怎麼做" fixed>
            <ol className="m-0 flex list-decimal flex-col gap-1.5 pl-5 text-base leading-relaxed">
              {stepsOf(c).map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
            {c.mistakes.length > 0 && (
              <p className="m-0 text-sm text-muted">
                容易做錯：{c.mistakes.map((m) => m.name).join('、')}。
              </p>
            )}
            {careOf(c) && <p className="m-0 text-sm text-warning">{careOf(c)}</p>}
          </Section>
          {after && (
            <p className="m-0 flex items-center gap-3 text-sm">
              <img
                src={thumbUrl(after.clip)}
                alt=""
                className="h-12 w-16 rounded-md border border-border bg-surface-2 object-contain"
              />
              <span>
                下一個：<b>{clipOf(after.clip)!.name}</b>　{amountText(after)}
              </span>
            </p>
          )}
          <Section title="聲音與節奏" persistKey="gym-menu:sound" defaultOpen={false}>
            <SoundPick sound={sound} />
            <Toggle
              label="照節奏自動往下"
              checked={auto}
              onCheckedChange={(v) =>
                tool.edit((x) => {
                  x.auto = v;
                })
              }
            />
          </Section>
          <div className="flex flex-col gap-2">
            <Button icon={<ListOrdered />} onClick={() => setList((v) => !v)} aria-expanded={list}>
              {list ? '收起清單' : '看全部的動作'}
            </Button>
            {list && (
              <ol className="m-0 flex list-none flex-col p-0">
                {steps.map((x, i) => (
                  <li key={x.id}>
                    <button
                      type="button"
                      onClick={() => set(jump(live.current, beats, i))}
                      aria-current={i === b.step ? 'step' : undefined}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-md border-0 px-2 py-1.5 text-left text-sm text-fg hover:bg-surface-2 ${
                        i === b.step ? 'bg-accent-soft font-bold' : 'bg-transparent'
                      }`}
                    >
                      <span className="w-5 text-right text-muted tabular-nums">{i + 1}</span>
                      <span className="min-w-0 flex-1">{clipOf(x.clip)!.name}</span>
                      <span className="text-xs text-muted">
                        {run.sets[i]! >= x.sets ? '做完了' : amountText(x)}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
export function SoundPick({ sound }: { sound: Sound }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm">提醒的聲音</span>
      <Chips
        aria-label="提醒的聲音"
        items={SOUNDS.filter((v) => v !== 'voice' || canSpeak()).map((value) => ({
          value,
          label: SOUND_LABEL[value],
        }))}
        value={sound}
        onPick={(v) => {
          wakeSound(v as Sound);
          tool.edit((x) => {
            x.sound = v as Sound;
          });
          if (v === 'voice') speak('下一個，深蹲');
          else if (v === 'beep') window.setTimeout(() => beep(true), 60);
        }}
      />
    </div>
  );
}

/* ---------- 做完 ---------- */

function Finish({ run, steps }: { run: Run; steps: readonly Step[] }) {
  const toast = useToast();
  const plan = planTool.use((v) => v);
  const title = tool.use((d) => titleOf(d));
  const { unit } = plan;
  const did = steps
    .map((s, i) => ({ s, sets: Math.min(s.sets, run.sets[i]!) }))
    .filter((v) => v.sets > 0);
  const minutes = Math.max(1, Math.round(run.spent / 60));
  const kcal = burnOf(
    did.map(({ s, sets }) => ({ ...s, sets })),
    plan.me.weight,
  );
  /* 一進來就記一次「做完」，之後再按「記下來」記每一組 */
  const wrote = useRef(false);
  useEffect(() => {
    if (wrote.current || !did.length) return;
    wrote.current = true;
    tool.edit((d) => {
      d.done = [...d.done, { id: uid(), date: today(), title, minutes, kcal }].slice(-MAX_DONE);
    });
  }, [did.length, title, minutes, kcal]);
  const main = did.filter(({ s }) => s.part === 'main');
  const [rows, setRows] = useState(() =>
    main.map(({ s, sets }) => {
      const c = clipOf(s.clip)!;
      const before = lastOf(plan.log, s.clip);
      /* 用秒數記的動作，照次數做的換成秒數 */
      const n = bySeconds(c) && s.by === 'reps' ? Math.round(s.n * paceOf(c)) : s.n;
      return { clip: s.clip, sets, n, kg: before?.kg ?? firstWeight(c, plan), on: true };
    }),
  );
  const change = (i: number, v: Partial<(typeof rows)[number]>) =>
    setRows((list) => list.map((x, k) => (k === i ? { ...x, ...v } : x)));
  const picked = rows.filter((r) => r.on);
  const save = () => {
    const best: string[] = [];
    const date = today();
    planTool.edit((v) => {
      for (const r of picked)
        for (let k = 0; k < r.sets; k++)
          if (addEntry(v, { clip: r.clip, date, kg: r.kg, n: r.n })) best.push(r.clip);
    });
    toast({
      title: best.length
        ? `記下來了。新紀錄：${best.map((id) => clipOf(id)!.name).join('、')}`
        : '記到「訓練表與紀錄」了',
      tone: 'success',
    });
    patchView({ running: false });
  };
  const textOf = (r: (typeof rows)[number]) =>
    entryText({ id: '', clip: r.clip, date: today(), kg: r.kg, n: r.n } satisfies Entry, unit);
  return (
    <div className="mx-auto flex w-full max-w-2xl min-w-0 flex-col gap-4" data-testid="menu-finish">
      <h2 className="m-0 text-2xl font-bold">
        {did.length ? '做完了，辛苦了！' : '這次沒有做完任何一組'}
      </h2>
      {did.length > 0 && (
        <p className="m-0">
          一共 {minutes} 分鐘，{did.length} 個動作，大約用掉 {kcal} 大卡（照體重{' '}
          {toUnit(plan.me.weight, unit)} {unit} 估的概數）。
        </p>
      )}
      {rows.length > 0 && (
        <Section
          title="記下每一組"
          fixed
          description="填這次拿多重、做幾下；不想記的關掉。之後在「訓練表與紀錄」看得到進步。"
        >
          <ul className="m-0 flex list-none flex-col p-0">
            {rows.map((r, i) => {
              const c = clipOf(r.clip)!;
              return (
                <li
                  key={r.clip}
                  className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-border py-2 last:border-b-0"
                >
                  <span className="flex min-w-40 flex-1 flex-col items-start gap-0.5">
                    <Toggle
                      label={c.name}
                      checked={r.on}
                      onCheckedChange={(on) => change(i, { on })}
                    />
                    <span className="text-xs text-muted">
                      {r.sets} 組，{textOf(r)}
                    </span>
                  </span>
                  <NumberInput
                    aria-label={`${c.name}的重量`}
                    className="w-28"
                    size="sm"
                    min={0}
                    max={unit === 'kg' ? 500 : 1100}
                    step={unit === 'kg' ? 0.5 : 1}
                    precision={1}
                    unit={unit}
                    disabled={!r.on}
                    value={toUnit(r.kg, unit)}
                    onChange={(v) => change(i, { kg: toKg(v, unit) })}
                  />
                  <NumberInput
                    aria-label={`${c.name}做了多少`}
                    className="w-24"
                    size="sm"
                    min={1}
                    max={bySeconds(c) ? 7200 : 500}
                    unit={bySeconds(c) ? '秒' : '下'}
                    disabled={!r.on}
                    value={r.n}
                    onChange={(n) => change(i, { n })}
                  />
                </li>
              );
            })}
          </ul>
        </Section>
      )}
      <div className="flex flex-wrap gap-2">
        {rows.length > 0 && (
          <Button variant="primary" icon={<NotebookPen />} disabled={!picked.length} onClick={save}>
            記下來
          </Button>
        )}
        <Button onClick={() => patchView({ running: false })}>回到菜單</Button>
      </div>
    </div>
  );
}
