/** 一個動作一份的詳細說明（data/guides.json，scripts/guides.mjs 寫的）：打開「詳細」才下載。 */
import { useEffect, useState } from 'react';
import FACTS from './data/facts.json';

/** CC BY 4.0 要求的標示，和說明放在一起顯示 */
export const GUIDE_CREDIT =
  '說明文字：© MoveKit（https://movekit.com），CC BY 4.0。本站轉成繁體中文並改寫用詞。';
export interface Guide {
  about: string;
  steps: readonly string[];
}
let all: Record<string, readonly string[]> | null = null;
/** 沒有自己那一份的：資料庫裡寫的是不太一樣的做法 */
const WITHOUT = new Set([
  'b-stance-back-extension',
  'cable-rope-face-pulls',
  'single-leg-barbell-squat-low-box',
  'single-leg-dumbbell-romanian-deadlift-deficit',
  'single-leg-slider-leg-curl',
  'step-up-with-knee-drive',
]);
export const hasGuide = (id: string): boolean => id in FACTS && !WITHOUT.has(id);
const pick = (id: string): Guide | null => {
  const [about, ...steps] = all?.[id] ?? [];
  return about ? { about, steps } : null;
};
export async function loadGuide(id: string): Promise<Guide | null> {
  all ??= (await import('./data/guides.json')).default as Record<string, string[]>;
  return pick(id);
}
export function useGuide(id: string): Guide | null {
  const [, ready] = useState(!!all);
  useEffect(() => {
    let on = true;
    if (!all) void loadGuide(id).then(() => on && ready(true));
    return () => {
      on = false;
    };
  }, [id]);
  return pick(id);
}
