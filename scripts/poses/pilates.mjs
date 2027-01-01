/** 皮拉提斯（墊上）：姿勢、說明與份量都是本站照一般常見的做法寫的 */
import { DOWN, hold, LIE, mirror, PLANK, PRONE, palm, pose, SIT, STAND, sole } from './base.mjs';

const SIDE = [1, 0.25, 0.35];
const HIGH = [0.9, 0.5, 0.6];
const pilates = (o) => ({ set: 'pilates', level: 0, force: 4, met: 3, needs: ['瑜珈墊'], ...o });

/** 桌面：躺著，大腿直立、小腿和地板平行 */
const TABLE = { at: [8, 53, 47], pole: [0, 1, -0.2], foot: 35 };
const LONG = { dir: [0.07, 0.6, 1], bend: 3, foot: 50 };
const HOVER = { dir: [0.07, 0.17, 1], bend: 3, foot: 50 };
const FLAT = { at: [9, 8.5, 34], foot: 'flat', toe: [0, 1] };
/** 頭和肩膀抬起來 */
const CURL = { chest: [34], head: [22] };
const SIDES = { dir: [0.28, 0.1, 1], bend: 3, palm: DOWN };
const DOWNARMS = { dir: [0.35, -0.1, 1], bend: 6, palm: DOWN, floor: true, pole: [1, -0.5, -0.4] };
/** 左側躺：頭在 −z，臉朝 +x；下面的手枕著頭 */
const LYING = pose(LIE, {
  hip: [0, 17, 0],
  pelvis: [-90, 0, 0, 90],
  chest: [0, 0, -4],
  head: [0, 0, 16],
  legL: { dir: [0.16, -0.05, 1], bend: 3, foot: 45, floor: true },
  legR: { dir: [0.16, 0.03, 1], bend: 3, foot: 45 },
  armL: { at: [8, 5, -98], f: [0, 0, -1], palm: [0, 1, 0], floor: true },
  armR: palm(34, -28, [0, 0, -1], { pole: [0.2, 1, 0.4] }),
});
LYING.armR = { ...LYING.armR, at: [32, 3, -30] };
const both = (p) => [p, mirror(p)];

export const PILATES = [
  pilates({
    id: 'pilates-hundred',
    zh: '百次拍水',
    en: 'The Hundred',
    also: '一百下 腹肌',
    keys: (() => {
      const up = pose(LIE, { ...CURL, legs: LONG, arms: { ...SIDES, dir: [0.28, 0.2, 1] } });
      const low = pose(up, { arms: { ...SIDES, dir: [0.28, -0.02, 1] } });
      return [
        [up, 0.35, 0.05],
        [low, 0.35, 0.05],
        [up, 0.35, 0.05],
        [low, 0.35, 0.05],
        [up, 0.35, 0.05],
        [low, 0.35, 0.05],
      ];
    })(),
    peak: 0.02,
    view: SIDE,
    muscles: [
      ['Core', 1],
      ['Hip Flexors', 0.7],
      ['Neck', 0.4],
      ['Lats', 0.3],
    ],
    dose: '拍 100 下（吸氣 5 下、吐氣 5 下，共 10 輪）',
    steps: [
      '躺著，頭和肩膀抬起來，兩腿伸直抬到斜上方。',
      '兩手伸直，在身體旁邊小小地上下拍，像拍水。',
      '吸氣拍 5 下、吐氣拍 5 下，做 10 輪。',
      '腰離開地板的話，就把腿抬高一點或膝蓋彎起來。',
    ],
    wrong: [['arch', 'back', '腰離開地板', { pelvis: [14], chest: [-14] }]],
  }),
  pilates({
    id: 'pilates-roll-up',
    zh: '捲上坐起',
    en: 'Roll Up',
    also: '捲腹 仰臥起坐 脊椎',
    keys: [
      [
        pose(LIE, { arms: { dir: [0.14, 0.12, -1], bend: 4, palm: [0, 1, 0], floor: true } }),
        2.2,
        0.5,
        1,
      ],
      [
        pose(LIE, {
          chest: [20],
          head: [24],
          arms: { dir: [0.12, 1, 0.25], bend: 3, palm: [-1, 0, 0] },
        }),
        1.1,
        0,
      ],
      [
        pose(SIT, {
          pelvis: [-44],
          chest: [44],
          head: [20],
          arms: { dir: [0.1, 0.25, 1], bend: 3, palm: [-1, -0.4, 0] },
        }),
        1.1,
        0,
      ],
      [
        pose(SIT, {
          pelvis: [14],
          chest: [46],
          head: [20],
          arms: { at: [14, 26, 88], f: [0, -0.1, 1], palm: [-0.4, -1, 0] },
        }),
        1.1,
        1,
      ],
      [
        pose(SIT, {
          pelvis: [-44],
          chest: [44],
          head: [20],
          arms: { dir: [0.1, 0.25, 1], bend: 3, palm: [-1, -0.4, 0] },
        }),
        1.1,
        0,
      ],
      [
        pose(LIE, {
          chest: [20],
          head: [24],
          arms: { dir: [0.12, 1, 0.25], bend: 3, palm: [-1, 0, 0] },
        }),
        1.1,
        0,
      ],
    ],
    peak: 4.4,
    view: SIDE,
    muscles: [
      ['Core', 1],
      ['Hip Flexors', 0.7],
      ['Hamstrings', 0.4],
      ['Lower Back', 0.3],
    ],
    dose: '5～8 下，慢慢做',
    level: 1,
    steps: [
      '躺平，兩手往頭頂的方向伸。',
      '手先舉到胸口上方，再把頭、肩膀、背一節一節捲離地板。',
      '坐起來後往腳的方向伸，肚子往裡收。',
      '再從尾骨開始一節一節慢慢躺回去，不要用衝的。',
    ],
    wrong: [['jerk', 'back', '背打直硬坐起來', { chest: [-38], head: [-14] }]],
  }),
  pilates({
    id: 'pilates-leg-circles',
    zh: '單腿畫圈',
    en: 'Single Leg Circles',
    also: '髖關節 畫圓',
    keys: [
      [0.06, 1, 0.1],
      [-0.25, 1, 0.5],
      [0.05, 0.75, 1],
      [0.5, 1, 0.6],
    ].map((dir, i) => [
      pose(LIE, { legL: { dir, bend: 3, foot: 50 }, arms: DOWNARMS }),
      0.9,
      i ? 0 : 0.1,
    ]),
    peak: 2.8,
    view: HIGH,
    muscles: [
      ['Hip Flexors', 1],
      ['Core', 0.8],
      ['Adductors', 0.6],
      ['Abductors', 0.5],
    ],
    dose: '每邊往內、往外各 5 圈',
    side: true,
    fits: ['warm'],
    steps: [
      '躺著，一腿伸直貼地，另一腿往天花板伸。',
      '用髖部帶動，在空中畫圓，先小圈再大圈。',
      '骨盆不要跟著晃，兩手壓穩地板。',
      '往內畫完換往外畫，再換腿。',
    ],
    wrong: [['rock', 'hips', '骨盆跟著晃', { pelvis: [0, 0, 0, 20], chest: [0, -16] }]],
  }),
  pilates({
    id: 'pilates-rolling-ball',
    zh: '滾球',
    en: 'Rolling Like a Ball',
    also: '滾背 按摩脊椎',
    keys: (() => {
      const tuck = (pelvis) => {
        const a = (pelvis * Math.PI) / 180;
        const turn = (y, z) => [
          0.05,
          y * Math.cos(a) - z * Math.sin(a),
          y * Math.sin(a) + z * Math.cos(a),
        ];
        return pose(SIT, {
          hip: [0, 14, (pelvis / 90) * 34],
          pelvis: [pelvis],
          chest: [46],
          head: [30],
          legs: { dir: turn(-0.1, 1), bend: 142, foot: 40, pole: turn(1, 0.2) },
          arms: { on: 'shinL', off: [4, 2, 5], palm: [-1, 0, -0.5] },
        });
      };
      return [
        [tuck(-22), 1.5, 0.6],
        [tuck(-142), 1.5, 0.1],
      ];
    })(),
    view: SIDE,
    muscles: [
      ['Core', 1],
      ['Lower Back', 0.5],
      ['Hip Flexors', 0.4],
    ],
    dose: '6～10 下',
    steps: [
      '坐在墊子前端，抱住小腿，背捲成圓圓的，腳離地。',
      '吸氣往後滾到肩膀，不要滾到脖子。',
      '吐氣用肚子的力氣滾回來坐穩。',
      '從頭到尾保持一樣的圓形。',
    ],
    wrong: [['flat', 'back', '背打直了，滾不順', { chest: [-36], head: [-20] }]],
  }),
  pilates({
    id: 'pilates-single-leg-stretch',
    zh: '單腿伸展',
    en: 'Single Leg Stretch',
    also: '腹肌 換腿',
    keys: both(
      pose(LIE, {
        ...CURL,
        legL: { at: [8, 44, 22], pole: [0, 1, -0.7], foot: 45 },
        legR: { dir: [-0.07, 0.5, 1], bend: 3, foot: 50 },
        armL: { on: 'ankleL', off: [3, 6, -2], palm: [-1, 0, 0.2] },
        armR: { on: 'kneeL', off: [-3, 2, 6], palm: [0.4, 0, -1] },
      }),
    ).map((p) => [p, 0.9, 0.5]),
    view: SIDE,
    muscles: [
      ['Core', 1],
      ['Hip Flexors', 0.8],
      ['Quads', 0.4],
      ['Neck', 0.3],
    ],
    dose: '每邊 8～10 下',
    steps: [
      '躺著，頭和肩膀抬起來，一膝拉向胸口。',
      '另一腿往斜前方伸直，不要碰地。',
      '吐氣換腿，手跟著換到另一邊膝蓋。',
      '肩膀不要掉下去，腰貼著地板。',
    ],
    wrong: [['drop', 'neck', '頭和肩膀掉下去', { chest: [-30], head: [-24] }]],
  }),
  pilates({
    id: 'pilates-double-leg-stretch',
    zh: '雙腿伸展',
    en: 'Double Leg Stretch',
    also: '腹肌',
    keys: [
      [
        pose(LIE, {
          ...CURL,
          legs: { at: [8, 44, 24], pole: [0.05, 1, -0.6], foot: 45 },
          arms: { on: 'shinL', off: [4, 5, 2], palm: [-1, 0, 0] },
        }),
        1.3,
        0.6,
      ],
      [
        pose(LIE, {
          ...CURL,
          legs: { dir: [0.06, 0.65, 1], bend: 3, foot: 50 },
          arms: { dir: [0.14, 0.75, -1], bend: 4, palm: [-0.3, 1, 0] },
        }),
        1.3,
        1,
      ],
    ],
    view: SIDE,
    muscles: [
      ['Core', 1],
      ['Hip Flexors', 0.8],
      ['Lats', 0.4],
      ['Neck', 0.3],
    ],
    dose: '8～10 下',
    level: 1,
    steps: [
      '躺著，頭和肩膀抬起來，兩膝抱向胸口。',
      '吸氣，兩手往頭後、兩腿往斜前方同時伸直。',
      '吐氣，手從旁邊繞回來抱住小腿。',
      '腿伸出去的時候腰要貼著地板。',
    ],
    wrong: [['arch', 'back', '腰離開地板', { pelvis: [16], chest: [-16] }]],
  }),
  pilates({
    id: 'pilates-scissors',
    zh: '剪刀腿',
    en: 'Single Straight Leg Stretch',
    also: '直腿交換 腹肌 腿後側',
    keys: both(
      pose(LIE, {
        ...CURL,
        legL: { dir: [0.05, 1, 0.02], bend: 4, foot: 45 },
        legR: { dir: [-0.07, 0.26, 1], bend: 3, foot: 50 },
        arms: { on: 'shinL', off: [5, -6, -4], palm: [-1, 0, 0.6] },
        armR: { on: 'shinL', off: [-5, -6, -4], palm: [1, 0, 0.6] },
      }),
    ).map((p) => [p, 0.9, 0.5]),
    view: SIDE,
    muscles: [
      ['Core', 1],
      ['Hamstrings', 0.7],
      ['Hip Flexors', 0.8],
      ['Neck', 0.3],
    ],
    dose: '每邊 8～10 下',
    level: 1,
    steps: [
      '躺著，頭和肩膀抬起來，兩腿往上伸直。',
      '兩手扶一條腿的小腿，另一腿往下放到離地一點。',
      '輕輕把腿往自己拉兩下，吐氣換腿。',
      '兩腿保持伸直，身體不要左右晃。',
    ],
    wrong: [['drop', 'neck', '頭和肩膀掉下去', { chest: [-30], head: [-24] }]],
  }),
  pilates({
    id: 'pilates-lower-lift',
    zh: '直腿放下抬起',
    en: 'Double Straight Leg Lower',
    also: '下腹 抬腿',
    keys: [
      [pose(LIE, { legs: { dir: [0.05, 1, 0.05], bend: 3, foot: 50 }, arms: DOWNARMS }), 1.2, 0.4],
      [pose(LIE, { legs: { dir: [0.05, 0.42, 1], bend: 3, foot: 50 }, arms: DOWNARMS }), 2, 0.5],
    ],
    view: SIDE,
    muscles: [
      ['Core', 1],
      ['Hip Flexors', 0.9],
      ['Quads', 0.4],
      ['Adductors', 0.4],
    ],
    dose: '8～10 下',
    level: 1,
    steps: [
      '躺著，兩腿併攏往天花板伸直。',
      '吸氣，慢慢把兩腿放低，放到腰快要離地之前就停。',
      '吐氣，用肚子的力氣把腿抬回來。',
      '腰會痛就把膝蓋彎起來做。',
    ],
    wrong: [['arch', 'back', '腰離開地板', { pelvis: [16], chest: [-16] }]],
  }),
  pilates({
    id: 'pilates-criss-cross',
    zh: '十字交叉',
    en: 'Criss Cross',
    also: '腳踏車捲腹 側腹',
    keys: both(
      pose(LIE, {
        chest: [34, 34],
        head: [14, 10],
        legL: { at: [8, 44, 24], pole: [0, 1, -0.7], foot: 45 },
        legR: { dir: [-0.07, 0.42, 1], bend: 3, foot: 50 },
      }),
    ).map((p) => [
      {
        ...p,
        armL: { at: [22, 43, -62], f: [-0.9, 0.1, -0.4], palm: [0, 1, 0.5], pole: [1, 0.3, 0] },
        armR: { at: [-22, 43, -62], f: [0.9, 0.1, -0.4], palm: [0, 1, 0.5], pole: [-1, 0.3, 0] },
      },
      0.9,
      0.6,
    ]),
    view: HIGH,
    muscles: [
      ['Obliques', 1],
      ['Core', 0.9],
      ['Hip Flexors', 0.7],
    ],
    dose: '每邊 8～10 下',
    level: 1,
    steps: [
      '躺著，兩手放在頭後面，頭和肩膀抬起來。',
      '一膝彎起來，身體往那邊轉；另一腿伸直離地。',
      '吐氣換邊，轉的是胸口，不是用手拉頭。',
      '慢慢做，骨盆不要晃。',
    ],
    wrong: [['flat', 'chest', '只動手肘，身體沒有轉', { chest: [-16], head: [6] }]],
  }),
  pilates({
    id: 'pilates-spine-stretch',
    zh: '脊椎前伸',
    en: 'Spine Stretch Forward',
    also: '坐姿捲背',
    keys: (() => {
      const legs = { at: [27, 8, 82], foot: 0, floor: true };
      return hold(
        pose(SIT, { legs, arms: { dir: [0, 0.06, 1], bend: 3, palm: DOWN } }),
        pose(SIT, {
          legs,
          pelvis: [4],
          chest: [50],
          head: [26],
          arms: { dir: [0, -0.05, 1], bend: 3, palm: DOWN },
        }),
        2,
        1.5,
      );
    })(),
    view: SIDE,
    muscles: [
      ['Lower Back', 0.8],
      ['Hamstrings', 0.8],
      ['Core', 0.7],
      ['Upper Back', 0.5],
    ],
    dose: '5～8 下',
    fits: ['stretch'],
    steps: [
      '坐直，兩腿打開比骨盆寬一點，兩手往前平舉。',
      '吐氣，從頭頂開始一節一節往前捲。',
      '肚子往裡收，像在抱一顆大球。',
      '吸氣，再一節一節坐回來。',
    ],
    wrong: [['hinge', 'hips', '背打直往前倒', { pelvis: [30], chest: [-44], head: [-20] }]],
  }),
  pilates({
    id: 'pilates-saw',
    zh: '鋸式',
    en: 'The Saw',
    also: '扭轉 坐姿',
    keys: (() => {
      const legs = { at: [30, 8, 80], foot: 0, floor: true };
      const T = pose(SIT, { legs, arms: { dir: [1, 0, 0.02], bend: 3, palm: DOWN } });
      const L = pose(T, {
        pelvis: [8],
        chest: [40, 38],
        head: [12, 0],
        armR: { on: 'ankleL', off: [6, 7, 5], f: [0.5, -0.1, 1], palm: [0.2, -1, 0] },
        armL: { dir: [0.45, 0.35, -1], bend: 3, palm: DOWN },
      });
      return [
        [T, 1.2, 0.4, 1],
        [L, 1.2, 0.8],
        [T, 1.2, 0.4, 1],
        [mirror(L), 1.2, 0.8],
      ];
    })(),
    view: [0.8, 0.4, 0.9],
    muscles: [
      ['Obliques', 1],
      ['Hamstrings', 0.8],
      ['Upper Back', 0.5],
      ['Lower Back', 0.5],
    ],
    dose: '每邊 5 下',
    fits: ['stretch'],
    steps: [
      '坐直，兩腿打開，兩手往旁邊平舉。',
      '吸氣，身體轉向一邊。',
      '吐氣往前彎，用小指去碰另一邊的腳外側。',
      '吸氣捲回來坐直，再換邊；屁股不要離地。',
    ],
    wrong: [['lift', 'hips', '屁股離開地板', { pelvis: [0, 0, 14] }]],
  }),
  pilates({
    id: 'pilates-swan',
    zh: '天鵝式',
    en: 'Swan',
    also: '背部伸展 後彎',
    keys: hold(
      pose(PRONE, { arms: palm(24, 46, [0, 0, 1], { pole: [0.6, 0.3, -1] }) }),
      pose(PRONE, {
        pelvis: [78],
        chest: [-40],
        head: [-6],
        arms: palm(24, 46),
      }),
      2,
      1.5,
    ),
    view: SIDE,
    muscles: [
      ['Lower Back', 1],
      ['Upper Back', 0.7],
      ['Glutes', 0.5],
      ['Triceps', 0.4],
      ['Core', 0.4],
    ],
    dose: '6～8 下',
    fits: ['stretch'],
    steps: [
      '趴著，手放在肩膀旁邊，腿併攏伸長。',
      '吸氣，從頭頂開始把胸口慢慢抬起來。',
      '肚子往裡收，讓整個背一起彎，不是只折腰。',
      '吐氣，一節一節放下來。',
    ],
    wrong: [['neck', 'neck', '頭往後仰太多', { head: [-34] }]],
  }),
  pilates({
    id: 'pilates-single-leg-kick',
    zh: '單腿後踢',
    en: 'Single Leg Kick',
    also: '腿後側 趴姿',
    keys: (() => {
      const base = pose(PRONE, {
        pelvis: [86],
        chest: [-32],
        arms: palm(16, 72, [-0.2, 0, 1], { pole: [0.1, -1, -0.2] }),
      });
      const L = pose(base, { legL: { at: [10, 47, -24], pole: [0, -0.6, -1], foot: 40 } });
      return [
        [base, 0.7, 0.2, 1],
        [L, 0.5, 0.5],
        [base, 0.7, 0.2, 1],
        [mirror(L), 0.5, 0.5],
      ];
    })(),
    view: SIDE,
    muscles: [
      ['Hamstrings', 1],
      ['Glutes', 0.7],
      ['Lower Back', 0.6],
      ['Core', 0.5],
    ],
    dose: '每邊 8 下',
    steps: [
      '趴著，用手肘撐起胸口，肚子往裡收。',
      '一腳的腳跟往屁股踢兩下。',
      '慢慢伸直放回去，再換另一腳。',
      '骨盆貼穩墊子，大腿不要抬起來。',
    ],
    wrong: [['sink', 'shoulders', '胸口垮下去', { chest: [18], head: [20] }]],
  }),
  pilates({
    id: 'pilates-shoulder-bridge',
    zh: '肩橋抬腿',
    en: 'Shoulder Bridge',
    also: '單腳橋式 臀部',
    keys: (() => {
      const up = pose(LIE, {
        hip: [0, 38, 2],
        pelvis: [-130],
        chest: [16],
        head: [24],
        legs: sole(9, 36),
        arms: palm(20, 14),
      });
      return [
        [up, 1.1, 0.6, 1],
        [pose(up, { legL: { dir: [0.05, 1, 0.3], bend: 3, foot: 45 } }), 1.1, 0.8],
        [pose(up, { legL: { dir: [0.05, 0.02, 1], bend: 3, foot: 10 } }), 1.1, 0.3],
        [pose(up, { legL: { dir: [0.05, 1, 0.3], bend: 3, foot: 45 } }), 1.1, 0.5],
      ];
    })(),
    view: SIDE,
    muscles: [
      ['Glutes', 1],
      ['Hamstrings', 0.8],
      ['Core', 0.6],
      ['Hip Flexors', 0.5],
      ['Lower Back', 0.4],
    ],
    dose: '每邊 5 下',
    side: true,
    level: 1,
    steps: [
      '躺著，膝蓋彎，把骨盆抬成橋式。',
      '一腿往天花板伸直。',
      '腿慢慢放低到和身體一直線，再踢上去。',
      '骨盆保持一樣高，做完再換腿。',
    ],
    wrong: [['drop', 'hips', '屁股掉下去', { pelvis: [22], chest: [-10], head: [-12] }]],
  }),
  pilates({
    id: 'pilates-spine-twist',
    zh: '坐姿脊椎扭轉',
    en: 'Spine Twist',
    also: '轉體 側腹',
    keys: (() => {
      const T = pose(SIT, {
        legs: { at: [6, 8, 87], foot: 0, floor: true },
        arms: { dir: [1, 0, 0], bend: 3, palm: DOWN },
      });
      const turn = (deg) => {
        const a = (deg * Math.PI) / 180;
        return pose(T, {
          chest: [0, deg],
          head: [0, deg * 0.5],
          armL: { dir: [Math.cos(a), 0, -Math.sin(a)], bend: 3, palm: DOWN },
          armR: { dir: [-Math.cos(a), 0, Math.sin(a)], bend: 3, palm: DOWN },
        });
      };
      return [
        [T, 0.9, 0.3, 1],
        [turn(46), 0.9, 0.5],
        [T, 0.9, 0.3, 1],
        [turn(-46), 0.9, 0.5],
      ];
    })(),
    view: [0.7, 0.35, 1],
    muscles: [
      ['Obliques', 1],
      ['Core', 0.6],
      ['Upper Back', 0.6],
      ['Lower Back', 0.5],
    ],
    dose: '每邊 5 下',
    fits: ['warm'],
    steps: [
      '坐直，兩腿併攏往前伸，兩手往旁邊平舉。',
      '吐氣往一邊轉，再多轉一點點。',
      '吸氣回到中間，身體一直拉長。',
      '兩手和肩膀保持一直線，屁股不要動。',
    ],
    wrong: [['slump', 'back', '背垮下來', { pelvis: [-18], chest: [28], head: [10] }]],
  }),
  pilates({
    id: 'pilates-side-kick',
    zh: '側躺前後踢',
    en: 'Side Kick Front and Back',
    also: '側踢 臀部 髖關節',
    keys: [
      [pose(LYING, { legR: { dir: [0.95, 0.06, 0.85], bend: 3, foot: 0 } }), 1.1, 0.4],
      [pose(LYING, { legR: { dir: [-0.3, 0.06, 1], bend: 3, foot: 50 } }), 1.3, 0.3],
    ],
    view: [1, 0.55, 0.3],
    muscles: [
      ['Abductors', 1],
      ['Glutes', 0.9],
      ['Hip Flexors', 0.7],
      ['Core', 0.6],
    ],
    dose: '每邊 10 下',
    side: true,
    steps: [
      '側躺，下面的手枕著頭，兩腿往前放一點。',
      '上面的腿抬到和髖部一樣高。',
      '往前踢、再往後伸長，身體不要跟著晃。',
      '上面的手在胸前撐地幫忙，做完再換邊。',
    ],
    wrong: [['rock', 'torso', '身體跟著前後晃', { pelvis: [0, 0, 0, -22], chest: [0, 10] }]],
  }),
  pilates({
    id: 'pilates-side-leg-lift',
    zh: '側躺抬腿',
    en: 'Side Leg Lift',
    also: '側抬腿 臀部外側',
    keys: [
      [LYING, 1.2, 0.3, 1],
      [
        pose(LYING, { legR: { dir: [0.14, 0.85, 1], bend: 3, foot: 40, pole: [1, 0, 0] } }),
        1.2,
        0.6,
      ],
    ],
    view: [1, 0.3, 0.5],
    muscles: [
      ['Abductors', 1],
      ['Glutes', 0.7],
      ['Obliques', 0.5],
    ],
    dose: '每邊 12 下',
    side: true,
    fits: ['warm'],
    steps: [
      '側躺，身體一直線，兩腿往前放一點。',
      '上面的腿伸長，往上抬，膝蓋朝前。',
      '慢慢放下來，兩腳快碰到就再抬。',
      '骨盆不要往後倒，做完再換邊。',
    ],
    wrong: [['roll', 'hips', '骨盆往後倒', { pelvis: [0, 0, 0, -26] }]],
  }),
  pilates({
    id: 'pilates-teaser',
    zh: 'V 字起坐',
    en: 'Teaser',
    also: '船式 V 字 腹肌',
    keys: [
      [
        pose(LIE, {
          arms: { dir: [0.14, 0.12, -1], bend: 4, palm: [0, 1, 0], floor: true },
          legs: HOVER,
        }),
        2.2,
        0.3,
        1,
      ],
      [
        pose(LIE, {
          chest: [30],
          head: [16],
          arms: { dir: [0.12, 1, 0.4], bend: 3, palm: [-1, 0, 0] },
          legs: LONG,
        }),
        1.2,
        0,
      ],
      [
        pose(SIT, {
          pelvis: [-42],
          chest: [10],
          head: [8],
          legs: { dir: [0.06, 0.72, 1], bend: 3, foot: 50 },
          arms: { dir: [0.06, 0.55, 1], bend: 3, palm: [-0.5, -1, 0] },
        }),
        1.2,
        1.5,
      ],
      [
        pose(LIE, {
          chest: [30],
          head: [16],
          arms: { dir: [0.12, 1, 0.4], bend: 3, palm: [-1, 0, 0] },
          legs: LONG,
        }),
        1.2,
        0,
      ],
    ],
    view: SIDE,
    muscles: [
      ['Core', 1],
      ['Hip Flexors', 1],
      ['Quads', 0.6],
      ['Lower Back', 0.4],
    ],
    dose: '3～6 下',
    level: 2,
    met: 4,
    steps: [
      '躺著，兩手往頭頂伸，兩腿伸直離地一點。',
      '手往前帶，身體和腿同時抬起來，變成 V 字。',
      '用坐骨坐穩，胸口抬高停一下。',
      '身體一節一節慢慢躺回去；太難就先彎膝蓋做。',
    ],
    wrong: [['round', 'back', '駝背、往後倒', { chest: [30], head: [12] }]],
  }),
  pilates({
    id: 'pilates-swimming',
    zh: '趴姿游泳',
    en: 'Swimming',
    also: '超人 背部 對側抬手抬腳',
    keys: both(
      pose(PRONE, {
        pelvis: [86],
        chest: [-18],
        head: [-4],
        legL: { dir: [0.1, 0.06, -1], bend: 4, foot: 50 },
        legR: { dir: [-0.1, 0.28, -1], bend: 4, foot: 50 },
        armL: { dir: [0.2, 0.3, 1], bend: 4, palm: DOWN },
        armR: { dir: [-0.2, -0.12, 1], bend: 4, palm: DOWN },
      }),
    )
      .concat(
        both(
          pose(PRONE, {
            pelvis: [86],
            chest: [-18],
            head: [-4],
            legL: { dir: [0.1, 0.06, -1], bend: 4, foot: 50 },
            legR: { dir: [-0.1, 0.28, -1], bend: 4, foot: 50 },
            armL: { dir: [0.2, 0.3, 1], bend: 4, palm: DOWN },
            armR: { dir: [-0.2, -0.12, 1], bend: 4, palm: DOWN },
          }),
        ),
      )
      .map((p) => [p, 0.45, 0.05]),
    peak: 0.02,
    view: SIDE,
    muscles: [
      ['Lower Back', 1],
      ['Glutes', 0.9],
      ['Upper Back', 0.6],
      ['Hamstrings', 0.6],
      ['Front Delts', 0.4],
    ],
    dose: '20～30 秒',
    met: 3.5,
    steps: [
      '趴著，兩手往前伸，胸口和兩腿稍微離地。',
      '右手和左腿抬高一點，再換左手和右腿，像在打水。',
      '動作小而快，肚子往裡收。',
      '脖子跟背一直線，眼睛看地板。',
    ],
    wrong: [['neck', 'neck', '頭往後仰太多', { head: [-36] }]],
  }),
  pilates({
    id: 'pilates-leg-pull-front',
    zh: '棒式抬腿',
    en: 'Leg Pull Front',
    also: '平板支撐 抬腿',
    keys: (() => {
      const L = pose(PLANK, { legL: { dir: [0.05, -0.02, -1], bend: 3, foot: 40 } });
      return [
        [PLANK, 0.9, 0.3, 1],
        [L, 0.9, 0.7],
        [PLANK, 0.9, 0.3, 1],
        [mirror(L), 0.9, 0.7],
      ];
    })(),
    view: SIDE,
    muscles: [
      ['Core', 1],
      ['Glutes', 0.8],
      ['Front Delts', 0.7],
      ['Hamstrings', 0.5],
      ['Triceps', 0.4],
    ],
    dose: '每邊 6 下',
    level: 1,
    met: 4,
    steps: [
      '撐成高棒式，身體一直線。',
      '一腿伸直往上抬，高度和身體差不多。',
      '停一下放回去，再換另一腿。',
      '骨盆不要跟著歪，腰不要塌。',
    ],
    wrong: [['sag', 'back', '腰塌下去', { hip: [0, -9, 0], pelvis: [-10], chest: [-2] }]],
  }),
  pilates({
    id: 'pilates-leg-pull-back',
    zh: '反向棒式抬腿',
    en: 'Leg Pull Back',
    also: '反向平板 仰撐',
    keys: (() => {
      const up = pose(STAND, {
        hip: [0, 42, 0],
        pelvis: [-72],
        chest: [-2],
        head: [14],
        legs: { at: [8, 8, 84], foot: 45, floor: true },
        arms: palm(20, -40, [0, 0, 1], { pole: [0.3, 0, -1] }),
      });
      const L = pose(up, { legL: { dir: [0.05, 0.75, 1], bend: 3, foot: 45 } });
      return [
        [up, 1, 0.4, 1],
        [L, 1, 0.6],
        [up, 1, 0.4, 1],
        [mirror(L), 1, 0.6],
      ];
    })(),
    view: SIDE,
    muscles: [
      ['Glutes', 1],
      ['Hamstrings', 0.9],
      ['Triceps', 0.7],
      ['Core', 0.6],
      ['Rear Delts', 0.6],
    ],
    dose: '每邊 5 下',
    level: 2,
    met: 4,
    steps: [
      '坐著，手放在屁股後面撐地，兩腿伸直。',
      '把骨盆抬起來，從肩膀到腳跟一直線。',
      '一腿伸直往上踢，再慢慢放下，換另一腿。',
      '骨盆不要掉，胸口保持打開。',
    ],
    wrong: [['drop', 'hips', '屁股掉下去', { hip: [0, -14, -2], pelvis: [16], chest: [8] }]],
  }),
  pilates({
    id: 'pilates-toe-taps',
    zh: '腳趾點地',
    en: 'Toe Taps',
    also: '桌面式 下腹 入門',
    keys: (() => {
      const T = pose(LIE, { legs: TABLE, arms: DOWNARMS });
      const L = pose(T, { legL: { at: [8, 16, 42], pole: [0, 1, 0.3], foot: 35 } });
      return [
        [T, 0.9, 0.3],
        [L, 0.9, 0.3],
        [T, 0.9, 0.3],
        [mirror(L), 0.9, 0.3],
      ];
    })(),
    peak: 1.3,
    view: SIDE,
    muscles: [
      ['Core', 1],
      ['Hip Flexors', 0.8],
    ],
    dose: '每邊 10 下',
    met: 2.5,
    fits: ['warm'],
    steps: [
      '躺著，兩膝彎 90 度抬起來，小腿和地板平行。',
      '吐氣，一腳慢慢放低，腳尖點一下地板。',
      '吸氣抬回來，再換腳。',
      '腰輕貼地板，不要拱起來。',
    ],
    wrong: [['arch', 'back', '腰離開地板', { pelvis: [16], chest: [-16] }]],
  }),
  pilates({
    id: 'pilates-pelvic-curl',
    zh: '骨盆捲動',
    en: 'Pelvic Curl',
    also: '橋式 入門 脊椎',
    keys: hold(
      pose(LIE, { legs: { ...FLAT, at: [9, 36] }, arms: palm(22, 10) }),
      pose(LIE, {
        hip: [0, 36, 2],
        pelvis: [-130],
        chest: [16],
        head: [24],
        legs: { ...FLAT, at: [9, 36] },
        arms: palm(22, 10),
      }),
      2.2,
      0.8,
    ),
    view: SIDE,
    muscles: [
      ['Glutes', 1],
      ['Hamstrings', 0.7],
      ['Core', 0.6],
      ['Lower Back', 0.4],
    ],
    dose: '8 下，慢慢做',
    met: 2.5,
    fits: ['warm'],
    steps: [
      '躺著，膝蓋彎，腳踩地與骨盆同寬。',
      '吐氣，先把腰貼地，再從尾骨開始一節一節捲起來。',
      '抬到從肩膀到膝蓋一直線。',
      '吸氣停一下，吐氣從上背一節一節放下來。',
    ],
    wrong: [
      [
        'knees',
        'knees',
        '膝蓋往外開',
        { legL: { pole: [1.1, 1, 0.3] }, legR: { pole: [-1.1, 1, 0.3] } },
      ],
    ],
  }),
  pilates({
    id: 'pilates-roll-down',
    zh: '站姿捲下',
    en: 'Standing Roll Down',
    also: '脊椎 暖身 前彎',
    keys: [
      [STAND, 2, 0.4, 1],
      [
        pose(STAND, {
          pelvis: [12],
          chest: [46],
          head: [30],
          arms: { dir: [0.1, -1, 0.05], bend: 5 },
        }),
        2,
        0,
      ],
      [
        pose(STAND, {
          hip: [0, 92, -9],
          pelvis: [104],
          chest: [50],
          head: [16],
          arms: { at: [13, 15, 9], f: [-0.1, -1, 0.2], palm: [-1, 0, 0] },
        }),
        2,
        1,
      ],
      [
        pose(STAND, {
          pelvis: [12],
          chest: [46],
          head: [30],
          arms: { dir: [0.1, -1, 0.05], bend: 5 },
        }),
        2,
        0,
      ],
    ],
    view: SIDE,
    muscles: [
      ['Hamstrings', 0.9],
      ['Lower Back', 0.8],
      ['Core', 0.6],
      ['Upper Back', 0.5],
    ],
    dose: '5 下，慢慢做',
    met: 2.5,
    needs: [],
    fits: ['warm', 'stretch'],
    steps: [
      '站直，兩腳與骨盆同寬，膝蓋放鬆。',
      '從頭開始往下低，一節一節捲下去，手自然垂著。',
      '到最低的地方呼吸一次，脖子放鬆。',
      '從尾骨開始一節一節疊回來，頭最後才起來。',
    ],
    wrong: [['flat', 'back', '背打直，只彎髖部', { chest: [-44], head: [-26] }]],
  }),
];
