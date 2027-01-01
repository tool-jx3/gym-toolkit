/** 影格數＝總長×fps 無條件進位（至少 1） */
export function frameCount(duration: number, fps: number): number {
  return Math.max(1, Math.ceil(duration * fps - 1e-9));
}

/**
 * 第 i 格（共 n 格）的取樣時間。
 * - endInclusive（預設）：最後一格固定取在總長的最後一刻，動畫停在完成狀態（文字演出、轉場）。
 * - 無縫循環的動畫傳 false：一律取 i/fps，最後一格不會和第一格重複。
 */
export function frameTime(
  i: number,
  n: number,
  duration: number,
  fps: number,
  endInclusive = true,
): number {
  if (endInclusive && i === n - 1) return duration;
  return Math.min(duration, i / fps);
}

/** 時間軸上的一段（Transport 會用顏色標出來） */
export interface TimelineSegment {
  id: string;
  label: string;
  start: number;
  end: number;
  /** CSS 顏色；不填時 Transport 依序配色 */
  color?: string;
}
