/** 菜單：排一次的訓練（暖身、主要的動作、收操），跟著做，留著下次用。規格：docs/menu.md */
import {
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  ClipboardCopy,
  Dices,
  FolderOpen,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { useDeferredValue, useMemo } from 'react';
import { copyText } from '@/core/files';
import { openPart } from '@/core/parts';
import { clipOf, LEVELS } from '@/motion/catalog';
import { needsOf } from '@/motion/howto';
import { showClip } from '@/motion/link';
import { thumbUrl } from '@/motion/thumbs';
import { type Thumbs, useThumbs } from '@/motion/useThumbs';
import { dayName, tool as planTool, today } from '@/plan/model';
import { GOALS, type Goal, KITS, type KitId } from '@/plan/program';
import { byText } from '@/plan/reasons';
import { patchView as patchPlan } from '@/plan/session';
import { GOAL_LABEL, KIT_LABEL, S as PLAN } from '@/plan/strings';
import { Button, IconButton, Notice, NumberInput, Section, useToast } from '@/ui';
import { DocToolShell } from '@/ui/DocToolShell';
import { createDocFields } from '@/ui/docFields';
import { PicturePdfButton } from '@/ui/PicturePdf';
import { PictureToolShell } from '@/ui/PictureToolShell';
import { A4, menuPicture, menuText, minutesOf } from './art';
import {
  burnOf,
  FOCUS,
  KINDS,
  type Kind,
  MINUTES,
  PARTS,
  type Part,
  type Step,
  trained,
} from './build';
import {
  fromPlan,
  keep,
  MAX_N,
  type MenuDoc,
  moveStep,
  open,
  rebuild,
  swapAt,
  takeReady,
  titleOf,
  tool,
  weekOf,
} from './model';
import { Player, SoundPick } from './Player';
import { MENU_WHY } from './reasons';
import { patchView, type TabId, useView } from './session';
import { wakeSound } from './sound';
import { KIND_LABEL, LEVEL_TEXT, PART_LABEL, READY, S } from './strings';

const F = createDocFields(tool);

/* ---------- 排菜單 ---------- */

/** 換了設定就重排 */
const set = (fn: (d: MenuDoc) => void) => (d: MenuDoc) => {
  fn(d);
  rebuild(d);
};
function SetupSection() {
  const kind = tool.use((d) => d.setup.kind);
  return (
    <Section
      title="想做什麼"
      fixed
      description="換了就重新排；自己加的動作會留著。按復原可以回到剛才的菜單。"
    >
      <F.Seg<Kind>
        label="哪一類"
        get={(d) => d.setup.kind}
        set={(d, v) =>
          set((x) => {
            x.setup.kind = v;
            x.setup.focus = 'full';
            x.title = '';
          })(d)
        }
        options={KINDS.map((value) => ({ value, label: KIND_LABEL[value] }))}
      />
      <F.Pick
        label="重點"
        get={(d) => d.setup.focus}
        set={(d, v) =>
          set((x) => {
            x.setup.focus = v;
            x.title = '';
          })(d)
        }
        options={FOCUS[kind].map((f) => ({ value: f.id, label: f.name }))}
      />
      <F.Seg
        label="大約幾分鐘"
        get={(d) => String(d.setup.minutes)}
        set={(d, v) =>
          set((x) => {
            x.setup.minutes = Number(v);
            x.title = '';
          })(d)
        }
        options={MINUTES.map((n) => ({ value: String(n), label: String(n) }))}
      />
      {kind === 'lift' && (
        <>
          <F.Seg<KitId>
            label="有什麼器材"
            get={(d) => d.setup.kit}
            set={(d, v) =>
              set((x) => {
                x.setup.kit = v;
              })(d)
            }
            options={KITS.map((value) => ({ value, label: KIT_LABEL[value] }))}
          />
          <F.Seg<Goal>
            label="想練什麼"
            get={(d) => d.setup.goal}
            set={(d, v) =>
              set((x) => {
                x.setup.goal = v;
              })(d)
            }
            options={GOALS.map((value) => ({ value, label: GOAL_LABEL[value] }))}
          />
        </>
      )}
      <F.Seg
        label="多難"
        get={(d) => String(d.setup.level)}
        set={(d, v) =>
          set((x) => {
            x.setup.level = Number(v);
          })(d)
        }
        options={LEVELS.map((_, i) => ({ value: String(i), label: LEVEL_TEXT[i]! }))}
      />
      {kind === 'lift' && (
        <>
          <F.Switch
            label="先暖身"
            get={(d) => d.setup.warm}
            set={(d, v) =>
              set((x) => {
                x.setup.warm = v;
              })(d)
            }
          />
          <F.Switch
            label="最後收操伸展"
            get={(d) => d.setup.cool}
            set={(d, v) =>
              set((x) => {
                x.setup.cool = v;
              })(d)
            }
          />
          <F.Switch
            label="收操加按摩"
            hint="照練到的地方加一、兩個。有的要用網球或滾筒。"
            get={(d) => d.setup.soft}
            set={(d, v) =>
              set((x) => {
                x.setup.soft = v;
                if (v) x.setup.cool = true;
              })(d)
            }
          />
        </>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          icon={<Dices />}
          onClick={() =>
            tool.edit(
              set((x) => {
                x.setup.turn = (x.setup.turn + 1) % 1000;
              }),
            )
          }
        >
          換一批動作
        </Button>
        <Button
          icon={<Plus />}
          onClick={async () => {
            const session = await import('@/motion/session');
            session.patchView({ tab: 'clips' });
            openPart('gym-motion');
          }}
        >
          去「動作」挑
        </Button>
      </div>
    </Section>
  );
}
function ReadySection() {
  const title = tool.use((d) => d.title);
  return (
    <Section title="現成的菜單" persistKey="gym-menu:ready">
      <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2">
        {READY.map((r) => (
          <li key={r.name}>
            <button
              type="button"
              aria-pressed={title === r.name}
              onClick={() => tool.edit((d) => takeReady(d, r.name, r.setup))}
              className="flex size-full cursor-pointer flex-col gap-0.5 rounded-md border border-border bg-surface-2 px-3 py-2 text-left text-fg hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent-soft"
            >
              <b className="text-sm">{r.name}</b>
              <span className="text-xs text-muted">
                {r.setup.minutes} 分鐘，{r.about}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Section>
  );
}
function Row({ s, first, last }: { s: Step; first: boolean; last: boolean }) {
  const toast = useToast();
  const c = clipOf(s.clip)!;
  const change = (fn: (x: Step) => void) =>
    tool.edit((d) => {
      const x = d.steps.find((v) => v.id === s.id);
      if (x) fn(x);
    });
  const needs = needsOf(c);
  return (
    <li className="flex min-w-0 flex-col gap-2 border-b border-border py-2 last:border-b-0">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={() => void showClip(c.id)}
          aria-label={`看${c.name}怎麼做`}
          title="看怎麼做"
          className="h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-md border border-border bg-surface-2 p-0 hover:border-accent"
        >
          <img src={thumbUrl(c.id)} alt="" className="size-full object-contain" />
        </button>
        <span className="flex min-w-0 flex-1 flex-col text-sm">
          <b>{c.name}</b>
          <span className="text-xs text-muted">
            {[s.pick ? '自己加的' : '', needs.length ? `要準備：${needs.join('、')}` : '']
              .filter(Boolean)
              .join('。')}
          </span>
        </span>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-2">
        <NumberInput
          size="sm"
          className="w-20"
          aria-label={`${c.name}做幾組`}
          unit="組"
          min={1}
          max={10}
          value={s.sets}
          onChange={(v) =>
            change((x) => {
              x.sets = v;
              if (v > 1 && !x.rest) x.rest = 15;
            })
          }
        />
        <NumberInput
          size="sm"
          className="w-24"
          aria-label={`${c.name}每組${s.by === 'reps' ? '幾下' : '幾秒'}`}
          unit={s.by === 'reps' ? '下' : '秒'}
          min={1}
          max={MAX_N[s.by]}
          step={s.by === 'reps' ? 1 : 5}
          value={s.n}
          onChange={(v) =>
            change((x) => {
              x.n = v;
            })
          }
        />
        {(s.sets > 1 || s.rest > 0) && (
          <span className="flex items-center gap-1 text-xs text-muted">
            休息
            <NumberInput
              size="sm"
              className="w-24"
              aria-label={`${c.name}休息幾秒`}
              unit="秒"
              min={0}
              max={600}
              step={5}
              value={s.rest}
              onChange={(v) =>
                change((x) => {
                  x.rest = v;
                })
              }
            />
          </span>
        )}
        <span className="ml-auto flex shrink-0 gap-1">
          <IconButton
            size="sm"
            label={`${c.name}：往前移`}
            icon={<ArrowUp />}
            disabled={first}
            onClick={() => tool.edit((d) => moveStep(d, s.id, -1))}
          />
          <IconButton
            size="sm"
            label={`${c.name}：往後移`}
            icon={<ArrowDown />}
            disabled={last}
            onClick={() => tool.edit((d) => moveStep(d, s.id, 1))}
          />
          <IconButton
            size="sm"
            label={`${c.name}：換一個`}
            icon={<RefreshCw />}
            onClick={() => {
              let ok = false;
              tool.edit((d) => {
                ok = swapAt(d, s.id);
              });
              if (!ok) toast({ title: '沒有別的動作可以換了', tone: 'warning' });
            }}
          />
          <IconButton
            size="sm"
            label={`${c.name}：拿掉`}
            icon={<X />}
            onClick={() =>
              tool.edit((d) => {
                d.steps = d.steps.filter((x) => x.id !== s.id);
              })
            }
          />
        </span>
      </div>
    </li>
  );
}
function PartSection({ part }: { part: Part }) {
  const all = tool.use((d) => d.steps);
  const list = all.filter((s) => s.part === part);
  if (!list.length) return null;
  return (
    <Section
      title={`${PART_LABEL[part]}（${list.length} 個）`}
      summary={`大約 ${minutesOf(list)} 分鐘`}
      persistKey={`gym-menu:${part}`}
    >
      <ul className="m-0 flex list-none flex-col p-0" data-testid={`menu-${part}`}>
        {list.map((s, i) => (
          <Row key={s.id} s={s} first={!i} last={i === list.length - 1} />
        ))}
      </ul>
    </Section>
  );
}
function WhySection() {
  return (
    <Section title="為什麼這樣排" defaultOpen={false} persistKey="gym-menu:why">
      <dl className="m-0 flex flex-col gap-3 text-sm" data-testid="menu-why">
        {MENU_WHY.map((r) => (
          <div key={r.part}>
            <dt className="font-bold">{PART_LABEL[r.part]}</dt>
            <dd className="m-0">{r.why}</dd>
            <dd className="m-0 text-xs text-muted">{byText(r.by)}</dd>
          </div>
        ))}
      </dl>
      <div>
        <Button
          onClick={() => {
            patchPlan({ tab: 'why' });
            openPart('gym-plan');
          }}
        >
          看一週怎麼安排與依據的資料
        </Button>
      </div>
    </Section>
  );
}
function MenuTab() {
  const lift = tool.use((d) => d.setup.kind === 'lift');
  const empty = tool.use((d) => !d.steps.length);
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <ReadySection />
      <SetupSection />
      {PARTS.map((p) => (
        <PartSection key={p} part={p} />
      ))}
      {lift && !empty && <WhySection />}
      {empty && <Notice>菜單上沒有動作。按「換一批動作」重排，或去「動作」挑。</Notice>}
    </div>
  );
}

/* ---------- 我的菜單 ---------- */

function MineTab() {
  const toast = useToast();
  const saved = tool.use((d) => d.saved);
  const done = tool.use((d) => d.done);
  const plan = planTool.use((d) => d);
  const week = weekOf(done, today());
  const list = [...done].reverse().slice(0, 30);
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Section title={`留著的菜單（${saved.length} 份）`} fixed>
        <Keep />
        {saved.length > 0 && (
          <ul className="m-0 flex list-none flex-col p-0" data-testid="menu-saved">
            {saved.map((s) => (
              <li
                key={s.id}
                className="flex min-w-0 items-center gap-2 border-b border-border py-2 text-sm last:border-b-0"
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <b>{s.title}</b>
                  <span className="text-xs text-muted">
                    {KIND_LABEL[s.setup.kind]}，{s.steps.length} 個動作，大約 {minutesOf(s.steps)}{' '}
                    分鐘
                  </span>
                </span>
                <Button
                  size="sm"
                  icon={<FolderOpen />}
                  onClick={() => {
                    tool.edit((d) => open(d, s.id));
                    patchView({ tab: 'menu' });
                  }}
                >
                  打開
                </Button>
                <IconButton
                  size="sm"
                  label={`刪掉「${s.title}」`}
                  icon={<Trash2 />}
                  onClick={() =>
                    tool.edit((d) => {
                      d.saved = d.saved.filter((x) => x.id !== s.id);
                    })
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </Section>
      <Section
        title="從一週的訓練表帶進來"
        fixed
        description="「訓練表與紀錄」排好的每一天，前後加上暖身與收操。"
      >
        <div className="flex flex-wrap gap-2">
          {plan.plan.map((day, i) => (
            <Button
              key={day.id}
              size="sm"
              disabled={!day.items.length}
              onClick={() => {
                tool.edit((d) => fromPlan(d, plan, day.id));
                patchView({ tab: 'menu' });
                toast({ title: `換成「${dayName(day, i)}」了`, tone: 'success' });
              }}
            >
              {dayName(day, i)}
            </Button>
          ))}
        </div>
      </Section>
      <Section title="做過的" fixed>
        {list.length ? (
          <>
            <p className="m-0 text-sm" data-testid="menu-week">
              這七天做了 {week.times} 次，一共 {week.minutes} 分鐘。
            </p>
            <ul className="m-0 flex list-none flex-col p-0 text-sm" data-testid="menu-done">
              {list.map((x) => (
                <li key={x.id} className="flex items-center gap-3 py-1">
                  <span className="text-muted tabular-nums">{x.date}</span>
                  <span className="min-w-0 flex-1 truncate">{x.title}</span>
                  <span className="tabular-nums">{x.minutes} 分鐘</span>
                  <IconButton
                    size="sm"
                    label={`刪掉 ${x.date} 的「${x.title}」`}
                    icon={<Trash2 />}
                    onClick={() =>
                      tool.edit((d) => {
                        d.done = d.done.filter((v) => v.id !== x.id);
                      })
                    }
                  />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="m-0 text-sm text-muted">跟著做完一次，這裡就會記下來。</p>
        )}
      </Section>
    </div>
  );
}
function Keep() {
  const toast = useToast();
  const title = tool.use((d) => titleOf(d));
  return (
    <>
      <F.Text
        label="現在這份叫什麼"
        placeholder={title}
        maxLength={40}
        get={(d) => d.title}
        set={(d, v) => {
          d.title = v;
        }}
      />
      <div>
        <Button
          icon={<BookmarkPlus />}
          onClick={() => {
            tool.edit(keep);
            toast({ title: `「${title}」留下來了`, tone: 'success' });
          }}
        >
          留著這份菜單
        </Button>
      </div>
    </>
  );
}

/* ---------- 整頁 ---------- */

function Output({ d, thumbs, waiting }: { d: MenuDoc; thumbs: Thumbs; waiting: boolean }) {
  const toast = useToast();
  return (
    <Section title="印出來、貼到別的地方" fixed>
      <F.Switch label="寫上做法" {...F.on('how')} />
      <div className="flex flex-wrap gap-2">
        <PicturePdfButton
          label="菜單存成 PDF（A4）"
          name={titleOf(d)}
          size={A4}
          build={() => [{ picture: menuPicture(d, thumbs) }]}
          disabled={waiting ? '動作的圖還在下載' : null}
          testId="menu-pdf"
        />
        <Button
          icon={<ClipboardCopy />}
          onClick={async () => {
            const ok = await copyText(menuText(d));
            toast(
              ok
                ? { title: '菜單複製好了', tone: 'success' }
                : { title: '複製失敗', tone: 'danger' },
            );
          }}
        >
          複製成文字
        </Button>
      </div>
    </Section>
  );
}
export function App() {
  const d = useDeferredValue(tool.use((v) => v));
  const { tab, running } = useView((s) => s.data);
  const kg = planTool.use((v) => v.me.weight);
  const ids = useMemo(() => [...new Set(d.steps.map((s) => s.clip))], [d.steps]);
  const { thumbs, waiting } = useThumbs(ids);
  const views = useMemo(
    () => [
      { value: 'menu', label: '菜單', name: titleOf(d), picture: () => menuPicture(d, thumbs) },
    ],
    [d, thumbs],
  );
  if (running)
    return (
      <DocToolShell tool={tool} usage={S.usage} settings={null} preview={null} body={<Player />} />
    );
  const names = trained(d.steps);
  const { kind } = d.setup;
  return (
    <PictureToolShell
      tool={tool}
      id="menu"
      name={S.name}
      usage={S.usage}
      tab={tab}
      onTab={(t) => patchView({ tab: t as TabId })}
      tabs={[
        { value: 'menu', label: '排菜單', content: <MenuTab /> },
        { value: 'mine', label: '我的菜單', content: <MineTab /> },
      ]}
      views={views}
      waiting={waiting}
      output={<Output d={d} thumbs={thumbs} waiting={waiting} />}
      above={
        <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2">
          <Button
            variant="primary"
            size="lg"
            icon={<Play />}
            disabled={!d.steps.length}
            onClick={() => {
              wakeSound(d.sound);
              patchView({ running: true });
              window.scrollTo(0, 0);
            }}
          >
            開始跟著做
          </Button>
          <span className="text-sm" data-testid="menu-total">
            {d.steps.length} 個動作，大約 {minutesOf(d.steps)} 分鐘、{burnOf(d.steps, kg)} 大卡
          </span>
          <SoundPick sound={d.sound} />
        </div>
      }
      below={`${names.length ? `${kind === 'massage' ? '按到' : '主要練到'}：${names.join('、')}。` : ''}${PLAN.care}`}
      stage={{ maxViewportHeight: 'min(78dvh, 980px)', sharp: true }}
    />
  );
}
