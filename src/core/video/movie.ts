/**
 * 沒有聲音的 MP4（逐格離線編碼）：畫面用 WebCodecs 的 VideoEncoder，先試 H.264，沒有就用 VP9，
 * 封裝在 `mp4.ts`（它也會寫聲音軌，這裡沒有用到）。
 */
import {
  abortError,
  flush,
  frameOf,
  type H264Profile,
  mp4Bitrate,
  mp4ConfigCandidates,
  nextTask,
  VIDEO_MAX_BYTES,
  type VideoEncodeOptions,
  validate,
  videoEncodeError,
} from './encode';
import { type MovieVideoCodec, movieLayout, vp9Level, vpcCFor } from './mp4';

export interface MoviePlan {
  codec: MovieVideoCodec;
  config: VideoEncoderConfig;
}

export interface MoviePlanRequest {
  width: number;
  height: number;
  fps: number;
  /** 畫面的位元率（bps，預設 mp4Bitrate） */
  bitrate?: number;
  /** 可以用的畫面編碼（依序試；預設只有 H.264） */
  videoCodecs?: readonly MovieVideoCodec[];
  /** H.264 每個等級試的 profile 順序（預設 Baseline、Main、High） */
  profiles?: readonly H264Profile[];
}

const supported = async (fn: () => Promise<{ supported?: boolean }>) => {
  try {
    return !!(await fn()).supported;
  } catch {
    return false;
  }
};

/** 這個瀏覽器能用的編碼；都不行時 null */
export async function findMoviePlan(req: MoviePlanRequest): Promise<MoviePlan | null> {
  const { width, height, fps } = req;
  if (typeof VideoEncoder !== 'function' || typeof VideoFrame !== 'function') return null;
  if (width % 2 || height % 2) return null;
  const bitrate = Math.round(req.bitrate ?? mp4Bitrate(width, height, fps));
  const codecs = req.videoCodecs ?? ['avc1'];
  for (const codec of codecs) {
    if (codec === 'avc1') {
      let config: VideoEncoderConfig | null = null;
      for (const c of mp4ConfigCandidates({ width, height, fps, bitrate, profiles: req.profiles }))
        if (await supported(() => VideoEncoder.isConfigSupported(c))) {
          config = c;
          break;
        }
      if (!config) continue;
      return { codec, config };
    }
    const config: VideoEncoderConfig = {
      codec: `vp09.00.${vp9Level(width, height, fps)}.08`,
      width,
      height,
      framerate: fps,
      bitrate,
      bitrateMode: 'variable',
      latencyMode: 'quality',
    };
    if (!(await supported(() => VideoEncoder.isConfigSupported(config)))) continue;
    return { codec, config };
  }
  return null;
}

export interface MovieEncodeOptions extends VideoEncodeOptions {
  /** findMoviePlan 的結果 */
  plan: MoviePlan;
  /** 關鍵影格的間隔（格數，預設 1＝每格都是） */
  keyFrameInterval?: number;
}

const copyBytes = (d: AllowSharedBufferSource): Uint8Array =>
  ArrayBuffer.isView(d)
    ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength).slice()
    : new Uint8Array(d as ArrayBuffer).slice();

/** 逐格編成 MP4 */
export async function encodeMovie(o: MovieEncodeOptions): Promise<Blob> {
  validate(o, true);
  const { width, height, fps, frameCount, signal, plan } = o;
  const maxBytes = o.maxBytes ?? VIDEO_MAX_BYTES;
  const interval = Math.max(1, Math.round(o.keyFrameInterval ?? 1));
  let media = 0;
  let failure: Error | null = null;
  const addBytes = (n: number) => {
    media += n;
  };
  const budget = () => {
    if (media + frameCount * 16 + 8192 > maxBytes) throw videoEncodeError('too-large');
  };

  const samples: Blob[] = [];
  const sizes: number[] = [];
  const keys: boolean[] = [];
  const pts: number[] = [];
  let description: Uint8Array | null = null;
  let colorSpace: VideoColorSpaceInit | null = null;
  let encoder: VideoEncoder | null = null;
  try {
    encoder = new VideoEncoder({
      output(chunk, meta) {
        if (failure) return;
        try {
          const desc = meta?.decoderConfig?.description;
          if (desc) {
            const next = copyBytes(desc);
            if (plan.codec === 'avc1' && (next.length < 7 || next[0] !== 1))
              throw videoEncodeError('encoder', '讀不到編碼器的設定');
            if (
              description &&
              (description.length !== next.length || description.some((b, k) => b !== next[k]))
            )
              throw videoEncodeError('encoder', '編碼器的設定中途改變');
            description = next;
          }
          if (meta?.decoderConfig?.colorSpace && !colorSpace)
            colorSpace = meta.decoderConfig.colorSpace;
          if (!chunk.byteLength) throw videoEncodeError('encoder', '空的影格');
          if (!samples.length && chunk.type !== 'key')
            throw videoEncodeError('encoder', '第一格不是關鍵影格');
          const bytes = new Uint8Array(chunk.byteLength);
          chunk.copyTo(bytes);
          samples.push(new Blob([bytes]));
          sizes.push(bytes.byteLength);
          keys.push(chunk.type === 'key');
          pts.push(Math.round((chunk.timestamp * fps) / 1_000_000));
          addBytes(bytes.byteLength);
          budget();
        } catch (e) {
          failure = e instanceof Error ? e : new Error(String(e));
        }
      },
      error(e) {
        failure = videoEncodeError('encoder', e.message);
      },
    });
    encoder.configure(plan.config);
    for (let i = 0; i < frameCount; i++) {
      if (failure) throw failure;
      const canvas = await frameOf(o, i);
      const timestamp = Math.round((i * 1_000_000) / fps);
      const duration = Math.round(((i + 1) * 1_000_000) / fps) - timestamp;
      const frame = new VideoFrame(canvas, { timestamp, duration, alpha: 'discard' });
      try {
        encoder.encode(frame, { keyFrame: i % interval === 0 });
      } finally {
        frame.close();
      }
      while (encoder.encodeQueueSize > 3) {
        if (failure) throw failure;
        await nextTask();
      }
      if ((i + 1) % 4 === 0 || i + 1 === frameCount) {
        o.onProgress?.(i + 1, frameCount);
        await nextTask();
      }
    }
    await flush(encoder, signal, () => failure);
    if (failure) throw failure;
    if (signal?.aborted) throw abortError();
    if (samples.length !== frameCount)
      throw videoEncodeError('encoder', `影格不完整 ${samples.length}／${frameCount}`);
    let config: Uint8Array;
    if (plan.codec === 'avc1') {
      if (!description) throw videoEncodeError('encoder', '讀不到編碼器的設定');
      config = description;
    } else config = vpcCFor(String(plan.config.codec), colorSpace);
    const layout = movieLayout(
      {
        codec: plan.codec,
        config,
        width,
        height,
        fps,
        sizes,
        keyFrames: keys,
        compositionOffsets: pts.map((p, i) => p - i),
      },
      null,
      { container: 'mp4' },
    );
    if (layout.size > maxBytes) throw videoEncodeError('too-large');
    const body: BlobPart[] = [layout.head as Uint8Array<ArrayBuffer>];
    for (const c of layout.chunks)
      for (let j = 0; j < c.count; j++) body.push(samples[c.first + j]!);
    return new Blob(body, { type: 'video/mp4' });
  } catch (e) {
    if (e instanceof DOMException && (e.name === 'NotSupportedError' || e.name === 'SecurityError'))
      throw videoEncodeError('unsupported');
    throw e;
  } finally {
    if (encoder && encoder.state !== 'closed') encoder.close();
  }
}
