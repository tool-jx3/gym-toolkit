/** 哪裡緊：點身體上緊的地方，看怎麼按、按多久、什麼時候不要按，再接著拉（規格 3.15） */
import { ListPlus, PersonStanding } from 'lucide-react';
import { Button, Chips, Notice, Section, useToast } from '@/ui';
import { applyClip } from './actions';
import { RELIEF_CREDIT } from './care';
import { clipOf } from './catalog';
import { needsOf } from './howto';
import { addToMenu, menuOf } from './link';
import { tool } from './model';
import { AREAS, type Area, areaOf, RULES, TRUTH } from './relief';
import back from './relief/back.webp';
import front from './relief/front.webp';
import { amountOf } from './routine';
import { patchView, useView } from './session';
import { thumbUrl } from './thumbs';

function pick(a: Area): void {
  patchView({ area: a.id });
  const first = a.press[0] ?? a.move[0];
  if (first) applyClip(first);
}
function Body({ side, area }: { side: 'front' | 'back'; area: string }) {
  return (
    <figure className="m-0 min-w-0">
      <div className="relative mx-auto max-w-52">
        <img
          src={side === 'front' ? front : back}
          width={480}
          height={1080}
          alt={side === 'front' ? '身體的正面' : '身體的背面'}
          className="block h-auto w-full"
        />
        {AREAS.filter((a) => a.spot[0] === side).flatMap((a) =>
          /* 左右都點得到；鍵盤與朗讀只算一個 */
          [a.spot[1], 100 - a.spot[1]].map((x) => (
            <button
              key={`${a.id}${x}`}
              type="button"
              title={a.name}
              aria-label={x > 50 ? undefined : a.name}
              aria-hidden={x > 50 || undefined}
              tabIndex={x > 50 ? -1 : undefined}
              aria-pressed={area === a.id}
              onClick={() => pick(a)}
              style={{ left: `${x}%`, top: `${a.spot[2]}%` }}
              className="group -translate-x-1/2 -translate-y-1/2 absolute flex size-6 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0"
            >
              <span className="size-3.5 rounded-full border-2 border-white bg-accent opacity-80 shadow group-hover:scale-125 group-aria-pressed:size-5 group-aria-pressed:bg-danger group-aria-pressed:opacity-100" />
            </button>
          )),
        )}
      </div>
      <figcaption className="text-center text-xs text-muted">
        {side === 'front' ? '正面' : '背面'}
      </figcaption>
    </figure>
  );
}
function Moves({ ids }: { ids: readonly string[] }) {
  const now = tool.use((d) => d.clip);
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {ids.map((id) => {
        const c = clipOf(id)!;
        const needs = needsOf(c);
        return (
          <li key={id}>
            <button
              type="button"
              aria-pressed={now === id}
              onClick={() => applyClip(id)}
              className="flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-md border border-border bg-surface-2 p-1.5 text-left text-fg hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent-soft"
            >
              <img src={thumbUrl(id)} alt="" className="h-12 w-20 shrink-0 object-contain" />
              <span className="flex min-w-0 flex-col text-sm">
                <b>{c.name}</b>
                <span className="text-xs text-muted">
                  {amountOf(c, c.group === 'massage' ? 'all' : 'stretch')}
                  {needs.length ? `。要準備：${needs.join('、')}` : ''}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
function Card({ a }: { a: Area }) {
  const toast = useToast();
  const all = [...a.press, ...a.move];
  return (
    <div className="flex min-w-0 flex-col gap-4" data-testid="relief-card">
      <Section title={a.name} fixed>
        <p className="m-0 text-sm">{a.feel}</p>
        <p className="m-0 text-sm text-muted">常見的原因：{a.why}</p>
        <Notice tone="warning">
          <b>不要這樣按：</b>
          {a.avoid}
        </Notice>
        <Notice>
          <b>要看醫生：</b>
          {a.doctor}
        </Notice>
      </Section>
      {a.press.length > 0 && (
        <Section title="先按" fixed description="按一個，畫面上的人就示範給你看。">
          <Moves ids={a.press} />
        </Section>
      )}
      <Section title={a.press.length ? '再拉、動一動' : '用拉的'} fixed>
        <Moves ids={a.move} />
      </Section>
      <div className="flex flex-wrap gap-2">
        <Button
          icon={<PersonStanding />}
          onClick={() => menuOf(`放鬆：${a.name.replace(/（.*/, '')}`, all)}
        >
          排成菜單跟著做
        </Button>
        <Button
          icon={<ListPlus />}
          onClick={async () => {
            let full = false;
            for (const id of all) full = !(await addToMenu(id)) || full;
            toast(
              full
                ? { title: '菜單排滿了，先到「菜單」拿掉幾個。', tone: 'warning' }
                : { title: `${all.length} 個動作加到現在的菜單了`, tone: 'success' },
            );
          }}
        >
          加到現在的菜單
        </Button>
      </div>
    </div>
  );
}
export function ReliefTab() {
  const id = useView((s) => s.data.area);
  const area = areaOf(id);
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Section title="點緊的地方" fixed>
        <div className="grid grid-cols-2 gap-2">
          <Body side="front" area={id} />
          <Body side="back" area={id} />
        </div>
        <Chips
          aria-label="緊的地方"
          items={AREAS.map((a) => ({ value: a.id, label: a.name }))}
          value={id}
          onPick={(v) => {
            const a = areaOf(v);
            if (a) pick(a);
          }}
        />
      </Section>
      {area && <Card key={area.id} a={area} />}
      <Section title="怎麼按" fixed>
        <ul className="m-0 flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed">
          {RULES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="m-0 text-sm text-muted">{TRUTH}</p>
        <p className="m-0 text-xs text-muted">{RELIEF_CREDIT}</p>
      </Section>
    </div>
  );
}
