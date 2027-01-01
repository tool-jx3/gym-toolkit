/**
 * 從鏡頭的畫面找出人的關節（MediaPipe Pose Landmarker，Apache-2.0）。全部在瀏覽器裡算，畫面不會送出去；
 * 模型與 WebAssembly 都放在本站（一共約 19 MB），用到才下載。連著 MediaPipe，要用 import() 載入。
 */
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import wasmLoaderUrl from '@mediapipe/tasks-vision/vision_wasm_internal.js?url';
import wasmBinaryUrl from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url';
import { POINTS, type Point, type Points } from './counter';
import modelUrl from './model/pose_landmarker_lite.task?url&no-inline';

const abs = (u: string) => new URL(u, document.baseURI).href;

/**
 * tasks-vision 會把任務名稱、版本、處理時間送到這個網址，沒有選項可以關。本站不送：
 * 只攔下這個網址，回應 204（它當作送不出去，之後不再送）；其他請求照常。
 */
const TELEMETRY = 'https://odml.pa.googleapis.com/';
let blocked = false;
function blockTelemetry(): void {
  if (blocked) return;
  blocked = true;
  const original = globalThis.fetch;
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    return url.startsWith(TELEMETRY)
      ? Promise.resolve(new Response(null, { status: 204 }))
      : original(input, init);
  }) as typeof fetch;
}
/** WebAssembly 把一般的訊息也印成錯誤：照記錄的等級分開 */
function printErr(...args: unknown[]): void {
  const text = args.map(String).join(' ');
  if (/^(INFO:|I\d{4}\s)/.test(text)) console.debug(text);
  else if (/^(WARNING:|W\d{4}\s)/.test(text)) console.warn(text);
  else console.error(text);
}

export interface Seen {
  /** 立體的位置（公尺），算角度用 */
  world: Points;
  /** 在畫面上的位置（0～1），畫骨架用 */
  image: Points;
}
export interface Reader {
  read(video: HTMLVideoElement, now: number): Seen | null;
  close(): void;
}
/** MediaPipe 33 點裡的編號 */
const INDEX = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
type Mark = { x: number; y: number; z: number; visibility?: number };
const pointsOf = (list: readonly Mark[]): Points =>
  Object.fromEntries(
    POINTS.map((name, i): [string, Point] => {
      const l = list[INDEX[i]!]!;
      return [name, { x: l.x, y: l.y, z: l.z, v: l.visibility ?? 1 }];
    }),
  ) as Points;

export async function openReader(): Promise<Reader> {
  if (!(await FilesetResolver.isSimdSupported())) throw new Error('no-simd');
  blockTelemetry();
  const g = globalThis as unknown as { Module?: unknown };
  const config = { printErr };
  g.Module = config;
  let body: PoseLandmarker;
  try {
    body = await PoseLandmarker.createFromOptions(
      { wasmLoaderPath: abs(wasmLoaderUrl), wasmBinaryPath: abs(wasmBinaryUrl) },
      {
        baseOptions: { modelAssetPath: abs(modelUrl), delegate: 'CPU' },
        runningMode: 'VIDEO',
        numPoses: 1,
      },
    );
  } finally {
    if (g.Module === config) g.Module = undefined;
  }
  let last = 0;
  return {
    read(video, now) {
      /* 時間一定要往前 */
      last = Math.max(last + 1, Math.round(now));
      const r = body.detectForVideo(video, last);
      const [world, image] = [r.worldLandmarks[0], r.landmarks[0]];
      return world && image ? { world: pointsOf(world), image: pointsOf(image) } : null;
    },
    close: () => body.close(),
  };
}
