/** 網站的名稱與各頁：標題、上面切換的那一列、頁尾的靈感來源都從這裡來。 */
export const SITE_NAME = '健身動作圖解';
/** 搜尋結果、分享連結時的說明（build/plugins.ts） */
export const SITE_SUMMARY =
  '795 個會動的立體動作（健身、瑜珈、皮拉提斯、伸展、溫和活動、按摩放鬆）：看用到哪些肌肉、怎麼做、哪裡容易做錯；排一份從暖身到伸展的菜單跟著做，排一週的訓練表，記下每次的重量看進步。';

export interface Inspiration {
  name: string;
  url?: string;
}
export interface ToolPart {
  /** 也是存檔與專案檔的 id，改了舊的存檔會讀不到 */
  id: string;
  name: string;
  inspiration?: Inspiration;
}
export interface ToolEntry {
  id: string;
  name: string;
  inspiration?: Inspiration;
  parts: readonly ToolPart[];
}

export const SITE: ToolEntry = {
  id: 'gym-motion',
  name: '動作',
  inspiration: {
    name: 'TalktoFit 3D Exercises',
    url: 'https://github.com/cihataykas/talktofit-3d-exercises',
  },
  parts: [
    { id: 'gym-motion', name: '動作' },
    { id: 'gym-menu', name: '菜單' },
    {
      id: 'gym-plan',
      name: '訓練表與紀錄',
      inspiration: { name: 'Free Trainer', url: 'https://github.com/genneel/free-trainer' },
    },
  ],
};

/** 每一頁的 id 都找得到；網站只有一個，部分的名稱用自己的 */
export function getTool(id: string): ToolEntry | undefined {
  const part = SITE.parts.find((p) => p.id === id);
  return part && { ...SITE, name: part.name };
}
