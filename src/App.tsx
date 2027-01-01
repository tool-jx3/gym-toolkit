/** 整個網站：「動作」與「訓練表與紀錄」兩頁，各有自己的設定、預覽與自動儲存。用到才載入。 */
import { lazyPart, ToolParts } from '@/ui/ToolParts';

const PARTS = {
  'gym-motion': lazyPart(() => import('./motion/App')),
  'gym-plan': lazyPart(() => import('./plan/App')),
};

export const App = () => <ToolParts parts={PARTS} />;
