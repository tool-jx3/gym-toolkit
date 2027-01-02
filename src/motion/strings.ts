/** 介面文字 */
import type { MapKind } from '@/core/paint/stage';
import type { Sex } from './library';
import type { AngleId } from './session';

export const KINDS: readonly MapKind[] = ['doll', 'line', 'depth', 'bones'];
export const KIND_LABEL: Record<MapKind, string> = {
  doll: '立體',
  line: '線稿',
  depth: '深度圖',
  bones: '骨架',
};
export const KIND_HINT: Record<MapKind, string> = {
  doll: '有光影和肌肉的樣子，照著畫，或給 ChatGPT、Gemini 這類看得懂圖的 AI。',
  line: '外框與肌肉的線條。可以印出來描，也可以給 ControlNet 的 Lineart、Canny。',
  depth: '越白越近。給 ControlNet 的 Depth。',
  bones: 'OpenPose 的 18 個點，沒有手指。給 ControlNet 的 OpenPose，預處理器選「無」。',
};
export const ANGLE_LABEL: Record<AngleId, string> = {
  now: '現在的角度',
  front: '正面',
  quarter: '斜前',
  side: '側面',
  rear: '斜後',
  back: '背面',
  high: '俯視',
  top: '正上方',
  low: '仰視',
  best: '最清楚',
  guide: '看錯誤的角度',
};
export const ANGLES: readonly AngleId[] = [
  'now',
  'best',
  'front',
  'quarter',
  'side',
  'rear',
  'back',
  'high',
  'low',
];
export const SEX_LABEL: Record<Sex, string> = { male: '男性', female: '女性' };
export const S = {
  file: '健身動作',
  canvas: '動作的預覽',
  noCanvas: '這個瀏覽器沒辦法建立畫布。',
  noWebgl: '這個瀏覽器沒辦法顯示 3D 畫面。請更新瀏覽器，或在設定裡打開硬體加速。',
  failed: '動作沒有下載成功。請檢查網路，再按「再試一次」。',
  notReady: '動作還沒下載好，請等一下再試。',
  care: '畫畫與認識動作用的參考，不是教練或醫師的建議。身體受過傷、有不舒服，或要練很重的重量，先請教專業的人。這裡不判斷哪裡出了問題。',
  usage: [
    '點一下身體上的肌肉，「動作」就只列出練那裡的動作；也可以用分類、器材或文字找。按一下動作就會播放，拖時間軸可以停在任何一格。',
    '「什麼時候做」切到暖身或收操伸展，會換成適合練之前、練完做的動作和份量。拖預覽轉鏡頭，或按「正面」「背面」這些按鈕。',
    '哪裡痠、哪裡緊，到「哪裡緊」點那個地方：看怎麼按、按多久、什麼時候不要按、什麼時候要看醫生，再排成菜單跟著做。',
    '到「做法與錯誤」看要準備什麼、一步一步怎麼做、用到哪些肌肉；按一種常見的錯誤，再切換「正確」和「錯誤」比較。',
    '在「畫面」換男性或女性的身體、腿的粗細、左右相反、拿掉器材，或改顏色與光。牆、椅子、機器擋到人的時候會變半透明，也可以改成一直半透明或實心。',
    '在「比較」挑另一個動作並排一起播放，看用到的肌肉差在哪裡；也會列出練差不多地方的動作。',
    '按「加到菜單」排進今天要做的；按「加到訓練表」或「記一組」，會送到「訓練表與紀錄」。',
    '在「匯出」存圖片、線稿、深度圖、骨架、動圖、影片或 3D 檔，也有給畫圖 AI 的提示詞。',
  ],
} as const;
