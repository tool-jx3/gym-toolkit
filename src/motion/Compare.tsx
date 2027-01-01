/** 兩個動作並排：一起播放，比用到的肌肉、難度、器材。 */
import { ArrowLeftRight, Pause, Play } from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Button, Section, TemplateGallery, type TemplateItem } from '@/ui';
import { applyClip } from './actions';
import {
  alike,
  CLIPS,
  type Clip,
  clipOf,
  FORCES,
  finds,
  GROUP_LABEL,
  GROUPS,
  LEVELS,
  MUSCLES,
  similar,
} from './catalog';
import { needsOf, oneSide } from './howto';
import { Mannequin } from './Mannequin';
import { clipNow, tool } from './model';
import { amountOf } from './routine';
import { patchView, useView } from './session';
import { thumbUrl } from './thumbs';

const ITEMS: TemplateItem<Clip>[] = CLIPS.map((c) => ({
  id: c.id,
  name: c.name,
  description: c.muscles
    .slice(0, 3)
    .map(([i]) => MUSCLES[i])
    .join('、'),
  thumbnail: thumbUrl(c.id),
  tags: [GROUP_LABEL[c.group]],
  data: c,
}));
/** 比較的另一個：選過的，不然是最像的 */
const otherOf = (c: Clip, id: string): Clip => {
  const other = clipOf(id);
  return other && other.id !== c.id ? other : similar(c, 1)[0]!;
};
const pick = (id: string) => patchView({ other: id });

export function CompareTab() {
  const clip = tool.use(clipNow);
  const other = otherOf(
    clip,
    useView((s) => s.data.other),
  );
  const near = useMemo(() => similar(clip, 8), [clip]);
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Section title={`練差不多地方的：${clip.name}`} fixed>
        <ul
          className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-4 lg:grid-cols-2"
          data-testid="gym-similar"
        >
          {near.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                aria-pressed={c.id === other.id}
                onClick={() => pick(c.id)}
                className="flex size-full cursor-pointer flex-col items-center gap-1 rounded-md border border-border bg-surface-2 p-2 text-fg hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent-soft"
              >
                <img src={thumbUrl(c.id)} alt="" className="h-16 w-full object-contain" />
                <span className="text-sm">{c.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="或自己找一個" persistKey="gym-motion:other">
        <TemplateGallery
          aria-label="要比較的動作"
          templates={ITEMS}
          activeId={other.id}
          confirm={false}
          size="sm"
          defaultTag={GROUP_LABEL[clip.group]}
          tagOrder={GROUPS.map((g) => GROUP_LABEL[g])}
          search={{
            label: '找要比較的動作',
            placeholder: '找動作：深蹲、啞鈴、squat、胸肌…',
            match: (t, q) => finds(t.data, q),
            empty: '這一類裡找不到。換成「全部」再找一次。',
          }}
          onApply={(t) => pick(t.id)}
        />
      </Section>
    </div>
  );
}

function Bar({ share, top, flip }: { share: number; top: number; flip?: boolean }) {
  return (
    <span className={`flex items-center gap-2 ${flip ? 'flex-row-reverse' : ''}`}>
      <span className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-sm bg-surface-3">
        <span
          className={`block h-full bg-accent ${flip ? 'ml-auto' : ''}`}
          style={{ width: `${(share / top) * 100}%` }}
        />
      </span>
      <span className="w-9 text-xs text-muted tabular-nums">{Math.round(share * 100)}%</span>
    </span>
  );
}
export function Compare() {
  const a = tool.use(clipNow);
  const b = otherOf(
    a,
    useView((s) => s.data.other),
  );
  const [playing, setPlaying] = useState(true);
  /* 播了多久；暫停時停在那裡 */
  const clock = useRef({ from: performance.now(), held: 0 });
  const time = useCallback(
    () => (playing ? (performance.now() - clock.current.from) / 1000 : clock.current.held),
    [playing],
  );
  const toggle = () => {
    const now = performance.now();
    if (playing) clock.current.held = (now - clock.current.from) / 1000;
    else clock.current.from = now - clock.current.held * 1000;
    setPlaying(!playing);
  };
  const shareOf = (c: Clip, m: number) => c.muscles.find(([k]) => k === m)?.[1] ?? 0;
  const muscles = [...new Set([...a.muscles, ...b.muscles].map(([m]) => m))]
    .filter((m) => Math.max(shareOf(a, m), shareOf(b, m)) >= 0.04)
    .sort((x, y) => shareOf(a, y) + shareOf(b, y) - shareOf(a, x) - shareOf(b, x));
  const top = Math.max(...muscles.flatMap((m) => [shareOf(a, m), shareOf(b, m)]), 0.01);
  const rows: [string, (c: Clip) => string][] = [
    ['難度', (c) => LEVELS[c.level]!],
    ['怎麼用力', (c) => FORCES[c.force]!],
    ['一次動幾個關節', (c) => (c.compound ? '好幾個，用到的肌肉多' : '一個，專心練一個地方')],
    ['做哪一邊', (c) => (oneSide(c) ? '左右分開做' : '兩邊一起')],
    ['要準備', (c) => needsOf(c).join('、') || '不用器材'],
    ['做多少', (c) => amountOf(c, 'all')],
  ];
  const same = Math.round(alike(a, b) * 100);
  return (
    <div className="flex min-w-0 flex-col gap-4" data-testid="gym-compare">
      <div className="grid min-w-0 grid-cols-2 gap-3">
        {[a, b].map((c, i) => (
          <div key={i ? 'b' : 'a'} className="flex min-w-0 flex-col gap-2">
            <h3 className="m-0 text-base font-bold">{c.name}</h3>
            <Mannequin
              clip={c.id}
              time={time}
              aspect={0.9}
              maxHeight="min(48dvh, 560px)"
              label={`${c.name}的示範`}
              testId={`gym-compare-${i ? 'b' : 'a'}`}
            />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button icon={playing ? <Pause /> : <Play />} onClick={toggle}>
          {playing ? '暫停' : '播放'}
        </Button>
        <Button
          icon={<ArrowLeftRight />}
          onClick={() => {
            pick(a.id);
            applyClip(b.id);
          }}
        >
          左右對調
        </Button>
      </div>
      <p className="m-0 text-sm">
        用到的肌肉有 <b>{same}%</b> 像。
        {same >= 85
          ? '練的地方差不多，可以互相替換。'
          : same >= 55
            ? '重點不太一樣，可以排在一起。'
            : '練的是不同的地方。'}
      </p>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 text-sm">
        {muscles.map((m) => (
          <div key={m} className="contents">
            <Bar share={shareOf(a, m)} top={top} flip />
            <span className="text-center">{MUSCLES[m]}</span>
            <Bar share={shareOf(b, m)} top={top} />
          </div>
        ))}
      </div>
      <table className="w-full table-fixed border-collapse text-sm">
        <thead>
          <tr>
            <th scope="col" className="w-28 border-b border-border py-1.5 text-left">
              <span className="sr-only">比什麼</span>
            </th>
            {[a, b].map((c) => (
              <th key={c.id} scope="col" className="border-b border-border px-2 py-1.5 text-left">
                {c.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, of]) => (
            <tr key={name}>
              <th
                scope="row"
                className="border-b border-border py-1.5 text-left font-normal text-muted"
              >
                {name}
              </th>
              {[a, b].map((c) => (
                <td key={c.id} className="border-b border-border px-2 py-1.5 align-top">
                  {of(c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
