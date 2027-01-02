/** 椅子、牆、滾筒、球：圓柱 0、方塊 1、球 2 → [樣子, 寬, 深, 顏色, 兩端的 x y z]，公分 */
const WOOD = 0xc39a68;
const LEG = 0x8a6a45;
const WALL = 0xd9d4c8;
const FOAM = 0x4f8f8b;
const TENNIS = 0xc9d64a;
export const SEAT = 44;
const post = (x, z, top) => [1, 3.2, 3.2, LEG, x, 0, z, x, top, z];
/** 椅子：坐的人在 z＝0、臉朝 +z；turn＝−1 時反過來（人站在椅背後面扶著） */
export function chair(z = 0, turn = 1) {
  const at = (v) => z + v * turn;
  return [
    [1, 42, 42, WOOD, 0, SEAT - 4, at(3), 0, SEAT, at(3)],
    post(18, at(21), SEAT - 4),
    post(-18, at(21), SEAT - 4),
    post(18, at(-17), 92),
    post(-18, at(-17), 92),
    [1, 36, 2.4, WOOD, 0, 74, at(-17), 0, 92, at(-17)],
  ];
}
/** 牆：面朝 −z（人在前面推）或 +z（人背靠著）；z 是牆面在哪裡 */
export const wall = (z, turn = 1, top = 190) => [
  [1, 110, 4, WALL, 0, 0, z + 2 * turn, 0, top, z + 2 * turn],
];
export const ROLL = 14;
export const roller = [0, ROLL, ROLL, FOAM];
/** 滾筒橫放在 z；y 是滾筒中心的高度 */
export const rollAt = (z, half = 24, x = 0) => [x - half, ROLL / 2, z, x + half, ROLL / 2, z];
export const ball = (d = 7) => [2, d, d, TENNIS];
/** 球在哪裡：給中心 */
export const ballAt = (x, y, z, d = 7) => [x, y - d / 2, z, x, y + d / 2, z];
