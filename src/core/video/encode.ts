/** 影片編碼共用的：H.264 的候選設定、檢查、等編碼器做完、錯誤訊息。編成 MP4 在 `movie.ts`，封裝在 `mp4.ts`。 */
import { abortError } from '../encode/cancel';

/**
 * 檔案大小上限（1 GB＝10⁹ 位元組，說明寫「影片超過 1 GB」；和顯示的大小一樣算成 10⁶ 為 1 MB，
 * 以前是 1 GiB＝1,073,741,824，小 6.9%，往安全的方向）
 */
export const VIDEO_MAX_BYTES = 1_000_000_000;

export type VideoEncodeErrorCode =
  | 'unsupported'
  | 'too-large'
  | 'bad-options'
  | 'odd-size'
  | 'frame-size'
  | 'encoder';

/** 影片編碼的錯誤（訊息可以直接顯示） */
export class VideoEncodeError extends Error {
  readonly code: VideoEncodeErrorCode;
  constructor(code: VideoEncodeErrorCode, message: string) {
    super(message);
    this.name = 'VideoEncodeError';
    this.code = code;
  }
}

const MESSAGES: Record<VideoEncodeErrorCode, string> = {
  unsupported:
    '這個瀏覽器或這個畫面尺寸不支援 MP4（H.264）編碼，請改用 Chrome、Edge，或改存成 AVI。',
  'too-large': '影片超過 1 GB，請縮小尺寸、降低 FPS 或縮短長度。',
  'bad-options': '影片的尺寸、FPS 或影格數不正確。',
  'odd-size': 'MP4 的寬與高都必須是偶數。',
  'frame-size': '畫出來的影格尺寸與影片設定不符。',
  encoder: 'MP4 編碼失敗，請改存成 AVI。',
};

const fail = (code: VideoEncodeErrorCode, detail?: string) =>
  new VideoEncodeError(code, detail ? `${MESSAGES[code]}（${detail}）` : MESSAGES[code]);
/** （core/video 內部共用）依代碼產生錯誤，detail 加在訊息後面的括號裡 */
export const videoEncodeError = fail;

const nextTask = () => new Promise<void>((r) => setTimeout(r, 0));

/** （core/video 內部共用） */
export { abortError, nextTask };

export type VideoFrameCanvas = CanvasImageSource & { width: number; height: number };

export interface VideoEncodeOptions {
  width: number;
  height: number;
  /** 每秒格數（整數 1～120） */
  fps: number;
  frameCount: number;
  /** 畫第 i 格，回傳畫好的畫布（尺寸必須是 width × height） */
  renderFrame: (index: number) => VideoFrameCanvas | Promise<VideoFrameCanvas>;
  signal?: AbortSignal;
  /** 已完成幾格 */
  onProgress?: (done: number, total: number) => void;
  /** 檔案大小上限（預設 `VIDEO_MAX_BYTES`＝10⁹ 位元組＝1 GB） */
  maxBytes?: number;
}

/** （core/video 內部共用）檢查尺寸、FPS、影格數；even＝寬高必須是偶數 */
export function validate(o: VideoEncodeOptions, even: boolean) {
  const { width, height, fps, frameCount } = o;
  if (
    ![width, height, fps, frameCount].every(Number.isInteger) ||
    width < 1 ||
    height < 1 ||
    width > 32767 ||
    height > 32767 ||
    fps < 1 ||
    fps > 120 ||
    frameCount < 1 ||
    frameCount > 1_000_000 ||
    typeof o.renderFrame !== 'function'
  )
    throw fail('bad-options');
  if (even && (width % 2 || height % 2)) throw fail('odd-size');
  if (o.signal?.aborted) throw abortError();
}

/** （core/video 內部共用）畫第 i 格並檢查尺寸 */
export async function frameOf(o: VideoEncodeOptions, i: number): Promise<VideoFrameCanvas> {
  if (o.signal?.aborted) throw abortError();
  const c = await o.renderFrame(i);
  if (o.signal?.aborted) throw abortError();
  if (!c || c.width !== o.width || c.height !== o.height) throw fail('frame-size');
  return c;
}

/** H.264 的等級：level_idc、最多幾個巨集區塊、每秒最多幾個、位元率上限（bps） */
const H264_LEVELS: readonly (readonly [number, number, number, number])[] = [
  [30, 1620, 40500, 10_000_000],
  [31, 3600, 108000, 14_000_000],
  [32, 5120, 216000, 20_000_000],
  [40, 8192, 245760, 20_000_000],
  [41, 8192, 245760, 50_000_000],
  [42, 8704, 522240, 50_000_000],
  [50, 22080, 589824, 135_000_000],
  [51, 36864, 983040, 240_000_000],
  [52, 36864, 2073600, 240_000_000],
];

/** 位元率：min(5,000 萬, max(200 萬, 寬 × 高 × FPS × 0.6)) */
export const mp4Bitrate = (width: number, height: number, fps: number) =>
  Math.round(Math.min(50_000_000, Math.max(2_000_000, width * height * fps * 0.6)));

export type H264Profile = 'baseline' | 'main' | 'high';
const PROFILE_IDC: Record<H264Profile, string> = { baseline: '4200', main: '4d00', high: '6400' };

/**
 * 候選的編碼設定（依等級由低到高，每個等級依序試 Baseline、Main、High）。
 * 選填（不給時與以前相同）：`bitrate`（預設 mp4Bitrate）、`profiles`（每個等級試的順序）。
 */
export function mp4ConfigCandidates({
  width,
  height,
  fps,
  bitrate: wantBitrate,
  profiles = ['baseline', 'main', 'high'],
}: {
  width: number;
  height: number;
  fps: number;
  bitrate?: number;
  profiles?: readonly H264Profile[];
}): VideoEncoderConfig[] {
  if (
    ![width, height, fps].every(Number.isInteger) ||
    width < 2 ||
    height < 2 ||
    width % 2 ||
    height % 2 ||
    fps < 1 ||
    fps > 120
  )
    return [];
  const blocks = Math.ceil(width / 16) * Math.ceil(height / 16);
  const bitrate = Math.round(wantBitrate ?? mp4Bitrate(width, height, fps));
  const out: VideoEncoderConfig[] = [];
  for (const [level, maxBlocks, maxRate, maxBitrate] of H264_LEVELS) {
    if (blocks > maxBlocks || blocks * fps > maxRate || bitrate > maxBitrate) continue;
    for (const profile of profiles)
      out.push({
        codec: `avc1.${PROFILE_IDC[profile]}${level.toString(16).padStart(2, '0')}`,
        width,
        height,
        framerate: fps,
        bitrate,
        bitrateMode: 'variable',
        latencyMode: 'quality',
        hardwareAcceleration: 'no-preference',
        avc: { format: 'avc' },
      });
  }
  return out;
}

/** （core/video 內部共用）等編碼器把送進去的影格全部吐出來（中途可以取消；60 秒沒有回應就放棄） */
export async function flush(
  encoder: { flush(): Promise<void> },
  signal: AbortSignal | undefined,
  error: () => Error | null,
) {
  let timer: ReturnType<typeof setInterval> | undefined;
  const deadline = Date.now() + 60_000;
  try {
    await new Promise<void>((resolve, reject) => {
      timer = setInterval(() => {
        if (signal?.aborted) reject(abortError());
        else if (error()) reject(error());
        else if (Date.now() > deadline) reject(fail('encoder', '編碼器沒有回應'));
      }, 50);
      encoder.flush().then(resolve, reject);
    });
  } finally {
    clearInterval(timer);
  }
  if (signal?.aborted) throw abortError();
  const e = error();
  if (e) throw e;
}
