/** 圖上的字用網頁字型（Google Fonts 一次只載用到的字）：存圖前先載好，預覽在載好之後重畫 */
import type { Picture, Shape } from './index';

const FAMILY = 'Noto Sans TC';
/** 沒有網路時不要一直等，用電腦裡的字型畫 */
const WAIT = 4000;

/** 每一種粗細用到哪些字 */
function charsOf(items: readonly Shape[], out = new Map<number, Set<string>>()) {
  for (const s of items) {
    if (s.type === 'group') charsOf(s.items, out);
    else if (s.type === 'text') {
      const weight = s.weight ?? 400;
      const had = out.get(weight) ?? new Set<string>();
      for (const c of s.text) had.add(c);
      out.set(weight, had);
    }
  }
  return out;
}

/** 這張圖要用的字都載好。回傳有沒有新載進來的 */
export async function facesReady(picture: Picture): Promise<boolean> {
  if (typeof document === 'undefined' || !document.fonts) return false;
  const jobs = [...charsOf(picture.items)].flatMap(([weight, set]) => {
    const font = `${weight} 20px "${FAMILY}"`;
    const text = [...set].join('');
    return document.fonts.check(font, text)
      ? []
      : [document.fonts.load(font, text).catch(() => [])];
  });
  if (!jobs.length) return false;
  const late = new Promise<false>((ok) => setTimeout(ok, WAIT, false));
  return Promise.race([Promise.all(jobs).then((all) => all.some((v) => v.length > 0)), late]);
}
