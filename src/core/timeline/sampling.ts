export interface ExportEstimate {
  frames: number;
  /** 總長（秒） */
  duration: number;
  /** 每格平均幾毫秒 */
  msPerFrame: number;
  /** 寬 × 高 × 影格數 */
  pixels: number;
  /** 未壓縮的影格資料量（寬 × 高 × 4 × 影格數，位元組） */
  rawBytes: number;
}

/** 匯出前的預估（給預估列與處理量上限用） */
export function estimateExport({
  width,
  height,
  frames,
  duration,
}: {
  width: number;
  height: number;
  frames: number;
  duration: number;
}): ExportEstimate {
  const n = Math.max(0, Math.round(frames));
  const pixels = Math.max(0, width) * Math.max(0, height) * n;
  return {
    frames: n,
    duration,
    msPerFrame: n > 0 ? (duration * 1000) / n : 0,
    pixels,
    rawBytes: pixels * 4,
  };
}
