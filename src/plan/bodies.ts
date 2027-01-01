/** 把每塊肌肉的深淺塗在立體的身體上，拍正面與背面。用看不見的畫布，拍完就收掉。 */
import { useEffect, useState } from 'react';
import { FOV } from '@/core/paint/stage';
import type { Bitmap } from '@/core/vector/kit';
import { loadKit } from '@/motion/library';
import { initialDoc, paintOf, shotAt, tool } from '@/motion/model';
import { GymStage } from '@/motion/stage';
import { BODY, tintOf } from './heat';

/** 站直、手放兩邊的那一刻 */
const STAND = 'bodyweight-squat';
async function shoot(sets: readonly number[], sex: 'male' | 'female', body: string, hot: string) {
  const kit = await loadKit(STAND, sex);
  const doc = {
    ...initialDoc(),
    clip: STAND,
    sex,
    gear: 'none' as const,
    shadow: false,
    colors: { body, muscle: hot },
  };
  const stage = new GymStage(document.createElement('canvas'));
  try {
    const shot = { ...shotAt(doc, kit, 0, 0), muscles: tintOf(sets) };
    const [width, height] = [BODY.width * 2, BODY.height * 2];
    return [0, 180].map((yaw): Bitmap => {
      const look = stage.frameLook([shot], { yaw, pitch: 3, fov: FOV }, width / height);
      const o = { kind: 'doll' as const, look, width, height, shot, doc: paintOf(doc) };
      return { source: stage.shoot(o), width, height };
    });
  } finally {
    stage.dispose();
  }
}
/** on＝正在看這張圖才畫 */
export function useBodies(
  sets: readonly number[],
  sex: 'male' | 'female',
  on: boolean,
): { bodies: readonly Bitmap[]; waiting: boolean } {
  const { body, muscle } = tool.use((d) => d.colors);
  const key = JSON.stringify([sets, sex, body, muscle]);
  const [got, setGot] = useState<{ key: string; bodies: readonly Bitmap[] }>({
    key: '',
    bodies: [],
  });
  useEffect(() => {
    if (!on || got.key === key) return;
    let live = true;
    const [s, x, b, m] = JSON.parse(key) as [number[], 'male' | 'female', string, string];
    const timer = window.setTimeout(() => {
      /* 沒有 3D 的瀏覽器、下載失敗：只有右邊的清單 */
      shoot(s, x, b, m)
        .catch(() => [])
        .then((bodies) => live && setGot({ key, bodies }));
    }, 60);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [key, on, got.key]);
  return { bodies: got.bodies, waiting: on && got.key !== key };
}
