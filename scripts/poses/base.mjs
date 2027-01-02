/** 常用的起始姿勢，改幾個地方就是另一個姿勢 */
import { mirror, STAND, shift } from './figure.mjs';

export { mirror, STAND, shift };
export const DOWN = [0, -1, 0];
export const UP = [0, 1, 0];
export const pose = (base, over = {}) => {
  const out = { ...base, ...over };
  /* 兩邊一樣的只寫一次：legs、arms 寫左邊的 */
  for (const k of ['leg', 'arm'])
    if (over[`${k}s`]) {
      const both = over[`${k}s`];
      out[`${k}L`] = over[`${k}L`] ?? both;
      out[`${k}R`] = over[`${k}R`] ?? mirror({ ...base, [`${k}L`]: both })[`${k}R`];
      delete out[`${k}s`];
    }
  return out;
};
/** 手平貼地板 */
export const palm = (x, z, f = [0, 0, 1], more = {}) => ({
  at: [x, 3, z],
  f,
  palm: DOWN,
  floor: true,
  ...more,
});
/** 腳踩地板 */
export const sole = (x, z, more = {}) => ({ at: [x, z], foot: 'flat', ...more });

/** 坐著、腿往前伸直 */
export const SIT = pose(STAND, {
  hip: [0, 10, 0],
  sit: true,
  pelvis: [0],
  legs: { at: [9, 8, 87], foot: 5, floor: true },
  arms: palm(25, 2),
});
/** 躺著，頭在 −z */
export const LIE = pose(STAND, {
  hip: [0, 11, 0],
  sit: true,
  pelvis: [-90],
  legs: { at: [10, 8, 87], foot: 30, floor: true },
  arms: { dir: [0.45, -0.1, 1], bend: 8, palm: DOWN, floor: true, pole: [1, -0.5, -0.4] },
});
/** 趴著，頭在 +z */
export const PRONE = pose(STAND, {
  hip: [0, 11, 0],
  sit: true,
  pelvis: [90],
  legs: { at: [9, 8, -87], foot: 63, floor: true },
  arms: palm(26, 42, [-0.1, 0, 1]),
});
/** 四足跪姿 */
export const FOURS = pose(STAND, {
  hip: [0, 48, 0],
  pelvis: [86],
  head: [-14],
  legs: { at: [9, 6, -45], foot: 63, floor: true, pole: [0, -1, 0.6] },
  arms: palm(18, 50),
});
/** 跪著，大腿直立 */
export const KNEEL = pose(STAND, {
  hip: [0, 48, 0],
  legs: { at: [9, 6, -45], foot: 63, floor: true },
});
/** 盤腿 */
export const CROSS = pose(SIT, {
  legL: { at: [-6, 5, 28], foot: 35, pole: [0.91, 0.22, 0.17], floor: true },
  legR: { at: [17, 8, 40], foot: 35, pole: [-0.94, 0.31, 0.13], floor: true },
  arms: { on: 'kneeL', off: [-3, 4, 3], palm: DOWN },
});
/** 下犬 */
export const DOG = pose(STAND, {
  hip: [0, 86, 0],
  pelvis: [124],
  chest: [2],
  head: [10],
  legs: sole(10, -46),
  arms: palm(19, 72),
});
/** 高棒式 */
export const PLANK = pose(STAND, {
  hip: [0, 42, 0],
  pelvis: [76],
  head: [-8],
  legs: { at: [9, 20, -84], foot: -6, floor: true },
  arms: palm(19, 62),
});

/** 手往上伸直 */
export const REACH = { dir: [0.1, 1, 0.02], bend: 4, palm: [-1, 0, 0] };
/** 胸前合掌；給手心的高度與前後 */
export const pray = (y, z) => ({
  at: [1.6, y, z],
  f: [0, 1, 0.12],
  palm: [-1, 0, 0],
  pole: [1, -0.25, -0.1],
  firm: true,
});
/** 準備 → 做到位停住 → 回去 */
export const hold = (from, to, go = 1.8, stay = 5) => [
  [from, go, 0.5, 1],
  [to, go, stay],
];
