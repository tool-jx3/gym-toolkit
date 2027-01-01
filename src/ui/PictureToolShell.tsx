/** 「設定分頁＋右邊一組圖」的外框：左邊是各頁的設定分頁＋共用的「匯出」，右邊切換每一張圖。 */
import { type ReactNode, useMemo, useState } from 'react';
import type { DocTool } from '@/core/storage';
import type { Picture } from '@/core/vector';
import { DocToolShell, PictureExport, PictureStage } from './DocToolShell';
import { Segmented } from './Segmented';
import { Tabs } from './Tabs';

export interface PictureView {
  value: string;
  label: string;
  /** 看到這一張或匯出時才畫 */
  picture: () => Picture;
  /** 檔名 */
  name: string;
}

export function PictureToolShell<D extends object>({
  tool,
  id,
  name,
  usage,
  tabs,
  views,
  above,
  below,
  output,
  view: shown,
  onView,
  tab,
  onTab,
  waiting,
  stage,
}: {
  tool: DocTool<D>;
  /** testId 的開頭：`<id>-canvas`、`<id>-below` */
  id: string;
  name: string;
  usage: readonly string[];
  tabs: readonly { value: string; label: string; content: ReactNode }[];
  /** 至少一張；用 useMemo 記住 */
  views: readonly PictureView[];
  /** 預覽上面的東西（主要的按鈕） */
  above?: ReactNode;
  /** 預覽下面的一行 */
  below?: ReactNode;
  /** 匯出分頁最下面再多的東西 */
  output?: ReactNode;
  /** 由頁面決定看哪一張（和 onView 一起用；不給就自己記） */
  view?: string;
  onView?: (view: string) => void;
  /** 由頁面決定停在哪個設定分頁（和 onTab 一起用；不給就自己記） */
  tab?: string;
  onTab?: (tab: string) => void;
  /** 圖還在算：按了匯出會等到算好再存 */
  waiting?: boolean;
  /** 預覽區：最高多高、照螢幕大小畫（整頁小字的圖） */
  stage?: { maxViewportHeight?: string; sharp?: boolean };
}) {
  const [own, setOwn] = useState(views[0]!.value);
  const current = views.find((v) => v.value === (shown ?? own)) ?? views[0]!;
  const picture = useMemo(() => current.picture(), [current.picture]);
  return (
    <DocToolShell
      tool={tool}
      usage={usage}
      settings={
        <Tabs
          aria-label="設定分類"
          defaultValue={tabs[0]!.value}
          value={tab}
          onValueChange={onTab}
          items={[
            ...tabs,
            {
              value: 'output',
              label: '匯出',
              content: (
                <div className="flex min-w-0 flex-col gap-4">
                  <PictureExport current={{ name: current.name, picture }} waiting={waiting} />
                  {output}
                </div>
              ),
            },
          ]}
        />
      }
      preview={
        <div className="flex min-w-0 flex-col gap-3">
          {above}
          {views.length > 1 && (
            <Segmented
              aria-label="預覽"
              value={current.value}
              onValueChange={onView ?? setOwn}
              options={views.map((v) => ({ value: v.value, label: v.label }))}
            />
          )}
          <PictureStage
            {...stage}
            picture={picture}
            label={`${name}：${current.label}`}
            testId={`${id}-canvas`}
          />
          {below && (
            <p className="m-0 text-sm text-muted" data-testid={`${id}-below`}>
              {below}
            </p>
          )}
        </div>
      }
    />
  );
}
