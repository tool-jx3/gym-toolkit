/**
 * 兩頁的切換（registry 的 `parts`）：每一頁有自己的設定、預覽與自動儲存，外框是各自的 `ToolShell`（`toolId` 給那一頁的 id），
 * 切換列由 ToolShell 自動放（`PartNav`）。用到才載入（載入時先顯示頁首）；切走時畫面留著（`Activity`），切回來還在原本的地方。
 */
import { Activity, type ComponentType, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { partFromUrl, rememberPart } from '@/core/parts';
import { ToolShell } from './ToolShell';

/** 用到才載入的頁（檔案匯出 `App`） */
export const lazyPart = (load: () => Promise<{ App: ComponentType }>) =>
  lazy(() => load().then((m) => ({ default: m.App })));

/** parts：id → 畫面（`lazyPart(...)`） */
export function ToolParts({ parts }: { parts: Readonly<Record<string, ComponentType>> }) {
  const [current, setCurrent] = useState(() => partFromUrl(location.hash));
  const [opened, setOpened] = useState<readonly string[]>([current]);
  const now = useRef(current);
  /** 網址沒有寫是哪一頁時看的是哪一頁：按瀏覽器的上一頁回到那裡時要打開它，不是「上次看的」 */
  const home = useRef(current);
  useEffect(() => {
    rememberPart(now.current);
    const go = () => {
      /* 頁內的連結（例如「跳到預覽」）不是切換 */
      if (location.hash && !(location.hash.slice(1) in parts)) return;
      const next = location.hash ? partFromUrl(location.hash) : home.current;
      if (next === now.current) return;
      now.current = next;
      rememberPart(next);
      setOpened((list) => (list.includes(next) ? list : [...list, next]));
      setCurrent(next);
      window.scrollTo(0, 0);
    };
    const onHash = (e: HashChangeEvent) => {
      if (!(new URL(e.oldURL || location.href).hash.slice(1) in parts)) home.current = now.current;
      go();
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [parts]);
  return opened.map((part) => {
    const Part = parts[part];
    return Part ? (
      <Activity key={part} mode={part === current ? 'visible' : 'hidden'}>
        <Suspense fallback={<ToolShell toolId={part} body={null} />}>
          <Part />
        </Suspense>
      </Activity>
    ) : null;
  });
}
