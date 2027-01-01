/**
 * 同一個工具開在兩個分頁時不互相蓋掉。
 *
 * 每個分頁自動儲存時都是整份寫進去，後寫的會蓋掉先寫的。別的分頁存了不一樣的內容時，這個分頁先**暫停**自動儲存，
 * ToolShell 顯示一條提醒，由使用者選「載入最新的內容」或「改用這個分頁的內容」。
 * - createToolStore 存在 localStorage 的內容自動處理（`storage` 事件）；自己會跟著別的分頁更新的工具給 `otherTabs: 'own'`。
 * - 內容存在 IndexedDB 的工具：寫入前看 `isSavePaused`、寫完呼叫 `announceSave`、開頁時呼叫一次 `watchSaves`。
 */
import { create } from 'zustand';

interface Pause {
  /** 暫停之後這個分頁又改過（離開頁面前要問） */
  dirty: boolean;
  /** 使用者選了不留這個分頁的內容 */
  dropped?: boolean;
  /** 改用這個分頁的內容：恢復儲存之後立刻寫一次 */
  keep: () => void;
}

/** 儲存用的 id 是不是這個工具的：`<id>` 本身，或 `<id>:<名稱>`（一個工具有好幾份自動儲存） */
export const belongsTo = (id: string, toolId: string): boolean =>
  id === toolId || id.startsWith(`${toolId}:`);

const paused = create<Record<string, Pause | undefined>>(() => ({}));

/** 自動儲存是不是因為別的分頁改過而暫停 */
export const isSavePaused = (toolId: string): boolean => !!paused.getState()[toolId];

/** 這個工具有沒有任何一份內容暫停儲存 */
export const useSavePaused = (toolId: string): boolean =>
  paused((s) => Object.keys(s).some((k) => s[k] && belongsTo(k, toolId)));

const pausedIds = (toolId: string): string[] => {
  const s = paused.getState();
  return Object.keys(s).filter((k) => s[k] && belongsTo(k, toolId));
};

/** 別的分頁存了不一樣的內容：暫停這個分頁的自動儲存 */
export function pauseSaves(toolId: string, keep: () => void): void {
  if (isSavePaused(toolId)) return;
  paused.setState({ [toolId]: { dirty: false, keep } });
}

/** 暫停中本來要存一次（內容沒有寫進去） */
export function markUnsaved(toolId: string): void {
  const p = paused.getState()[toolId];
  if (p && !p.dirty) paused.setState({ [toolId]: { ...p, dirty: true } });
}

/** 暫停之後這個分頁有沒有改過 */
export const hasUnsaved = (toolId: string): boolean =>
  pausedIds(toolId).some((k) => {
    const p = paused.getState()[k];
    return !!p?.dirty && !p.dropped;
  });

const beforeKeep = new Map<string, Set<() => void>>();

/** 改用這個分頁的內容（蓋過別的分頁存的） */
export function keepThisTab(toolId: string): void {
  for (const run of beforeKeep.get(toolId) ?? []) run();
  for (const id of pausedIds(toolId)) {
    const p = paused.getState()[id];
    paused.setState({ [id]: undefined });
    p?.keep();
  }
}

/** 不留這個分頁的內容（重新載入之前呼叫，離開時就不再問） */
export function dropUnsaved(toolId: string): void {
  for (const id of pausedIds(toolId)) {
    const p = paused.getState()[id];
    if (p) paused.setState({ [id]: { ...p, dropped: true } });
  }
}
