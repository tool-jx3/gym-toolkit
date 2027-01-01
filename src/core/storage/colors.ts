/** 顏色欄共用的「我的顏色」與「最近用過」：存在 localStorage，別的分頁改的也會通知。 */
import { useSyncExternalStore } from 'react';

const KEY = 'trpg-toolkit:_shared:colors';
const SAVED_MAX = 24;
const RECENT_MAX = 12;

export interface MyColors {
  /** 自己存下來的（先存的在前面） */
  saved: string[];
  /** 最近用過的（新的在前面） */
  recent: string[];
}
const isHex = (v: unknown): v is string =>
  typeof v === 'string' && /^#[0-9a-f]{6}([0-9a-f]{2})?$/.test(v);
const asColors = (v: unknown, max: number): string[] =>
  [...new Set((Array.isArray(v) ? v : []).filter(isHex))].slice(0, max);

let text: string | null | undefined;
let value: MyColors = { saved: [], recent: [] };
const listeners = new Set<() => void>();

function get(): MyColors {
  let now: string | null = null;
  try {
    now = localStorage.getItem(KEY);
  } catch {
    /* 不能讀就當成沒有 */
  }
  if (now !== text) {
    text = now;
    let raw: Partial<MyColors> | null = null;
    try {
      raw = now === null ? null : JSON.parse(now);
    } catch {
      /* 壞掉就當成沒有 */
    }
    value = { saved: asColors(raw?.saved, SAVED_MAX), recent: asColors(raw?.recent, RECENT_MAX) };
  }
  return value;
}
function set(next: MyColors): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return; /* 放不下就不記 */
  }
  for (const f of listeners) f();
}
function subscribe(f: () => void): () => void {
  const other = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) f();
  };
  listeners.add(f);
  window.addEventListener('storage', other);
  return () => {
    listeners.delete(f);
    window.removeEventListener('storage', other);
  };
}

export const useMyColors = (): MyColors => useSyncExternalStore(subscribe, get, get);
export const setMyColors = (saved: readonly string[]): void =>
  set({ ...get(), saved: asColors(saved, SAVED_MAX) });
export function rememberColor(color: string): void {
  const hex = color.toLowerCase();
  const now = get();
  if (!isHex(hex) || now.recent[0] === hex) return;
  set({ ...now, recent: asColors([hex, ...now.recent], RECENT_MAX) });
}
