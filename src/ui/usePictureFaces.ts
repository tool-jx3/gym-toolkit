/** 預覽用的字載好時會變的數字：放進畫圖的相依，字到了就重畫 */
import { useEffect, useState } from 'react';
import type { Picture } from '@/core/vector';
import { facesReady } from '@/core/vector/faces';

export function usePictureFaces(picture: Picture): number {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let gone = false;
    void facesReady(picture).then((fresh) => {
      if (fresh && !gone) setVersion((v) => v + 1);
    });
    return () => {
      gone = true;
    };
  }, [picture]);
  return version;
}
