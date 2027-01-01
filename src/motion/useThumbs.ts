/** 動作的小圖，給畫在一張圖上用（`core/vector`）。載過的留著。 */
import { useEffect, useState } from 'react';
import { loadImage } from '@/core/image';
import type { Bitmap } from '@/core/vector/kit';
import { thumbUrl } from './thumbs';

export type Thumbs = ReadonlyMap<string, Bitmap>;

const bitmaps = new Map<string, Bitmap>();
const asked = new Map<string, Promise<void>>();
function load(id: string): Promise<void> {
  let p = asked.get(id);
  if (!p) {
    const url = thumbUrl(id);
    p = url
      ? loadImage(url).then(
          (b) => {
            bitmaps.set(id, { source: b, width: b.width, height: b.height });
          },
          () => {
            asked.delete(id);
          },
        )
      : Promise.resolve();
    asked.set(id, p);
  }
  return p;
}
/** 圖上要用的；載好了才換成新的一份，畫面跟著重畫 */
export function useThumbs(ids: readonly string[]): { thumbs: Thumbs; waiting: boolean } {
  const key = ids.join('|');
  const [thumbs, setThumbs] = useState<Thumbs>(() => new Map(bitmaps));
  useEffect(() => {
    let on = true;
    void Promise.all(key.split('|').filter(Boolean).map(load)).then(() => {
      if (on) setThumbs(new Map(bitmaps));
    });
    return () => {
      on = false;
    };
  }, [key]);
  return { thumbs, waiting: ids.some((id) => !thumbs.has(id) && !!thumbUrl(id)) };
}
