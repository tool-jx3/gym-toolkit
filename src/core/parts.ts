/**
 * 網站的兩頁（registry 的 `parts`）：現在看的是哪一頁，以及在兩頁之間交專案檔。
 * 哪一頁寫在網址的 `#<部分的 id>`；畫面在 `@/ui/ToolParts`。
 */
import { SITE } from '@/registry';

const KEY = `trpg-toolkit:layout:${SITE.id}:part`;

function remembered(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function rememberPart(part: string): void {
  try {
    localStorage.setItem(KEY, part);
  } catch {
    /* 記不住就算了 */
  }
}

/** 要打開哪一頁：網址寫的 → 上次看的 → 第一個 */
export function partFromUrl(hash: string): string {
  const ids = SITE.parts.map((p) => p.id);
  const asked = hash.replace(/^#/, '').split('&', 1)[0] ?? '';
  if (ids.includes(asked)) return asked;
  const last = remembered();
  return last && ids.includes(last) ? last : ids[0]!;
}

/** 切換到另一頁 */
export function openPart(part: string): void {
  location.hash = part;
}

/* ---------- 專案檔 ---------- */

let waiting: { part: string; file: File } | null = null;

/**
 * 在這一頁打開了另一頁的專案檔：切過去，由那邊的 ProjectMenu 打開。
 * 不是這個網站的專案檔時不處理，傳回 false。
 */
export function passProject(from: string, to: string, file: File): boolean {
  if (from === to || !SITE.parts.some((p) => p.id === to)) return false;
  waiting = { part: to, file };
  openPart(to);
  return true;
}

/** 交給這一頁的專案檔（拿一次就沒了） */
export function takeProject(part: string): File | null {
  if (waiting?.part !== part) return null;
  const { file } = waiting;
  waiting = null;
  return file;
}
