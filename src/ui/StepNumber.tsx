export type StepState = 'current' | 'done' | 'todo';

/** 三種狀態的框與字（給工具自己畫的步驟號碼用） */
export const STEP_NUMBER_STATE: Record<StepState, string> = {
  current: 'border-accent font-bold text-accent',
  done: 'border-success text-success',
  todo: 'border-border-strong text-muted',
};

/** 圓框本身（不含狀態的顏色）：sm＝20 px（分頁）、md＝24 px（Stepper） */
export const STEP_NUMBER_CLASS = {
  sm: 'inline-flex size-5 shrink-0 items-center justify-center rounded-full border text-xs leading-none tabular-nums [&_svg]:size-3',
  md: 'inline-flex size-6 shrink-0 items-center justify-center rounded-full border text-xs leading-none tabular-nums [&_svg]:size-3.5',
} as const;
