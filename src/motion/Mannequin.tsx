/** 只用來看的立體示範：給它動作和時間，自己下載、取景、播放。菜單的「跟著做」與兩個動作的比較用。 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { FOV } from '@/core/paint/stage';
import { Button, Notice } from '@/ui';
import { Viewport3D } from '@/ui/Viewport3D';
import { clipOf } from './catalog';
import { type Kit, loadKit } from './library';
import { type GymDoc, paintOf, shotAt, tool } from './model';
import { aimLook, GymStage } from './stage';
import { S } from './strings';

export function Mannequin({
  clip,
  mirror = false,
  time,
  aspect = 1,
  maxHeight,
  label,
  testId,
}: {
  clip: string;
  /** 左右相反（單邊的動作換邊） */
  mirror?: boolean;
  /** 現在演到動作的第幾秒；每一格都會問 */
  time: () => number;
  aspect?: number;
  maxHeight?: string;
  label: string;
  testId?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<GymStage | null>(null);
  const style = tool.use((d) => d);
  const { sex } = style;
  const [webgl, setWebgl] = useState(true);
  const [again, setAgain] = useState(0);
  const [got, setGot] = useState<{ key: string; kit: Kit } | null>(null);
  const [failed, setFailed] = useState(false);
  const key = `${clip}/${sex}`;

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let s: GymStage;
    try {
      s = new GymStage(el);
    } catch {
      setWebgl(false);
      return;
    }
    stage.current = s;
    const resize = () => {
      const r = el.getBoundingClientRect();
      if (r.width < 2) return;
      const k = Math.min(
        Math.min(2, window.devicePixelRatio || 1),
        1200 / Math.max(r.width, r.height),
      );
      s.resize(Math.round(r.width * k), Math.round(r.height * k));
    };
    const watch = new ResizeObserver(resize);
    watch.observe(el);
    resize();
    s.view.start();
    return () => {
      watch.disconnect();
      stage.current = null;
      s.dispose();
    };
  }, []);
  // biome-ignore lint/correctness/useExhaustiveDependencies: 按「再試一次」要重新下載
  useEffect(() => {
    let on = true;
    setFailed(false);
    loadKit(clip, sex).then(
      (kit) => on && setGot({ key, kit }),
      () => on && setFailed(true),
    );
    return () => {
      on = false;
    };
  }, [clip, sex, key, again]);

  const doc = useMemo<GymDoc>(
    () => ({ ...style, clip, mirror, mistake: '', wrong: false, paint: 'all', gear: 'all' }),
    [style, clip, mirror],
  );
  const ask = useRef(time);
  ask.current = time;
  const ready = got?.key === key;
  useEffect(() => {
    if (!got || !ready) return;
    const paint = paintOf(doc);
    const look = aimLook(got.kit.take.aim, FOV, aspect, mirror);
    /* 直的畫面：槓子的兩頭也要看得到 */
    stage.current?.setLook(aspect < 1 ? { ...look, far: look.far * 1.15 } : look);
    let id = 0;
    let last = Number.NaN;
    const long = clipOf(clip)!.seconds;
    const draw = () => {
      id = requestAnimationFrame(draw);
      const t = ((ask.current() % long) + long) % long;
      if (t === last) return;
      last = t;
      stage.current?.setLive(shotAt(doc, got.kit, t, 0), paint, 'doll');
    };
    draw();
    return () => cancelAnimationFrame(id);
  }, [got, ready, doc, clip, mirror, aspect]);

  if (!webgl) return <Notice tone="warning">{S.noWebgl}</Notice>;
  return (
    <Viewport3D
      canvasRef={canvas}
      aspect={aspect}
      background="var(--surface)"
      maxViewportHeight={maxHeight}
      canvasLabel={label}
      busy={!ready && !failed ? '下載動作…' : null}
      busyDelay={300}
      canvasProps={{
        'data-testid': testId,
        'data-state': ready ? 'ready' : 'loading',
        'data-clip': clip,
        onContextMenu: (e) => e.preventDefault(),
      }}
      overlay={
        failed ? (
          <Notice tone="danger">
            <span className="flex flex-wrap items-center gap-3">
              {S.failed}
              <Button size="sm" onClick={() => setAgain((n) => n + 1)}>
                再試一次
              </Button>
            </span>
          </Notice>
        ) : null
      }
    />
  );
}
