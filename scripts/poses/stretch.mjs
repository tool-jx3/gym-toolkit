/** 伸展：練完或睡前拉筋。姿勢與說明是本站寫的；停幾秒照公開的衛教資料（練完停 15～20 秒）再放寬一點 */
import { CROSS, DOWN, hold, LIE, palm, pose, SIT, STAND, sole, UP } from './base.mjs';

const SIDE = [1, 0.22, 0.4];
const FRONT = [0.35, 0.14, 1];
const HIGH = [0.9, 0.45, 0.6];
const relax = (o) => ({
  set: 'relax',
  level: 0,
  force: 3,
  met: 2.3,
  hold: true,
  needs: [],
  fits: ['stretch'],
  dose: '20～30 秒',
  ...o,
});
const EACH = '每邊 20～30 秒';
const REST = { at: [9, 8.5, 34], foot: 'flat', toe: [0, 1] };
const FLOORARMS = { dir: [0.45, -0.1, 1], bend: 6, palm: DOWN, floor: true, pole: [1, -0.5, -0.4] };
const BACK = pose(LIE, { legs: REST, arms: FLOORARMS });

export const STRETCHES = [
  relax({
    id: 'stretch-side-bend',
    zh: '站姿側彎伸展',
    en: 'Standing Side Bend',
    also: '側腰 拉腰',
    keys: hold(
      STAND,
      pose(STAND, {
        hip: [-4, 95, 0],
        pelvis: [0, 0, 4],
        chest: [0, 0, 28],
        head: [0, 0, 6],
        armR: { dir: [0.42, 1, 0], bend: 10, palm: [0.6, -1, 0] },
        armL: { on: 'thighL', off: [5, 20, 2], palm: [-1, 0, 0] },
      }),
    ),
    view: FRONT,
    muscles: [
      ['Obliques', 1],
      ['Lats', 0.9],
      ['Abductors', 0.3],
    ],
    dose: EACH,
    side: true,
    fits: ['warm', 'stretch'],
    steps: [
      '站直，兩腳與骨盆同寬。',
      '一手舉過頭，往另一邊慢慢彎。',
      '先往上拉長再往旁邊彎，身體不要往前倒。',
      '感覺側邊的腰被拉開，再換邊。',
    ],
    wrong: [['lean', 'torso', '身體往前倒', { chest: [30, 0, -8] }]],
  }),
  relax({
    id: 'stretch-standing-quad',
    zh: '站姿大腿前側伸展',
    en: 'Standing Quad Stretch',
    also: '股四頭肌 抓腳踝 跑步',
    keys: hold(
      STAND,
      pose(STAND, {
        hip: [-4, 95.3, 0],
        legR: sole(-11, 0),
        legL: { at: [9, 76, -28], pole: [0, -1, 0.15], foot: 30 },
        armL: { on: 'ankleL', off: [2, 3, 3], palm: [0, -0.2, -1], pole: [0.6, 0, -1] },
        armR: { dir: [-1, 0.05, 0.3], bend: 6, palm: DOWN },
      }),
    ),
    view: SIDE,
    muscles: [
      ['Quads', 1],
      ['Hip Flexors', 0.8],
    ],
    dose: EACH,
    side: true,
    steps: [
      '單腳站，可以扶著牆或椅子。',
      '手往後抓住同一邊的腳踝，腳跟靠近屁股。',
      '兩膝靠在一起，屁股輕輕夾緊、骨盆往前推。',
      '身體站直不要往前倒，再換邊。',
    ],
    wrong: [
      ['knee', 'knees', '膝蓋往旁邊打開', { legL: { at: [32, 72, -18], pole: [1, -1, 0.1] } }],
    ],
  }),
  relax({
    id: 'stretch-calf-lunge',
    zh: '弓步小腿伸展',
    en: 'Standing Calf Stretch',
    also: '小腿 跑步 腳跟',
    keys: hold(
      pose(STAND, { hip: [0, 90, 0], legL: sole(8, 24), legR: sole(-8, -28) }),
      pose(STAND, {
        hip: [0, 82, 14],
        pelvis: [12],
        legL: sole(8, 34, { toe: [0, 1] }),
        legR: sole(-8, -42, { toe: [0, 1] }),
        armL: { on: 'thighL', off: [5, 9, 7], palm: [-0.3, -1, 0], pole: [1, 0.1, -0.5] },
        armR: { on: 'thighL', off: [-7, 9, 5], palm: [0.3, -1, 0], pole: [-1, 0.1, -0.5] },
      }),
    ),
    view: SIDE,
    muscles: [
      ['Calves', 1],
      ['Hamstrings', 0.4],
    ],
    dose: EACH,
    side: true,
    steps: [
      '一腳往前、一腳往後站，兩腳腳尖都朝前。',
      '前膝彎，後腿打直，腳跟踩在地上。',
      '身體往前移，直到後面的小腿有拉的感覺。',
      '想拉到更下面，就把後膝微微彎，再換邊。',
    ],
    wrong: [
      ['heel', 'feet', '後腳的腳跟離地', { legR: { at: [-8, 20, -46], foot: -6, floor: true } }],
    ],
  }),
  relax({
    id: 'stretch-hamstring-heel',
    zh: '站姿大腿後側伸展',
    en: 'Standing Hamstring Stretch',
    also: '腿後 勾腳尖',
    keys: hold(
      STAND,
      pose(STAND, {
        hip: [0, 82, -14],
        pelvis: [44],
        chest: [-4],
        head: [-10],
        legR: sole(-10, -4),
        legL: { at: [10, 8, 30], foot: -18, floor: true },
        armR: { on: 'thighR', off: [-4, 9, 4], palm: [0.3, -1, 0], pole: [-1, 0.1, -0.5] },
        armL: { on: 'thighR', off: [8, 9, 4], palm: [-0.3, -1, 0], pole: [1, 0.1, -0.5] },
      }),
    ),
    view: SIDE,
    muscles: [
      ['Hamstrings', 1],
      ['Calves', 0.5],
      ['Glutes', 0.4],
    ],
    dose: EACH,
    side: true,
    steps: [
      '一腳往前伸直，腳跟著地、腳尖勾起來。',
      '另一腿彎膝蓋，屁股往後坐。',
      '兩手扶在彎著的大腿上，背打直往前傾。',
      '感覺伸直的腿後側有拉的感覺，再換邊。',
    ],
    wrong: [['round', 'back', '駝背往下壓', { chest: [36], head: [20] }]],
  }),
  relax({
    id: 'stretch-cross-body-arm',
    zh: '手臂橫拉伸展',
    en: 'Cross-Body Shoulder Stretch',
    also: '肩膀 後三角 拉肩',
    keys: hold(
      STAND,
      pose(STAND, {
        head: [0, 10],
        armL: { at: [-40, 136, 24], palm: [0, 0, -1], pole: [0.2, -1, 0.3] },
        armR: { at: [0, 133, 33], f: [0.5, 1, 0.1], palm: [0, -0.1, -1], pole: [-0.5, -1, 0.3] },
      }),
    ),
    view: FRONT,
    muscles: [
      ['Rear Delts', 1],
      ['Side Delts', 0.5],
      ['Upper Back', 0.5],
    ],
    dose: EACH,
    side: true,
    fits: ['warm', 'stretch'],
    steps: [
      '站著或坐著，一手伸直橫過胸前。',
      '另一手扶在手肘上方，輕輕往自己拉。',
      '肩膀往下放，不要聳起來。',
      '感覺肩膀後面被拉開，再換邊。',
    ],
    wrong: [['twist', 'torso', '整個身體跟著轉', { chest: [0, -34] }]],
  }),
  relax({
    id: 'stretch-overhead-triceps',
    zh: '過頭三頭肌伸展',
    en: 'Overhead Triceps Stretch',
    also: '手臂後側 抓背',
    keys: hold(
      STAND,
      pose(STAND, {
        armL: { at: [4, 146, -22], f: [-0.25, -1, 0.1], palm: [0, 0, 1], pole: [0.25, 1, 0.1] },
        armR: { at: [13, 181, -6], f: [1, 0.1, -0.2], palm: [0, -1, 0], pole: [-1, 0.2, 0.1] },
      }),
    ),
    view: [0.5, 0.14, -1],
    muscles: [
      ['Triceps', 1],
      ['Lats', 0.7],
      ['Rear Delts', 0.3],
    ],
    dose: EACH,
    side: true,
    steps: [
      '一手舉高，手肘彎起來，手掌碰到上背。',
      '另一手扶住手肘，輕輕往中間拉。',
      '肋骨收好，腰不要往前凸。',
      '感覺手臂後側被拉開，再換邊。',
    ],
    wrong: [['arch', 'back', '腰往前凸', { pelvis: [12], chest: [-26] }]],
  }),
  relax({
    id: 'stretch-chest-opener',
    zh: '背後扣手擴胸',
    en: 'Clasped-Hands Chest Opener',
    also: '擴胸 開肩 圓肩 辦公室',
    keys: hold(
      STAND,
      pose(STAND, {
        chest: [-10],
        head: [-4],
        arms: { at: [4, 92, -38], f: [-0.5, -1, -0.35], palm: [-1, 0.4, 0.2], pole: [1, 0, -0.5] },
      }),
    ),
    view: [1, 0.15, -0.55],
    muscles: [
      ['Chest', 1],
      ['Front Delts', 0.9],
      ['Biceps', 0.6],
    ],
    fits: ['warm', 'stretch'],
    steps: [
      '站直，兩手在背後十指交扣。',
      '肩胛骨往中間夾，手臂伸直往後往下拉。',
      '胸口打開往前，下巴收一點。',
      '肩膀前面會有拉的感覺，慢慢呼吸。',
    ],
    wrong: [['lean', 'torso', '身體往前趴', { pelvis: [26], chest: [10] }]],
  }),
  relax({
    id: 'stretch-knee-to-chest',
    zh: '仰臥單膝抱胸',
    en: 'Single Knee to Chest',
    also: '下背 臀部 腰痠',
    keys: hold(
      BACK,
      pose(LIE, {
        legL: { at: [8, 48, 6], pole: [0.1, 0.5, -1], foot: 30 },
        armL: { on: 'kneeL', off: [4, 2, 6], f: [-1, 0.2, 0], palm: [0, -0.2, -1] },
        armR: { on: 'kneeL', off: [-4, 2, 7], f: [1, 0.2, 0], palm: [0, -0.2, -1] },
      }),
    ),
    view: SIDE,
    muscles: [
      ['Glutes', 1],
      ['Lower Back', 0.8],
      ['Hip Flexors', 0.4],
    ],
    dose: EACH,
    side: true,
    needs: ['瑜珈墊'],
    steps: [
      '躺平，一膝彎起來，兩手抱住膝蓋。',
      '慢慢把膝蓋往胸口拉。',
      '另一腿伸直貼地，頭和肩膀放鬆。',
      '停住呼吸，再換邊。',
    ],
    wrong: [['lift', 'neck', '脖子用力抬頭', { chest: [14], head: [36] }]],
  }),
  relax({
    id: 'stretch-knees-to-chest',
    zh: '仰臥雙膝抱胸',
    en: 'Knees to Chest',
    also: '下背 腰痠 抱膝 排氣式',
    keys: hold(
      BACK,
      pose(LIE, {
        pelvis: [-96],
        chest: [6],
        legs: { at: [8, 50, 2], pole: [0.15, 0.4, -1], foot: 30 },
        arms: { on: 'kneeL', off: [-1, 4, 7], f: [-1, 0.2, 0], palm: [0, -0.2, -1] },
      }),
    ),
    view: SIDE,
    muscles: [
      ['Lower Back', 1],
      ['Glutes', 0.9],
    ],
    needs: ['瑜珈墊'],
    steps: [
      '躺著，兩膝彎起來靠近胸口。',
      '兩手抱住膝蓋，慢慢往自己拉。',
      '下背貼著地板，肩膀放鬆。',
      '可以左右輕輕搖晃，按摩下背。',
    ],
    wrong: [['lift', 'neck', '脖子用力抬頭', { chest: [12], head: [36] }]],
  }),
  relax({
    id: 'stretch-figure-four',
    zh: '仰臥 4 字臀部伸展',
    en: 'Supine Figure Four',
    also: '梨狀肌 翹腳 臀部 坐骨',
    keys: (() => {
      const R = { at: [-7, 46, 36], pole: [0, 1, -0.35], foot: 20 };
      return hold(
        BACK,
        pose(LIE, {
          legR: R,
          legL: {
            at: [-9, 56, 12],
            pole: [1, 0.35, -0.15],
            foot: [
              [-0.2, 0.9, 0.3],
              [0, -0.3, 1],
            ],
          },
          armL: {
            on: 'thighR',
            off: [3, 3, 11],
            f: [-1, 0.1, 0],
            palm: [0, 0, -1],
            pole: [1, 0, 0],
          },
          armR: {
            on: 'thighR',
            off: [-6, 3, 9],
            f: [1, 0.1, 0],
            palm: [0, 0, -1],
            pole: [-1, 0, 0],
          },
        }),
      );
    })(),
    view: HIGH,
    muscles: [
      ['Glutes', 1],
      ['Abductors', 1],
      ['Lower Back', 0.3],
    ],
    dose: EACH,
    side: true,
    needs: ['瑜珈墊'],
    steps: [
      '躺著，兩膝彎，一腳的腳踝放到另一邊大腿上，像數字 4。',
      '兩手抱住下面那條大腿的後面。',
      '慢慢往胸口拉，尾骨留在地上。',
      '感覺屁股外側被拉開，再換邊。',
    ],
    wrong: [['lift', 'neck', '脖子用力抬頭', { chest: [14], head: [34] }]],
  }),
  relax({
    id: 'stretch-supine-hamstring',
    zh: '仰臥抬腿伸展',
    en: 'Supine Hamstring Stretch',
    also: '大腿後側 毛巾拉腿',
    keys: hold(
      BACK,
      pose(LIE, {
        legL: { dir: [0.06, 1, 0.12], bend: 8, foot: 0 },
        armL: { on: 'thighL', off: [5, 8, 7], f: [-0.6, 0.6, 0.4], palm: [-0.5, 0, -1] },
        armR: { on: 'thighL', off: [-5, 8, 7], f: [0.6, 0.6, 0.4], palm: [0.5, 0, -1] },
      }),
    ),
    view: SIDE,
    muscles: [
      ['Hamstrings', 1],
      ['Calves', 0.6],
    ],
    dose: EACH,
    side: true,
    needs: ['瑜珈墊', '毛巾'],
    steps: [
      '躺平，一腿往上伸直。',
      '兩手抱住大腿後面，或用毛巾套住腳掌。',
      '慢慢往自己拉，膝蓋微彎沒關係。',
      '另一腿貼地，停住呼吸再換邊。',
    ],
    wrong: [['lift', 'neck', '脖子用力抬頭', { chest: [14], head: [34] }]],
  }),
  relax({
    id: 'stretch-straddle',
    zh: '坐姿開腿前彎',
    en: 'Seated Straddle Stretch',
    also: '劈腿 大腿內側 開腳',
    keys: (() => {
      const legs = { at: [60, 8, 62], foot: 5, floor: true };
      return hold(
        pose(SIT, { legs, arms: palm(12, 28) }),
        pose(SIT, { legs, pelvis: [34], chest: [18], head: [-4], arms: palm(16, 72) }),
      );
    })(),
    view: [0.6, 0.5, 1],
    muscles: [
      ['Adductors', 1],
      ['Hamstrings', 0.9],
      ['Lower Back', 0.4],
    ],
    dose: '停 1 分鐘',
    needs: ['瑜珈墊'],
    steps: [
      '坐著，兩腿往兩邊打開到舒服的角度。',
      '膝蓋和腳尖朝天花板。',
      '背打直，兩手慢慢往前走。',
      '從髖部往前彎，不要駝背硬壓。',
    ],
    wrong: [['round', 'back', '駝背', { pelvis: [-36], chest: [30], head: [20] }]],
  }),
  relax({
    id: 'stretch-seated-side',
    zh: '盤腿側彎伸展',
    en: 'Seated Side Bend',
    also: '側腰 坐姿 辦公室',
    keys: hold(
      CROSS,
      pose(CROSS, {
        chest: [0, 0, 30],
        head: [0, 0, 8],
        armL: palm(44, 6, [1, 0, 0.2]),
        armR: { dir: [0.6, 1, 0], bend: 8, palm: [0.6, -1, 0] },
      }),
    ),
    view: FRONT,
    muscles: [
      ['Obliques', 1],
      ['Lats', 0.9],
    ],
    dose: EACH,
    side: true,
    fits: ['warm', 'stretch'],
    needs: ['瑜珈墊'],
    steps: [
      '盤腿坐好，一手放在身體旁邊的地板。',
      '另一手舉過頭，往旁邊彎。',
      '兩邊屁股都坐穩，胸口朝前。',
      '停住呼吸，再換邊。',
    ],
    wrong: [['lift', 'hips', '屁股跟著離地', { pelvis: [0, 0, 14] }]],
  }),
  relax({
    id: 'stretch-seated-neck-shoulder',
    zh: '盤腿轉體伸展',
    en: 'Seated Cross-Legged Twist',
    also: '扭轉 上背 坐姿 辦公室',
    keys: hold(
      CROSS,
      pose(CROSS, {
        chest: [0, 44],
        head: [0, 30],
        armL: palm(16, -30, [0.4, 0, -1]),
        armR: { on: 'kneeL', off: [-4, 5, 2], palm: DOWN },
      }),
    ),
    view: FRONT,
    muscles: [
      ['Obliques', 1],
      ['Upper Back', 0.7],
      ['Neck', 0.4],
    ],
    dose: EACH,
    side: true,
    fits: ['warm', 'stretch'],
    needs: ['瑜珈墊'],
    steps: [
      '盤腿坐直，一手放在另一邊的膝蓋上。',
      '另一手放到身體後面的地板。',
      '吸氣拉長，吐氣往後轉，眼睛看後面。',
      '慢慢回正，再換邊。',
    ],
    wrong: [['slump', 'back', '背垮下來', { pelvis: [-14], chest: [26] }]],
  }),
];
export { UP };
