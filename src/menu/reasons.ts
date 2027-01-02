/** 一次的重訓為什麼照這個順序（docs/menu.md 3.5）。來源和訓練表共用一份清單。純資料。 */
import type { SourceId } from '@/plan/reasons';
import type { Part } from './build';

export const MENU_WHY: readonly { part: Part; why: string; by: readonly SourceId[] }[] = [
  {
    part: 'warm',
    why: '先動一動讓身體熱起來，再活動等一下會練到的地方。停著拉的只停 20 秒：拉太久，力氣會暫時變小。拿重的之前，再用很輕的重量做一組同樣的動作。',
    by: ['guide', 'hold', 'time'],
  },
  {
    part: 'main',
    why: '先做用到最多肌肉的大動作，趁還有力氣；小動作放後面，有氧放最後。時間不夠時，留下練腿、推、拉各一個。',
    by: ['order', 'time'],
  },
  {
    part: 'cool',
    why: '讓心跳慢慢降下來，順便伸展練到的地方，身體會比較柔軟。研究沒有看到它能減少痠痛，趕時間可以關掉「最後收操伸展」。',
    by: ['after', 'cool', 'guide'],
  },
];
