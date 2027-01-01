/**
 * 頁首：網站名稱、現在這一頁的名稱、右側動作（說明、快捷鍵、深淺色＋這一頁自己的按鈕）。
 * 匯出區登記了頁首的捷徑（ExportPanel 的 `headerShortcut`）時，工具自己的按鈕後面多一顆「匯出」（exportShortcut.tsx；
 * 量過頁首、不讓頁首變高）；沒有登記時和以前一樣。
 */
import { CircleHelp, Dumbbell, Keyboard } from 'lucide-react';
import type { MouseEvent, ReactNode } from 'react';
import { SITE_NAME } from '@/registry';
import { IconButton } from './Button';
import { cn } from './cn';
import { ExportShortcutButton } from './exportShortcut';
import { ThemeToggle } from './ThemeToggle';

export interface ToolHeaderProps {
  title: string;
  /** 工具自己的按鈕（復原／重做、專案選單…） */
  actions?: ReactNode;
  /** 「說明」鈕（收到按鈕的 click 事件：ToolShell 用它在關閉說明後把焦點還給這個按鈕） */
  onHelp?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** 「快捷鍵」鈕（收到按鈕的 click 事件：ToolShell 用它在關閉後把焦點還給這個按鈕） */
  onShortcuts?: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

export function ToolHeader({ title, actions, onHelp, onShortcuts, className }: ToolHeaderProps) {
  return (
    <header className={cn('z-30 border-b border-border bg-surface lg:sticky lg:top-0', className)}>
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-3 gap-y-1.5 px-3 py-2 lg:px-4">
        <span className="inline-flex shrink-0 items-center gap-1.5 text-sm text-muted">
          <Dumbbell aria-hidden className="size-4" />
          {SITE_NAME}
        </span>
        <span aria-hidden className="hidden h-4 w-px bg-border sm:block" />
        <h1 className="m-0 min-w-0 shrink-0 text-lg font-semibold text-fg">{title}</h1>
        <div className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-1">
          {actions}
          <ExportShortcutButton />
          {onHelp ? <IconButton label="說明" icon={<CircleHelp />} onClick={onHelp} /> : null}
          {onShortcuts ? (
            <IconButton label="快捷鍵（?）" icon={<Keyboard />} onClick={onShortcuts} />
          ) : null}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
