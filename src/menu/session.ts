/** 不列入復原的狀態：分頁、是不是正在跟著做。 */
import { createPreviewStore } from '@/core/storage';
import { TOOL_ID } from './model';

export type TabId = 'menu' | 'mine' | 'output';
interface View {
  tab: TabId;
  running: boolean;
}
export const useView = createPreviewStore<View>(TOOL_ID, { tab: 'menu', running: false });
export const patchView = (v: Partial<View>): void => useView.getState().patch(v);
