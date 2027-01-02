/**
 * 溫和活動：坐著、扶著椅子、靠著牆做的肌力、平衡與活動度。
 * 做法與份量照公開的衛教資料改寫（來源在 docs/open-source.md），姿勢是本站自己擺的。
 */
import { DOWN, hold, LIE, mirror, pose, STAND, sole } from './base.mjs';
import { chair, SEAT, wall } from './props.mjs';

const SIDE = [1, 0.18, 0.55];
const FRONT = [0.45, 0.16, 1];
const gentle = (o) => ({
  set: 'gentle',
  level: 0,
  force: 4,
  met: 2.3,
  needs: ['椅子'],
  ...o,
});
const EACH = (n, more = '') => `每邊 ${n} 下${more}`;

/** 坐在椅子上，手放大腿 */
export const CHAIR = pose(STAND, {
  hip: [0, 54, 0],
  sit: true,
  seat: SEAT,
  legs: sole(11, 43),
  arms: { on: 'thighL', off: [1, 9, 8], palm: DOWN, pole: [1, -0.2, -0.6] },
});
/** 手抓著椅子兩邊 */
const GRAB = { at: [23, 46, 6], f: [0, -1, 0.15], palm: [-1, 0, 0], pole: [0.4, 0, -1] };
/** 站在椅背後面，兩手扶著 */
const BACKREST = { at: [14, 95, 27], f: [0, -0.1, 1], palm: DOWN, pole: [0.7, -0.6, -0.6] };
const BEHIND = pose(STAND, { arms: BACKREST });
const BEHIND_CHAIR = { fixed: chair(44) };
const ON_CHAIR = { fixed: chair() };
/** 左、右各做一次 */
const both = (from, to, go, stay) => [
  [from, go, 0.5, 1],
  [to, go, stay],
  [from, go, 0.4, 1],
  [mirror(to), go, stay],
];

export const GENTLE = [
  gentle({
    id: 'gentle-sit-to-stand',
    zh: '椅子起立坐下',
    en: 'Sit to Stand',
    also: '起身 站起來 膝蓋 年長 長輩 復健',
    keys: [
      [pose(CHAIR, { legs: sole(12, 34) }), 1.6, 0.6, 1],
      [
        pose(CHAIR, {
          pelvis: [34],
          head: [-16],
          legs: sole(12, 34),
          arms: { dir: [0.05, 0.15, 1], bend: 12, palm: DOWN },
        }),
        0.9,
        0.15,
        1,
      ],
      [
        pose(STAND, {
          hip: [0, 95.3, 31],
          legs: sole(12, 34),
          arms: { dir: [0.1, -1, 0.1], bend: 8 },
        }),
        1.5,
        0.9,
      ],
      [
        pose(CHAIR, {
          hip: [0, 62, 6],
          sit: false,
          pelvis: [36],
          head: [-16],
          legs: sole(12, 34),
          arms: { dir: [0.05, 0.1, 1], bend: 12, palm: DOWN },
        }),
        1.6,
        0.1,
        1,
      ],
    ],
    props: ON_CHAIR,
    view: SIDE,
    muscles: [
      ['Quads', 1],
      ['Glutes', 0.9],
      ['Hamstrings', 0.4],
      ['Core', 0.3],
    ],
    dose: '5 下，越慢越好',
    steps: [
      '坐在椅子前半段，兩腳與骨盆同寬，踩在膝蓋下面一點的地方。',
      '身體往前傾，眼睛看前面，不要低頭。',
      '用腿的力氣慢慢站起來，站直。',
      '再慢慢坐回去；手只用來扶著保持穩定，不要用手撐起來。',
    ],
    wrong: [
      [
        'knee',
        'knees',
        '膝蓋往內夾',
        {
          legL: sole(12, 34, { pole: [-0.75, 0, 1] }),
          legR: sole(-12, 34, { pole: [0.75, 0, 1] }),
        },
      ],
    ],
  }),
  gentle({
    id: 'gentle-mini-squat',
    zh: '扶椅微蹲',
    en: 'Supported Mini Squat',
    also: '半蹲 膝蓋 年長 長輩 復健',
    keys: [
      [BEHIND, 1.6, 0.5, 1],
      [
        pose(BEHIND, {
          hip: [0, 80, -13],
          pelvis: [22],
          head: [-12],
          legs: sole(13, 0, { toe: [0.1, 1] }),
        }),
        1.6,
        0.6,
      ],
    ],
    props: BEHIND_CHAIR,
    view: SIDE,
    muscles: [
      ['Quads', 1],
      ['Glutes', 0.8],
      ['Adductors', 0.3],
    ],
    dose: '5 下',
    steps: [
      '站在椅背後面，兩手扶著，兩腳與骨盆同寬。',
      '慢慢彎膝蓋，彎到舒服的地方就好，膝蓋朝著腳趾。',
      '背一直打直。',
      '慢慢站起來，站直時屁股夾一下。',
    ],
    wrong: [['round', 'back', '駝背', { chest: [26], head: [14] }]],
  }),
  gentle({
    id: 'gentle-calf-raise',
    zh: '扶椅踮腳',
    en: 'Supported Calf Raise',
    also: '提踵 墊腳 小腿 平衡 年長 長輩 復健',
    keys: [
      [BEHIND, 1.4, 0.5, 1],
      [
        pose(BEHIND, {
          hip: [0, 105, 4],
          legs: { at: [13, 18.5, 3], foot: 27 },
          arms: { ...BACKREST, at: [14, 95, 27] },
        }),
        1.4,
        0.9,
      ],
    ],
    props: BEHIND_CHAIR,
    view: SIDE,
    muscles: [
      ['Calves', 1],
      ['Tibialis', 0.2],
    ],
    dose: '5 下',
    steps: [
      '站在椅背後面，兩手輕輕扶著。',
      '兩腳腳跟一起慢慢離地，到舒服的高度。',
      '身體往上，不要往前倒。',
      '慢慢放下來。很穩的時候，可以不扶椅子。',
    ],
    wrong: [['lean', 'torso', '身體往前倒', { pelvis: [14], chest: [10] }]],
  }),
  gentle({
    id: 'gentle-side-leg',
    zh: '扶椅側抬腿',
    en: 'Supported Side Leg Lift',
    also: '外展 屁股外側 走路 平衡 年長 長輩 復健',
    keys: both(
      pose(BEHIND, { legs: sole(9, 0) }),
      pose(BEHIND, {
        hip: [-3, 95.5, 0],
        legR: sole(-10, 0),
        legL: { dir: [0.5, -1, 0], bend: 4, foot: -4, pole: [0, 0, 1] },
      }),
      1.3,
      0.8,
    ),
    props: BEHIND_CHAIR,
    view: [-0.35, 0.16, -1],
    muscles: [
      ['Abductors', 1],
      ['Glutes', 0.6],
    ],
    dose: EACH(5),
    steps: [
      '站在椅背後面，兩手扶著。',
      '一腿往旁邊抬，抬到舒服的高度。',
      '背和骨盆保持正的，身體不要往旁邊倒。',
      '慢慢放下來，換另一腿。',
    ],
    wrong: [['lean', 'torso', '身體跟著往旁邊倒', { chest: [0, 0, -20] }]],
  }),
  gentle({
    id: 'gentle-back-leg',
    zh: '扶椅後抬腿',
    en: 'Supported Back Leg Lift',
    also: '後伸 屁股 大腿後側 年長 長輩 復健',
    keys: both(
      pose(BEHIND, { legs: sole(9, 0) }),
      pose(BEHIND, {
        hip: [-3, 95.3, 1],
        pelvis: [8],
        legR: sole(-10, 0),
        legL: { dir: [0.06, -1, -0.5], bend: 3, foot: -8, pole: [0, -0.3, 1] },
      }),
      1.3,
      4,
    ),
    props: BEHIND_CHAIR,
    view: [1, 0.18, -0.2],
    muscles: [
      ['Glutes', 1],
      ['Hamstrings', 0.8],
      ['Lower Back', 0.3],
    ],
    dose: EACH(5, '，每下停 5 秒'),
    steps: [
      '站在椅背後面，兩手扶著，身體站直。',
      '一腿伸直往後抬，不用抬很高。',
      '腰不要往後折，感覺是屁股和大腿後面在出力。',
      '停住，再慢慢放下來，換另一腿。',
    ],
    wrong: [['lean', 'torso', '身體往前趴', { pelvis: [22] }]],
  }),
  gentle({
    id: 'gentle-wall-push',
    zh: '推牆伏地挺身',
    en: 'Wall Push-Up',
    also: '牆壁 推牆 胸 手臂 年長 長輩 新手',
    keys: (() => {
      const hand = { at: [19, 128, 52], f: [0, 1, 0], palm: [0, 0, 1], pole: [0.7, -1, 0] };
      return [
        [pose(STAND, { hip: [0, 95.2, 5], pelvis: [6], arms: hand }), 1.6, 0.4, 1],
        [pose(STAND, { hip: [0, 93.5, 17], pelvis: [14], arms: hand }), 1.6, 0.5],
      ];
    })(),
    props: { fixed: wall(55) },
    view: [1, 0.14, 0.1],
    muscles: [
      ['Chest', 1],
      ['Triceps', 0.8],
      ['Front Delts', 0.6],
      ['Core', 0.3],
    ],
    dose: '3 組，每組 5～10 下',
    needs: ['牆'],
    force: 0,
    steps: [
      '面對牆站，離牆大約一個手臂的距離。',
      '兩手平貼在牆上，和胸口一樣高，手指朝上。',
      '背打直，手肘慢慢彎，讓身體靠近牆。',
      '再慢慢推回去。',
    ],
    wrong: [['sag', 'hips', '屁股往後翹', { pelvis: [18], hip: [0, 0, -14] }]],
  }),
  gentle({
    id: 'gentle-one-leg',
    zh: '扶椅單腳站',
    en: 'Supported One-Leg Stand',
    also: '平衡 防跌 跌倒 年長 長輩 復健',
    keys: both(
      pose(BEHIND, { legs: sole(9, 0) }),
      pose(BEHIND, {
        hip: [-5, 95, 0],
        legR: sole(-8, 0),
        legL: { at: [10, 27, -17], pole: [0, 0, 1], foot: 25 },
      }),
      1.2,
      4.5,
    ),
    props: BEHIND_CHAIR,
    view: SIDE,
    muscles: [
      ['Abductors', 1],
      ['Glutes', 0.6],
      ['Calves', 0.6],
      ['Core', 0.4],
    ],
    dose: EACH(3, '，每下停 5～10 秒'),
    steps: [
      '站在椅背後面或牆旁邊，手指輕輕碰著。',
      '一腳離地，站著的那腿膝蓋微微彎。',
      '骨盆兩邊一樣高，眼睛看前面。',
      '停 5～10 秒再換腳。越來越穩的時候，扶得越輕越好。',
    ],
    wrong: [['drop', 'hips', '骨盆歪一邊', { pelvis: [0, 0, 11] }]],
  }),
  gentle({
    id: 'gentle-heel-toe',
    zh: '腳跟接腳尖走直線',
    en: 'Heel-to-Toe Walk',
    also: '平衡 防跌 跌倒 走路 年長 長輩 復健',
    keys: (() => {
      const wide = { arms: { dir: [0.75, -0.7, 0.1], bend: 10 } };
      const at = (a, b) =>
        pose(STAND, {
          ...wide,
          hip: [0, 93.5, (a + b) / 2 + 2],
          legL: sole(2, a, { toe: [0, 1] }),
          legR: sole(-2, b, { toe: [0, 1] }),
        });
      return [
        [at(-40, -13), 1.1, 0.5],
        [at(14, -13), 1.2, 0.5],
        [at(14, 41), 1.2, 0.5],
        [at(14, -13), 1.2, 0.5],
      ];
    })(),
    view: [1, 0.22, 0.8],
    muscles: [
      ['Calves', 1],
      ['Abductors', 0.8],
      ['Tibialis', 0.5],
      ['Core', 0.4],
    ],
    dose: '走 5 步以上',
    needs: ['牆'],
    steps: [
      '站在牆旁邊，需要時手指可以碰牆。',
      '一腳的腳跟放到另一腳的腳尖前面，像走在一條線上。',
      '眼睛看前面，不要一直低頭看腳。',
      '慢慢走，至少 5 步；穩了再離開牆。這裡的示範是往前走兩步再退回來。',
    ],
    wrong: [['look', 'neck', '一直低頭看腳', { head: [38] }]],
  }),
  gentle({
    id: 'gentle-side-step',
    zh: '慢慢側走',
    en: 'Sideways Walking',
    also: '平衡 防跌 跌倒 走路 橫走 年長 長輩 復健',
    keys: (() => {
      const at = (x, l, r) =>
        pose(STAND, {
          hip: [x, 91.5, -3],
          pelvis: [6],
          legL: sole(l, 0),
          legR: sole(r, 0),
          arms: { dir: [0.4, -1, 0.25], bend: 25 },
        });
      return [
        [at(-28, -20, -36), 0.9, 0.3],
        [at(-8, 20, -36), 0.9, 0.2],
        [at(12, 20, 4), 0.9, 0.3],
        [at(-8, 20, -36), 0.9, 0.2],
      ];
    })(),
    view: FRONT,
    muscles: [
      ['Abductors', 1],
      ['Glutes', 0.7],
      ['Quads', 0.4],
    ],
    dose: EACH(10).replace('下', '步'),
    needs: [],
    steps: [
      '兩腳併著站，膝蓋微微彎。',
      '一腳往旁邊踩一步，慢慢的。',
      '另一腳跟上來併在一起。',
      '骨盆保持一樣高，不要一上一下。往同一邊走 10 步，再走回來。',
    ],
    wrong: [['lean', 'torso', '身體往旁邊倒', { chest: [0, 0, 18] }]],
  }),
  gentle({
    id: 'gentle-neck-turn',
    zh: '坐姿轉頭',
    en: 'Seated Neck Rotation',
    also: '脖子 落枕 肩頸 辦公室 年長 長輩 復健',
    keys: both(CHAIR, pose(CHAIR, { head: [0, 62] }), 1.6, 4),
    props: ON_CHAIR,
    view: FRONT,
    muscles: [
      ['Neck', 1],
      ['Traps', 0.4],
    ],
    dose: EACH(3, '，每下停 5 秒'),
    fits: ['warm', 'stretch'],
    steps: [
      '坐直，肩膀放下來，眼睛看前面。',
      '頭慢慢轉向一邊的肩膀，轉到舒服的地方。',
      '停 5 秒，肩膀不要跟著轉。',
      '回到中間，換另一邊。',
    ],
    wrong: [['twist', 'torso', '身體跟著轉', { chest: [0, 26] }]],
  }),
  gentle({
    id: 'gentle-chair-twist',
    zh: '坐姿抱胸轉身',
    en: 'Seated Upper-Body Twist',
    also: '上背 扭轉 辦公室 久坐 年長 長輩 復健',
    keys: (() => {
      const hug = {
        armL: {
          at: [-17, 101, 15],
          f: [-0.55, 0.7, -0.45],
          palm: [0.1, -0.5, -1],
          pole: [0.2, -1, 0.5],
        },
        armR: {
          at: [17, 100, 18],
          f: [0.55, 0.7, -0.45],
          palm: [-0.1, -0.5, -1],
          pole: [-0.2, -1, 0.5],
        },
      };
      const turned = (deg) => {
        const c = Math.cos((deg * Math.PI) / 180);
        const s = Math.sin((deg * Math.PI) / 180);
        const spin = ([x, y, z]) => [x * c + z * s, y, z * c - x * s];
        const arms = Object.fromEntries(
          Object.entries(hug).map(([k, a]) => [
            k,
            Object.fromEntries(Object.entries(a).map(([n, v]) => [n, spin(v)])),
          ]),
        );
        return pose(CHAIR, { ...arms, chest: [0, deg], head: [0, deg * 0.25] });
      };
      return [
        [turned(0), 1.6, 0.5, 1],
        [turned(40), 1.6, 4],
        [turned(0), 1.6, 0.4, 1],
        [turned(-40), 1.6, 4],
      ];
    })(),
    props: ON_CHAIR,
    view: FRONT,
    muscles: [
      ['Obliques', 1],
      ['Upper Back', 0.8],
      ['Lower Back', 0.4],
    ],
    dose: EACH(5, '，每下停 5 秒'),
    fits: ['warm', 'stretch'],
    steps: [
      '坐直，兩腳踩平，兩手交叉抱住肩膀。',
      '骨盆不動，上半身慢慢轉向一邊。',
      '轉到舒服的地方停 5 秒。',
      '回到中間，換另一邊。',
    ],
    wrong: [['slump', 'back', '駝背', { pelvis: [-12], chest: [20] }]],
  }),
  gentle({
    id: 'gentle-chair-march',
    zh: '坐姿踏步',
    en: 'Seated March',
    also: '抬膝 抬腿 髖 久坐 年長 長輩 復健',
    keys: both(
      pose(CHAIR, { arms: GRAB }),
      pose(CHAIR, { arms: GRAB, legL: { at: [11, 27, 40], foot: 8, pole: [0, 1, 0.6] } }),
      0.9,
      0.5,
    ),
    props: ON_CHAIR,
    view: SIDE,
    muscles: [
      ['Hip Flexors', 1],
      ['Quads', 0.5],
      ['Core', 0.5],
    ],
    dose: EACH(5),
    fits: ['warm'],
    steps: [
      '坐直，背不要靠著椅背，兩手扶著椅子兩邊。',
      '一腳膝蓋彎著往上抬，抬到舒服的高度。',
      '慢慢把腳放回地上，不要用摔的。',
      '換另一腳。',
    ],
    wrong: [['slump', 'back', '身體往後倒、駝背', { pelvis: [-16], chest: [20] }]],
  }),
  gentle({
    id: 'gentle-chair-chest',
    zh: '坐姿打開胸口',
    en: 'Seated Chest Stretch',
    also: '擴胸 圓肩 駝背 辦公室 久坐 年長 長輩 復健',
    keys: hold(
      CHAIR,
      pose(CHAIR, {
        pelvis: [6],
        chest: [-14],
        head: [6],
        arms: { dir: [1, -0.18, -0.32], bend: 8, palm: [0, 0, 1] },
      }),
      1.6,
      4,
    ),
    props: ON_CHAIR,
    view: FRONT,
    muscles: [
      ['Chest', 1],
      ['Front Delts', 0.8],
      ['Upper Back', 0.5],
    ],
    dose: '5 下，每下停 5～10 秒',
    fits: ['warm', 'stretch'],
    steps: [
      '坐直，背離開椅背。',
      '肩膀往後、往下放，兩手往兩邊打開。',
      '胸口輕輕往前、往上推，直到胸前有拉開的感覺。',
      '停 5～10 秒，照常呼吸，再放鬆。',
    ],
    wrong: [['shrug', 'neck', '頭往後仰', { head: [-34] }]],
  }),
  gentle({
    id: 'gentle-chair-ankle',
    zh: '坐姿勾腳壓腳',
    en: 'Seated Ankle Stretch',
    also: '腳踝 小腿 久坐 搭飛機 水腫 年長 長輩 復健',
    keys: (() => {
      const leg = (foot) =>
        pose(CHAIR, {
          arms: GRAB,
          legL: { dir: [0.06, -0.2, 1], bend: 10, foot, pole: [0, 1, 0.2] },
        });
      return [
        [leg(48), 1, 1],
        [leg(-14), 1, 1],
      ];
    })(),
    props: ON_CHAIR,
    view: [1, 0.2, 0.35],
    muscles: [
      ['Calves', 1],
      ['Tibialis', 0.9],
      ['Quads', 0.4],
    ],
    dose: '2 組，每邊 5 下',
    side: true,
    fits: ['warm'],
    steps: [
      '坐直，手扶著椅子，一腿往前伸直、腳離地。',
      '腳尖慢慢往前壓，像踩油門。',
      '再把腳尖往自己勾回來。',
      '做 5 下換腳。',
    ],
    wrong: [['slump', 'back', '身體往後倒', { pelvis: [-18], chest: [16] }]],
  }),
  gentle({
    id: 'gentle-knee-straighten',
    zh: '坐姿伸直膝蓋',
    en: 'Seated Knee Extension Hold',
    also: '股四頭 膝蓋 踢腿 跑步 久坐 年長 長輩 復健',
    keys: hold(
      pose(CHAIR, { arms: GRAB }),
      pose(CHAIR, {
        arms: GRAB,
        legL: { dir: [0.06, -0.1, 1], bend: 3, foot: -6, pole: [0, 1, 0.2] },
      }),
      1.4,
      4,
    ),
    props: ON_CHAIR,
    view: [1, 0.2, 0.35],
    muscles: [
      ['Quads', 1],
      ['Hip Flexors', 0.5],
    ],
    dose: EACH(10, '，每下停 5 秒'),
    side: true,
    steps: [
      '坐直，兩手扶著椅子。',
      '一腿慢慢伸直抬起來，腳尖朝上、稍微往外。',
      '用力收緊膝蓋上面的肌肉，停 5 秒。',
      '慢慢放下來。會痛就不要做。',
    ],
    wrong: [['slump', 'back', '身體往後倒', { pelvis: [-18], chest: [16] }]],
  }),
  gentle({
    id: 'gentle-chair-hamstring',
    zh: '坐姿大腿後側伸展',
    en: 'Seated Hamstring Stretch',
    also: '腿後 膝蓋後面 辦公室 久坐 跑步 年長 長輩 復健',
    keys: hold(
      pose(CHAIR, { hip: [0, 54, 8] }),
      pose(CHAIR, {
        hip: [0, 54, 8],
        pelvis: [32],
        head: [-10],
        legL: { at: [11, 8, 92], foot: -4, floor: true, pole: [0.05, 1, 0.2] },
        armL: { on: 'thighL', off: [3, 9, 10], palm: [-0.2, -1, 0], pole: [1, 0.1, -0.4] },
        armR: { on: 'thighR', off: [-1, 9, 10], palm: [0.2, -1, 0], pole: [-1, 0.1, -0.4] },
      }),
    ),
    props: ON_CHAIR,
    view: [1, 0.2, 0.35],
    muscles: [
      ['Hamstrings', 1],
      ['Calves', 0.5],
      ['Glutes', 0.3],
    ],
    dose: '3 組，每邊停 15 秒',
    hold: true,
    side: true,
    fits: ['stretch'],
    steps: [
      '坐在椅子前緣，一腳踩平，另一腿伸直、腳跟著地。',
      '背打直，從髖部往伸直的腿那邊前傾。',
      '同時收緊膝蓋上面的肌肉。',
      '大腿後面有拉的感覺就停住 15 秒，再換邊。',
    ],
    wrong: [['round', 'back', '駝背往下壓', { pelvis: [-20], chest: [40], head: [16] }]],
  }),
  gentle({
    id: 'gentle-pelvic-rock',
    zh: '仰臥骨盆前後搖',
    en: 'Pelvic Rock',
    also: '骨盆傾斜 下背痛 腰痛 腰痠 復健',
    keys: (() => {
      const base = pose(LIE, {
        legs: { at: [10, 8.5, 38], foot: 'flat', toe: [0, 1] },
        arms: { dir: [0.45, -0.1, 1], bend: 6, palm: DOWN, floor: true, pole: [1, -0.5, -0.4] },
      });
      return [
        [pose(base, { pelvis: [-83], chest: [-12] }), 1.6, 4],
        [pose(base, { pelvis: [-99], chest: [10] }), 1.6, 4],
      ];
    })(),
    view: [1, 0.16, 0.25],
    muscles: [
      ['Lower Back', 1],
      ['Core', 0.9],
      ['Glutes', 0.4],
    ],
    dose: '5 下，每下停 5 秒',
    needs: ['瑜珈墊'],
    fits: ['warm', 'stretch'],
    steps: [
      '躺平，兩膝彎起來，腳踩在地上。',
      '輕輕收肚子，把腰壓向地板，停 5 秒。',
      '放鬆，讓腰慢慢拱起來一點點，再停 5 秒。',
      '動作很小，不會痛的範圍就好。',
    ],
    wrong: [['lift', 'neck', '脖子用力抬頭', { head: [34] }]],
  }),
];
