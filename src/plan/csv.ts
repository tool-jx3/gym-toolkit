/**
 * 紀錄存成 CSV、讀回來（規格 3.8）。也讀得懂別的紀錄 App 匯出的 CSV（欄位：日期、動作、重量、次數、秒數）。純計算。
 */
import { CLIPS, type Clip, clipOf } from '@/motion/catalog';
import { bySeconds, type Entry, isDate } from './model';
import { toKg } from './weights';

const HEAD = ['日期', '動作', '重量（公斤）', '次數', '秒數', 'id'];
const cellText = (v: string | number): string => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};
export function logCsv(log: readonly Entry[]): string {
  const rows = [...log]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => {
      const c = clipOf(e.clip)!;
      const long = bySeconds(c);
      return [e.date, c.name, e.kg || 0, long ? '' : e.n, long ? e.n : '', e.clip];
    });
  /* 開頭的記號讓 Excel 認得是中文 */
  return `\uFEFF${[HEAD, ...rows].map((r) => r.map(cellText).join(',')).join('\r\n')}\r\n`;
}
/** 分隔可以是逗號、分號、Tab；引號裡面可以換行 */
export function readCsv(text: string): string[][] {
  const t = text.replace(/^\uFEFF/, '');
  const first = t.split(/\r?\n/, 1)[0] ?? '';
  const count = (s: string) => first.split(s).length;
  const sep = [',', ';', '\t'].sort((a, b) => count(b) - count(a))[0]!;
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i]!;
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (t[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n') {
      rows.push([...row, cell.replace(/\r$/, '')]);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows.filter((r) => r.some((c) => c.trim()));
}

/** 名稱裡的字，不管順序：「Squat (Barbell)」＝「Barbell Squat」 */
const wordsOf = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ')
    .trim()
    .split(' ')
    .map((w) => w.replace(/(?<=[a-z]{3})(?<!s)s$/, ''))
    .sort()
    .join(' ');
let index: Map<string, Clip> | null = null;
export function findClip(name: string): Clip | undefined {
  if (!index) {
    index = new Map();
    for (const c of CLIPS)
      for (const key of [c.id, c.name, c.en]) {
        const k = wordsOf(key);
        if (!index.has(k)) index.set(k, c);
      }
  }
  return clipOf(name.trim()) ?? index.get(wordsOf(name));
}
const COLUMNS = {
  id: /^id$/,
  date: /日期|date|start.?time/,
  name: /動作|exercise(?!.*(note|type|id))/,
  kg: /重量|weight(?!.*unit)/,
  unit: /weight.*unit|單位/,
  reps: /次數|下數|^reps/,
  seconds: /秒|second|duration/,
  kind: /set.?(type|order)/,
} as const;
function dateOf(s: string): string {
  const m = /(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(s);
  if (m) return `${m[1]}-${m[2]!.padStart(2, '0')}-${m[3]!.padStart(2, '0')}`;
  const t = new Date(s);
  if (!s.trim() || Number.isNaN(t.getTime())) return '';
  const two = (n: number) => String(n).padStart(2, '0');
  return `${t.getFullYear()}-${two(t.getMonth() + 1)}-${two(t.getDate())}`;
}
export interface Imported {
  entries: Omit<Entry, 'id'>[];
  /** 認不出來的動作名稱 */
  unknown: string[];
  /** 欄位對不起來，整個讀不懂 */
  ok: boolean;
}
export function readLog(text: string): Imported {
  const [head, ...rows] = readCsv(text);
  const names = (head ?? []).map((h) => h.trim().toLowerCase());
  const at = Object.fromEntries(
    Object.entries(COLUMNS).map(([k, re]) => [k, names.findIndex((h) => re.test(h))]),
  ) as Record<keyof typeof COLUMNS, number>;
  if (at.date < 0 || at.name < 0 || (at.reps < 0 && at.seconds < 0))
    return { entries: [], unknown: [], ok: false };
  const allLb = /lb|磅/.test(names[at.kg] ?? '');
  const entries: Imported['entries'] = [];
  const unknown = new Set<string>();
  for (const r of rows) {
    const get = (k: keyof typeof COLUMNS) => (at[k] < 0 ? '' : (r[at[k]] ?? '').trim());
    /* 別的 App 會把休息的時間也寫成一列 */
    if (/rest/i.test(get('kind'))) continue;
    const c = clipOf(get('id')) ?? findClip(get('name'));
    const date = dateOf(get('date'));
    const number = (k: 'kg' | 'reps' | 'seconds') => Number(get(k).replace(',', '.')) || 0;
    const n = c && bySeconds(c) ? number('seconds') || number('reps') : number('reps');
    if (!get('name') || !isDate(date)) continue;
    if (!c) {
      unknown.add(get('name'));
      continue;
    }
    if (n < 1) continue;
    const lb = at.unit < 0 ? allLb : /lb|磅/i.test(get('unit'));
    entries.push({
      clip: c.id,
      date,
      kg: Math.min(1000, Math.max(0, lb ? toKg(number('kg'), 'lb') : number('kg'))),
      n: Math.min(7200, Math.round(n)),
    });
  }
  return { entries, unknown: [...unknown], ok: true };
}
/** 加進紀錄；同一天、同一個動作、一樣的重量與次數已經有幾組就少加幾組。傳回加了幾組 */
export function mergeLog(
  log: readonly Entry[],
  entries: readonly Omit<Entry, 'id'>[],
  newId: () => string,
): Entry[] {
  const key = (e: Omit<Entry, 'id'>) => [e.clip, e.date, Math.round(e.kg * 10), e.n].join('|');
  const have = new Map<string, number>();
  for (const e of log) have.set(key(e), (have.get(key(e)) ?? 0) + 1);
  const add = entries.filter((e) => {
    const left = have.get(key(e)) ?? 0;
    if (left) have.set(key(e), left - 1);
    return !left;
  });
  return [...log, ...add.map((e) => ({ ...e, id: newId() }))].sort((a, b) =>
    a.date.localeCompare(b.date),
  );
}
