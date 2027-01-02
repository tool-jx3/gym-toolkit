/**
 * 有哪些情況先不要做（規格 3.14）。瑜珈的照印度政府 AYUSH 部《Common Yoga Protocol》每個動作的注意事項整理，
 * 它沒有的（前彎抬半身、開腿前彎、獅身人面、上犬、弓、拜日式、抱雙膝）照最接近的那一個。
 * 溫和活動的是本站寫的。授權在 docs/open-source.md。純資料。
 */
import type { Clip } from './catalog';

const YOGA: Readonly<Record<string, string>> = {
  'yoga-tree': '關節炎、會頭暈',
  'yoga-forward-fold': '心臟病、椎間盤或脊椎有問題、疝氣、胃潰瘍、青光眼、高度近視、會頭暈',
  'yoga-half-lift': '心臟病、椎間盤或脊椎有問題、會頭暈',
  'yoga-wide-fold': '心臟病、椎間盤或脊椎有問題、青光眼、會頭暈',
  'yoga-triangle': '椎間盤突出、坐骨神經痛、剛動過腹部手術',
  'yoga-butterfly': '嚴重的關節炎、坐骨神經痛',
  'yoga-thunderbolt': '膝蓋痛、腳踝受傷、痔瘡',
  'yoga-child': '背忽然很痛、膝蓋關節炎',
  'yoga-seated-twist': '背忽然很痛、脊椎有問題、剛動過腹部手術',
  'yoga-camel': '心臟病、疝氣、腹部受傷、關節炎、會頭暈',
  'yoga-sphinx': '疝氣、胃潰瘍、腹部手術後兩三個月內',
  'yoga-cobra': '疝氣、胃潰瘍、腹部手術後兩三個月內',
  'yoga-upward-dog': '疝氣、胃潰瘍、腹部手術後兩三個月內',
  'yoga-locust': '下背很痛、高血壓、胃潰瘍、疝氣',
  'yoga-bow': '下背很痛、高血壓、胃潰瘍、疝氣',
  'yoga-bridge': '胃潰瘍、疝氣',
  'yoga-sun-salutation': '心臟病、椎間盤或脊椎有問題、疝氣、會頭暈',
  'stretch-knee-to-chest': '腹部受傷、疝氣、坐骨神經痛、背很痛、懷孕',
  'stretch-knees-to-chest': '腹部受傷、疝氣、坐骨神經痛、背很痛、懷孕',
};
const GENTLE =
  '椅子要穩、沒有輪子。會痛就停，照常呼吸不要憋氣。最近開過刀、跌倒過，或站不穩，先問過醫生或物理治療師，旁邊要有人。';

export function careOf(c: Clip): string | null {
  const when = YOGA[c.id];
  if (when) return `有這些情況先不要做，或先問過醫生：${when}。`;
  return c.group === 'gentle' ? GENTLE : null;
}
const OGL = 'Contains public sector information licensed under the Open Government Licence v3.0.';
/** 授權要求的標示，和內容放在一起（純文字，不放連結） */
export function creditOf(c: Clip): string | null {
  if (YOGA[c.id])
    return '注意事項照相近的動作整理自 Ministry of AYUSH《Common Yoga Protocol》（GODL-India）。';
  return c.group === 'gentle' ? `參考公開的衛教資料改寫。${OGL}` : null;
}
export const RELIEF_CREDIT = `參考 aicuc 的 trigger-point-atlas（MIT）、Richard Lebert《Evidence-Based Massage Therapy》（CC BY 4.0）與公開的衛教資料改寫。${OGL}`;
