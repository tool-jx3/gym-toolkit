/** 介面文字、現成的菜單 */
import type { Kind, Part, Setup } from './build';
import type { Sound } from './model';

export const KIND_LABEL: Record<Kind, string> = {
  lift: '重訓',
  yoga: '瑜珈',
  pilates: '皮拉提斯',
  stretch: '伸展',
  gentle: '溫和活動',
  massage: '按摩放鬆',
};
export const PART_LABEL: Record<Part, string> = {
  warm: '暖身',
  main: '主要的動作',
  cool: '收操伸展',
};
export const LEVEL_TEXT = ['只要入門的', '到中等', '難的也可以'] as const;
export const SOUND_LABEL: Record<Sound, string> = { off: '沒有', beep: '嗶聲', voice: '念出來' };

export const READY: readonly { name: string; about: string; setup: Partial<Setup> }[] = [
  {
    name: '早上醒來的瑜珈',
    about: '貓駝式、下犬式、拜日式',
    setup: { kind: 'yoga', focus: 'full', minutes: 15, level: 0 },
  },
  {
    name: '睡前放鬆瑜珈',
    about: '坐著、躺著慢慢停',
    setup: { kind: 'yoga', focus: 'sleep', minutes: 15, level: 1 },
  },
  {
    name: '久坐肩頸伸展',
    about: '脖子、肩膀、胸口、手腕',
    setup: { kind: 'stretch', focus: 'office', minutes: 10, level: 1 },
  },
  {
    name: '跑步後腿部伸展',
    about: '小腿、大腿前後、臀部',
    setup: { kind: 'stretch', focus: 'legs', minutes: 10, level: 1 },
  },
  {
    name: '坐著就能做的活動',
    about: '脖子、上背、腿，一張椅子就好',
    setup: { kind: 'gentle', focus: 'seat', minutes: 10, level: 0 },
  },
  {
    name: '長輩練腿與平衡',
    about: '扶著椅子起立、踮腳、單腳站',
    setup: { kind: 'gentle', focus: 'balance', minutes: 15, level: 0 },
  },
  {
    name: '肩頸按摩放鬆',
    about: '用手和一顆網球，按完再拉',
    setup: { kind: 'massage', focus: 'office', minutes: 10, level: 0 },
  },
  {
    name: '運動後按腿',
    about: '滾筒按大腿、小腿，踩球',
    setup: { kind: 'massage', focus: 'legs', minutes: 15, level: 1 },
  },
  {
    name: '皮拉提斯經典墊上',
    about: '照經典的順序，從百次拍水到美人魚',
    setup: { kind: 'pilates', focus: 'full', minutes: 20, level: 1 },
  },
  {
    name: '皮拉提斯練肚子',
    about: '躺著練，從腳趾點地開始',
    setup: { kind: 'pilates', focus: 'belly', minutes: 10, level: 1 },
  },
  {
    name: '在家徒手全身',
    about: '不用器材，連暖身與收操',
    setup: { kind: 'lift', focus: 'full', minutes: 30, kit: 'none', goal: 'fit', level: 1 },
  },
  {
    name: '啞鈴上半身',
    about: '推、拉、肩膀、手臂',
    setup: { kind: 'lift', focus: 'upper', minutes: 45, kit: 'dumbbell', goal: 'muscle', level: 1 },
  },
];

export const S = {
  name: '菜單',
  usage: [
    '在「排菜單」選想做哪一類、練哪裡、做幾分鐘，馬上排好一份；或按一份現成的。',
    '每個動作可以改組數、次數、秒數、休息，往前往後移，換一個，或拿掉。按圖看它怎麼做。',
    '重訓的最下面有「為什麼這樣排」，說明暖身、主要的動作、收操的順序，和依據哪些研究。',
    '重訓可以打開「收操加按摩」，練完順便按練到的地方；哪裡特別緊，到「動作」的「哪裡緊」排一份。',
    '在「動作」找到喜歡的，按「加到菜單」；之後重排也會留著。',
    '按「開始跟著做」：立體的人示範，旁邊寫著做法，倒數、換邊、休息都會提醒。',
    '照次數做的動作可以按「用鏡頭數次數」，讓全身都進畫面，它會幫你數，數滿就往下；畫面不會錄、也不會傳出去。',
    '做完可以把每一組記到「訓練表與紀錄」，下次就看得到上次做多少。',
    '喜歡的菜單按「留著」，之後在「我的菜單」打開；「一週的訓練表」排好的每一天也能從那裡帶進來。',
    '「匯出」可以存成 A4 的 PDF 或圖，上面寫著做法。',
  ],
} as const;
