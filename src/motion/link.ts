/** 「動作」「菜單」「訓練表與紀錄」之間：帶著一個動作切過去。用到才載入另一邊。 */
import { openPart } from '@/core/parts';

/** 加到一週的訓練表，傳回排在哪一天；那一天滿了是 null */
export async function addToPlan(clip: string): Promise<string | null> {
  const { addClip, tool } = await import('@/plan/model');
  let day: string | null = null;
  tool.edit((d) => {
    day = addClip(d, clip);
  });
  return day;
}
/** 加到現在的菜單，傳回放在哪一段；滿了是 null */
export async function addToMenu(clip: string): Promise<string | null> {
  const [{ addStep, tool }, { PART_LABEL }] = await Promise.all([
    import('@/menu/model'),
    import('@/menu/strings'),
  ]);
  let part: keyof typeof PART_LABEL | null = null;
  tool.edit((d) => {
    part = addStep(d, clip);
  });
  return part && PART_LABEL[part];
}
/** 把一個地方的按摩與伸展排成一份新的菜單，打開「菜單」 */
export async function menuOf(title: string, clips: readonly string[]): Promise<void> {
  const [{ takeList, tool }, { patchView }] = await Promise.all([
    import('@/menu/model'),
    import('@/menu/session'),
  ]);
  tool.edit((d) => takeList(d, title, clips));
  patchView({ tab: 'menu' });
  openPart('gym-menu');
}
/** 打開「紀錄」，選好這個動作 */
export async function logSet(clip: string): Promise<void> {
  const { patchView } = await import('@/plan/session');
  patchView({ tab: 'log', view: 'progress', clip });
  openPart('gym-plan');
}
/** 在「動作」看這個動作怎麼做 */
export async function showClip(clip: string): Promise<void> {
  const [{ applyClip }, { getStage, patchView }] = await Promise.all([
    import('./actions'),
    import('./session'),
  ]);
  /* 那邊的畫面還沒開：打開時重新取景 */
  patchView(getStage() ? { tab: 'study' } : { tab: 'study', look: null });
  applyClip(clip);
  openPart('gym-motion');
}
