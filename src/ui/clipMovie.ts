/** 會動的圖（MotionClip）→ MP4。瀏覽器不能編碼時丟出可以直接顯示的中文訊息。 */
import { throwIfAborted } from '@/core/encode/cancel';
import { fileNameWithExt } from '@/core/files';
import { encodeMovie, findMoviePlan } from '@/core/video/movie';
import type { ExportContext, ExportOutput } from './ExportPanel';

export interface MotionClip {
  width: number;
  height: number;
  /** 秒 */
  duration: number;
  /** 畫第 t 秒；畫布的大小已經照倍率放好 */
  render: (ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, t: number) => void;
}

export async function exportClipMovie(
  clip: MotionClip,
  /** fallback 是標題空白時的檔名 */
  set: { fps: number; name: string; fallback: string; scale?: number },
  { signal, onProgress }: ExportContext,
): Promise<ExportOutput> {
  const scale = set.scale ?? 1;
  /* 影片的長寬要是偶數 */
  const even = (v: number) => 2 * Math.round((v * scale) / 2);
  const shape = { width: even(clip.width), height: even(clip.height), fps: set.fps };
  const frameCount = Math.max(2, Math.round(clip.duration * set.fps));
  const canvas = document.createElement('canvas');
  canvas.width = shape.width;
  canvas.height = shape.height;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('這個瀏覽器沒辦法建立畫布。');
  const plan = await findMoviePlan({
    ...shape,
    bitrate: 8_000_000,
    videoCodecs: ['avc1', 'vp09'],
    profiles: ['high', 'main', 'baseline'],
  }).catch(() => null);
  if (!plan) throw new Error('這個瀏覽器不能存 MP4，請換成 Chrome 或 Edge。');
  throwIfAborted(signal);
  const blob = await encodeMovie({
    ...shape,
    plan,
    frameCount,
    signal,
    keyFrameInterval: set.fps * 2,
    renderFrame: async (i) => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.setTransform(scale, 0, 0, scale, 0, 0);
      clip.render(g, i / set.fps);
      return canvas;
    },
    onProgress: (done, total) => onProgress(done / total),
  });
  return {
    blob,
    fileName: fileNameWithExt(set.name, 'mp4', { fallback: set.fallback }),
    width: shape.width,
    height: shape.height,
    frames: frameCount,
    duration: frameCount / set.fps,
  };
}
