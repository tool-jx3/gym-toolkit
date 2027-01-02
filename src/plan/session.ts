/** 不列入復原的狀態：分頁、看哪一張圖、正在記哪個動作。 */
import { createPreviewStore } from '@/core/storage';
import type { Heat } from './heat';
import { TOOL_ID } from './model';

export type TabId = 'plan' | 'why' | 'weight' | 'log' | 'output';
interface View {
  tab: TabId;
  view: 'week' | 'progress' | 'body';
  /** 人體圖看訓練表，還是這七天的紀錄 */
  heat: Heat;
  /** 槓片計算：要多重、槓子多重（照現在的單位） */
  target: number;
  bar: number;
  /** 沒有的槓片 */
  without: number[];
  /** 紀錄看哪個動作；空的＝訓練表的第一個 */
  clip: string;
}
export const useView = createPreviewStore<View>(TOOL_ID, {
  tab: 'plan',
  view: 'week',
  heat: 'plan',
  target: 60,
  bar: 20,
  without: [],
  clip: '',
});
export const patchView = (v: Partial<View>): void => useView.getState().patch(v);
