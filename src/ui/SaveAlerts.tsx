/**
 * 頁首下面的儲存提醒（ToolShell 放在每個工具頁）；平常不顯示：
 * - 自動儲存失敗（瀏覽器空間滿了或被封鎖）：說明重新整理後會不見，請先存成專案檔；
 *   清完回到這個分頁時自動再存一次。
 * - 同一個工具在別的分頁改過：這個分頁暫停自動儲存（core/storage 的 tabs.ts），由使用者選要留哪一邊。
 */
import { useEffect } from 'react';
import {
  dropUnsaved,
  hasUnsaved,
  keepThisTab,
  retryFailedSaves,
  useAnySaveError,
  useSavePaused,
} from '@/core/storage';
import { Button } from './Button';
import { Notice } from './Notice';

export function SaveAlerts({ toolId }: { toolId: string }) {
  const failed = useAnySaveError(toolId);
  const paused = useSavePaused(toolId);
  if (!failed && !paused) return null;
  return (
    <div className="mx-auto w-full max-w-[1600px] px-3 pt-3 lg:px-4">
      {paused ? <PausedAlert toolId={toolId} /> : <FailedAlert toolId={toolId} />}
    </div>
  );
}

function FailedAlert({ toolId }: { toolId: string }) {
  /* 到別的分頁清出空間再回來：馬上再存一次，成功時這條提醒就消失 */
  useEffect(() => {
    const retry = () => {
      if (document.visibilityState === 'visible') retryFailedSaves(toolId);
    };
    document.addEventListener('visibilitychange', retry);
    return () => document.removeEventListener('visibilitychange', retry);
  }, [toolId]);
  return (
    <Notice tone="warning">
      剛才的修改存不進瀏覽器（空間滿了或被封鎖），關掉或重新整理這一頁就會不見。請先從右上角「專案」存成專案檔。
    </Notice>
  );
}

function PausedAlert({ toolId }: { toolId: string }) {
  /* 暫停之後這個分頁又改過：離開前由瀏覽器問一次 */
  useEffect(() => {
    const ask = (e: BeforeUnloadEvent) => {
      if (hasUnsaved(toolId)) e.preventDefault();
    };
    window.addEventListener('beforeunload', ask);
    return () => window.removeEventListener('beforeunload', ask);
  }, [toolId]);

  return (
    <Notice
      tone="warning"
      action={
        <span className="flex flex-wrap justify-end gap-2">
          <Button
            size="sm"
            variant="primary"
            onClick={() => {
              dropUnsaved(toolId);
              location.reload();
            }}
          >
            載入最新的內容
          </Button>
          <Button size="sm" onClick={() => keepThisTab(toolId)}>
            改用這個分頁的內容
          </Button>
        </span>
      }
    >
      這一頁在另一個分頁改過了。為了不蓋掉那邊的內容，這個分頁先暫停自動儲存。
    </Notice>
  );
}
