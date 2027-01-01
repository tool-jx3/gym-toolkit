/** 用鏡頭數次數的小畫面：開鏡頭、畫骨架、數到幾下。畫面不會離開這台裝置。 */
import { SwitchCamera, VideoOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { loadKit, type Sex } from '@/motion/library';
import { Button, Notice } from '@/ui';
import { cameraError, closeCamera, type Facing, openCamera } from './camera';
import { BONES, Counter, JOINT_LABEL, type Plan, planFor } from './counter';
import type { Reader, Seen } from './reader';

/** 一秒最多看幾次：再多手機會燙 */
const RATE = 15;

export function CameraCount({
  clip,
  name,
  sex,
  round,
  active,
  onCount,
  onClose,
}: {
  clip: string;
  name: string;
  sex: Sex;
  /** 換一組就從頭數 */
  round: number;
  /** 正在做這一組；休息、暫停時不數 */
  active: boolean;
  /** 數到幾下；這個動作數不了是 null */
  onCount: (n: number | null) => void;
  onClose: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reader = useRef<Reader | null>(null);
  const [facing, setFacing] = useState<Facing>('user');
  const [error, setError] = useState('');
  const [step, setStep] = useState<'camera' | 'model' | 'ready'>('camera');
  const [plan, setPlan] = useState<Plan | null | undefined>(undefined);
  const [lost, setLost] = useState(false);
  const [short, setShort] = useState(0);
  const counter = useRef<Counter | null>(null);
  const live = useRef({ active, onCount });
  live.current = { active, onCount };

  /* 鏡頭 */
  useEffect(() => {
    let on = true;
    let stream: MediaStream | null = null;
    setError('');
    setStep('camera');
    openCamera(facing).then(
      async (s) => {
        const el = video.current;
        if (!on || !el) return closeCamera(s);
        stream = s;
        el.srcObject = s;
        await el.play().catch(() => {});
        if (on) setStep(reader.current ? 'ready' : 'model');
      },
      (e) => on && setError(cameraError(e)),
    );
    return () => {
      on = false;
      closeCamera(stream);
    };
  }, [facing]);
  /* 偵測人的模型：鏡頭開了才下載 */
  const wanted = step === 'model';
  useEffect(() => {
    if (!wanted) return;
    let on = true;
    import('./reader')
      .then((m) => m.openReader())
      .then(
        (r) => {
          if (!on) return r.close();
          reader.current = r;
          setStep('ready');
        },
        (e: unknown) =>
          on &&
          setError(
            (e as Error).message === 'no-simd'
              ? '這個瀏覽器太舊，跑不動偵測人的模型。'
              : '偵測人的模型沒有下載成功。請檢查網路，關掉再開一次。',
          ),
      );
    return () => {
      on = false;
    };
  }, [wanted]);
  useEffect(
    () => () => {
      reader.current?.close();
      reader.current = null;
    },
    [],
  );
  /* 這個動作怎麼數 */
  useEffect(() => {
    let on = true;
    setPlan(undefined);
    loadKit(clip, sex).then(
      (kit) => on && setPlan(planFor(kit, clip)),
      () => on && setPlan(null),
    );
    return () => {
      on = false;
    };
  }, [clip, sex]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: 換一組要從頭數
  useEffect(() => {
    counter.current = plan ? new Counter(plan) : null;
    setShort(0);
    if (plan !== undefined) live.current.onCount(plan ? 0 : null);
  }, [plan, round]);
  /* 看 */
  useEffect(() => {
    if (step !== 'ready') return;
    let id = 0;
    let last = 0;
    let told = 0;
    let blind = 0;
    const look = (now: number) => {
      id = requestAnimationFrame(look);
      const el = video.current;
      if (now - last < 1000 / RATE || !el || el.readyState < 2 || !reader.current) return;
      last = now;
      let seen: Seen | null = null;
      try {
        seen = reader.current.read(el, now);
      } catch {
        return;
      }
      paint(canvas.current, el, seen);
      const c = counter.current;
      if (!c || !live.current.active) {
        told = c?.count ?? 0;
        blind = now;
        return;
      }
      if (seen && c.see(seen.world, now / 1000)) blind = now;
      setLost(now - blind > 1200);
      setShort(c.short);
      if (c.count !== told) {
        told = c.count;
        live.current.onCount(told);
      }
    };
    id = requestAnimationFrame(look);
    return () => cancelAnimationFrame(id);
  }, [step]);

  const mirror = facing === 'user' ? '-scale-x-100' : '';
  const note = error
    ? ''
    : step === 'camera'
      ? '正在開鏡頭…'
      : step === 'model'
        ? '正在下載偵測人的模型（大約 19 MB，下載過就不用再等）…'
        : plan === null
          ? `「${name}」動的幅度太小，鏡頭數不準。照自己的速度做，做完按「做完了」。`
          : lost && active && plan
            ? `看不清楚${JOINT_LABEL[plan.joint]}。站遠一點、側一點，讓全身都進畫面。`
            : short > 0
              ? `有 ${short} 下幅度不夠，沒有算進去。`
              : '讓全身都進畫面，側一點站比較準。';
  return (
    <div className="flex min-w-0 flex-col gap-2" data-testid="camera" data-state={step}>
      {error ? (
        <Notice tone="danger">{error}</Notice>
      ) : (
        <div className="relative mx-auto max-h-64 w-full max-w-85 overflow-hidden rounded-lg border border-border bg-surface-3">
          <video
            ref={video}
            playsInline
            muted
            className={`block aspect-4/3 w-full object-cover ${mirror}`}
            aria-label="鏡頭的畫面"
          />
          <canvas ref={canvas} className={`absolute inset-0 size-full object-cover ${mirror}`} />
        </div>
      )}
      {note && (
        <p className="m-0 text-sm" role="status" data-testid="camera-note">
          {note}
        </p>
      )}
      <p className="m-0 text-xs text-muted">畫面只在這台裝置上看，不會錄、也不會傳出去。</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" icon={<VideoOff />} onClick={onClose}>
          關掉鏡頭
        </Button>
        <Button
          size="sm"
          icon={<SwitchCamera />}
          onClick={() => setFacing(facing === 'user' ? 'environment' : 'user')}
        >
          換另一個鏡頭
        </Button>
      </div>
    </div>
  );
}
/** 把找到的骨架畫在鏡頭畫面上 */
function paint(el: HTMLCanvasElement | null, v: HTMLVideoElement, seen: Seen | null): void {
  const ctx = el?.getContext('2d');
  if (!el || !ctx) return;
  if (el.width !== v.videoWidth || el.height !== v.videoHeight) {
    el.width = v.videoWidth;
    el.height = v.videoHeight;
  }
  ctx.clearRect(0, 0, el.width, el.height);
  if (!seen) return;
  const { image } = seen;
  const size = el.width / 110;
  for (const [width, color] of [
    [size * 1.9, '#000000'],
    [size, '#ffffff'],
  ] as const) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const [a, b] of BONES) {
      if (Math.min(image[a].v, image[b].v) < 0.5) continue;
      ctx.moveTo(image[a].x * el.width, image[a].y * el.height);
      ctx.lineTo(image[b].x * el.width, image[b].y * el.height);
    }
    ctx.stroke();
  }
}
