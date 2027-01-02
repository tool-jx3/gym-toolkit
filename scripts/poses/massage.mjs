/**
 * 按摩放鬆：用手、網球、滾筒按肌肉。按哪裡、什麼時候不要按，參考開源的資料改寫
 * （來源在 docs/open-source.md），姿勢是本站自己擺的。
 */
import { DOWN, LIE, PRONE, palm, pose, SIT, STAND, sole } from './base.mjs';
import { CHAIR } from './physio.mjs';
import { ball, ballAt, chair, ROLL, rollAt, roller, wall } from './props.mjs';

const SIDE = [1, 0.2, 0.45];
const FRONT = [0.4, 0.16, 1];
const press = (o) => ({
  set: 'massage',
  level: 0,
  force: 4,
  met: 1.8,
  needs: [],
  dose: '每邊 45 秒',
  ...o,
});
const ON_CHAIR = { fixed: chair() };
/** 慢慢來回：一邊停一下，再到另一邊 */
const roll = (a, b, go = 2.2, stay = 0.7) => [
  [a, go, stay],
  [b, go, stay],
];
/** 球在牆與身體之間：身體動多少，球走一半 */
const BALL = ball(7);

/* 坐在地上，滾筒在腿下面 */
const onLegs = (d, z, lift) =>
  pose(SIT, {
    hip: [0, lift, d],
    sit: false,
    pelvis: [-26],
    head: [10],
    legs: { at: [8, 21, 86 + d], foot: 12 },
    arms: palm(23, -42, [0.35, 0, -1]),
    parts: [rollAt(z + d / 2)],
  });
/* 背靠牆，球在背後 */
const onWall = (d, y, x, z, more = {}) =>
  pose(STAND, {
    hip: [0, 90 + d, -2],
    pelvis: [-3],
    legs: sole(13, 22),
    parts: [ballAt(x, y + d / 2, z)],
    ...more,
  });

/** 腰靠近牆：骨盆收、上半身往前一點 */
const FLAT = {
  pelvis: [-5],
  chest: [16],
  head: [-4],
  arms: { on: 'thighL', off: [6, 14, 4], palm: [-1, 0, 0] },
};

export const MASSAGE = [
  press({
    id: 'massage-shoulder-hand',
    zh: '用手捏肩膀',
    en: 'Shoulder Squeeze',
    also: '肩頸 斜方肌 肩井 膏肓 低頭 辦公室 久坐 按摩',
    keys: (() => {
      const at = (x, y) =>
        pose(CHAIR, {
          head: [4, 0, -10],
          armR: {
            at: [x, y, 2],
            f: [0.35, -0.2, -0.9],
            palm: [-0.1, -1, 0.2],
            pole: [-0.25, -0.7, 1],
          },
        });
      return roll(at(15, 115.5), at(9.5, 119), 1.4, 1.2);
    })(),
    props: ON_CHAIR,
    view: FRONT,
    muscles: [
      ['Traps', 1],
      ['Neck', 0.5],
    ],
    side: true,
    steps: [
      '坐著，被按的那隻手放在腿上，肩膀放鬆。',
      '另一隻手跨過胸前，抓住脖子與肩膀中間那塊肉。',
      '用整個手掌輕輕捏起來，停 5～10 秒，慢慢呼吸，再放開。',
      '從靠近脖子的地方往肩膀慢慢換位置。只捏肌肉，不要按脖子前面。',
    ],
    wrong: [['shrug', 'shoulders', '整個人歪一邊、用力夾', { chest: [10, 0, -16] }]],
  }),
  press({
    id: 'massage-neck-base',
    zh: '按後腦下緣',
    en: 'Base of Skull Release',
    also: '頭痛 後頸 脖子 枕骨 眼睛痠 低頭 辦公室 按摩',
    keys: (() => {
      const at = (x, nod) =>
        pose(CHAIR, {
          head: [nod],
          arms: {
            at: [x, 116, -13],
            f: [-0.9, 0.4, 0.05],
            palm: [-0.1, 0, 1],
            pole: [0.8, 0.35, 1],
          },
        });
      return roll(at(8.5, 0), at(10, 9), 1.8, 1.2);
    })(),
    props: ON_CHAIR,
    view: [0.8, 0.16, -1],
    muscles: [
      ['Neck', 1],
      ['Traps', 0.6],
    ],
    dose: '45 秒',
    steps: [
      '坐直，兩手放到後腦，大拇指或指腹摸到頭骨下緣。',
      '按在頭骨下面兩側的肌肉，不要按正中間的骨頭。',
      '輕輕按住，慢慢點頭再回來，配合呼吸。',
      '頭暈、看東西變成兩個、手腳發麻就停下來。',
    ],
    wrong: [['crank', 'neck', '用力把頭往前扳', { head: [34] }]],
  }),
  press({
    id: 'massage-jaw',
    zh: '揉臉頰與下巴兩側',
    en: 'Jaw Massage',
    also: '咬牙 磨牙 下顎 臉 太陽穴 緊張 按摩',
    keys: (() => {
      const at = (y, z) =>
        pose(CHAIR, {
          arms: {
            at: [10.5, y, z],
            f: [-0.15, 1, -0.25],
            palm: [-1, 0, -0.15],
            pole: [0.6, -1, 0.3],
          },
        });
      return roll(at(115.5, 6), at(111.5, 7), 1.2, 0.3);
    })(),
    props: ON_CHAIR,
    view: FRONT,
    muscles: [['Neck', 0.6]],
    dose: '45 秒',
    steps: [
      '嘴巴微微張開，上下排牙齒不要碰在一起。',
      '兩手的指腹放在臉頰後面，咬牙時會鼓起來的那塊。',
      '慢慢畫小圈，從顴骨下面往下巴的轉角移動。',
      '力氣輕輕的就好，肩膀不要聳起來。',
    ],
  }),
  press({
    id: 'massage-forearm',
    zh: '按前臂',
    en: 'Forearm Massage',
    also: '手腕 滑鼠 打字 網球肘 手機 辦公室 按摩',
    keys: (() => {
      const at = (z, y) =>
        pose(CHAIR, {
          pelvis: [6],
          head: [18],
          armL: { at: [7, 68, 37], f: [-0.25, 0, 1], palm: DOWN, pole: [1, -0.5, -0.5] },
          armR: {
            at: [7 + (37 - z) * 0.45, y, z],
            f: [1, 0, 0.35],
            palm: DOWN,
            pole: [-1, -0.6, 0],
          },
        });
      return roll(at(23, 82), at(31, 76.5), 1.8, 0.7);
    })(),
    props: ON_CHAIR,
    view: FRONT,
    muscles: [['Forearms', 1]],
    side: true,
    steps: [
      '坐著，被按的前臂放在大腿上，手掌朝下放鬆。',
      '另一手的拇指按在手肘下面、前臂外側的肌肉上。',
      '慢慢往手腕推，遇到緊的地方停幾秒。',
      '手翻過來，再推另一面。不要按手肘內側與骨頭凸出來的地方。',
    ],
    wrong: [['slump', 'back', '駝背、頭往前掉', { pelvis: [-8], chest: [26], head: [14] }]],
  }),
  press({
    id: 'massage-hand',
    zh: '按手掌與虎口',
    en: 'Hand and Thumb Massage',
    also: '大拇指 手機 滑手機 打字 媽媽手 按摩',
    keys: (() => {
      const at = (x) =>
        pose(CHAIR, {
          head: [20],
          armL: {
            at: [5, 84, 30],
            f: [-0.75, 0.25, 0.6],
            palm: [-0.3, 0.9, -0.3],
            pole: [1, -0.8, -0.3],
          },
          armR: {
            at: [x, 86.5, 31],
            f: [0.8, 0.2, 0.55],
            palm: [0.2, -0.95, 0],
            pole: [-1, -0.8, -0.3],
          },
        });
      return roll(at(1), at(4), 1.1, 0.4);
    })(),
    props: ON_CHAIR,
    view: FRONT,
    muscles: [['Forearms', 0.6]],
    dose: '每邊 30 秒',
    side: true,
    steps: [
      '一手手掌朝上放鬆。',
      '另一手的拇指按在大拇指下面那塊肉上，慢慢畫圈。',
      '再捏住虎口，同時把手指慢慢張開、合起來。',
      '換手。按到發麻就放輕一點、換個位置。',
    ],
    wrong: [['slump', 'back', '駝背、頭往前掉', { pelvis: [-8], chest: [26], head: [14] }]],
  }),
  press({
    id: 'massage-thigh-hand',
    zh: '用手推大腿前側',
    en: 'Thigh Massage by Hand',
    also: '股四頭 大腿 膝蓋上面 爬山 跑步 鐵腿 按摩',
    keys: (() => {
      const hand = (z) => ({
        on: 'thighL',
        off: [0, 9, z],
        f: [-0.2, -0.1, 1],
        palm: DOWN,
        pole: [1, 0, -0.5],
      });
      const at = (z, lean) =>
        pose(CHAIR, {
          pelvis: [lean],
          head: [8],
          armL: hand(z),
          armR: { ...hand(z - 7), off: [-3, 9.5, z - 8], f: [0.35, -0.1, 1], pole: [-1, 0, -0.5] },
        });
      return roll(at(14, 16), at(-2, 8), 1.8, 0.3);
    })(),
    props: ON_CHAIR,
    view: SIDE,
    muscles: [['Quads', 1]],
    side: true,
    steps: [
      '坐著，腳踩平，大腿放鬆。',
      '兩手疊著或並排放在大腿上，用手掌根壓下去。',
      '從膝蓋上面慢慢往大腿根推，再回來。',
      '可以稍微偏內側、外側各推幾次，不要直接壓膝蓋骨。',
    ],
    wrong: [['slump', 'back', '駝背、頭往前掉', { pelvis: [-8], chest: [26], head: [14] }]],
  }),
  press({
    id: 'massage-calf-hand',
    zh: '用手捏小腿',
    en: 'Calf Massage by Hand',
    also: '小腿 抽筋 水腫 站太久 走路 跑步 鐵腿 按摩',
    keys: (() => {
      const grab = (k, y) => ({
        on: 'shinL',
        off: [k * 6.5, y, -3],
        f: [-k * 0.35, -0.25, -0.9],
        palm: [-k, 0, 0.1],
        pole: [k, 0.2, -0.3],
      });
      const at = (y) =>
        pose(CHAIR, {
          pelvis: [44],
          chest: [12],
          head: [-4],
          legL: sole(11, 50),
          armL: grab(1, y),
          armR: grab(-1, y),
        });
      return roll(at(4), at(14), 1.6, 0.6);
    })(),
    props: ON_CHAIR,
    view: SIDE,
    muscles: [['Calves', 1]],
    side: true,
    steps: [
      '坐著，腳踩平，身體往前彎。',
      '兩手從兩邊握住小腿肚。',
      '慢慢捏起來再放開，從腳踝上面往膝蓋下面移動。',
      '膝蓋正後面不要按。只有一邊小腿忽然腫、紅、熱、痛時不要按，要看醫生。',
    ],
  }),
  press({
    id: 'massage-foot-ball',
    zh: '腳底踩球',
    en: 'Foot Roll with Ball',
    also: '腳底 足弓 足底筋膜 腳跟 站太久 走路 網球 按摩',
    keys: (() => {
      const at = (d) =>
        pose(CHAIR, {
          legL: { at: [11, 15, 40 + d], foot: 'flat', toe: [0.05, 1] },
          parts: [ballAt(11, 3.5, 46 + d / 2)],
        });
      return roll(at(-6), at(6), 1.3, 0.3);
    })(),
    props: { fixed: chair(), moving: [BALL] },
    view: SIDE,
    muscles: [['Calves', 0.5]],
    dose: '每邊 1 分鐘',
    side: true,
    needs: ['椅子', '網球'],
    steps: [
      '坐在椅子上，光腳踩一顆網球。',
      '用舒服的力氣，在腳弓的地方慢慢前後滾。',
      '避開腳跟的骨頭與前腳掌的骨頭。',
      '腳底沒有感覺、有傷口，或有糖尿病的人先問過醫生。',
    ],
    wrong: [['slump', 'back', '駝背、頭往前掉', { pelvis: [-8], chest: [26], head: [14] }]],
  }),
  press({
    id: 'massage-back-wall',
    zh: '靠牆用球按上背',
    en: 'Upper Back Ball on Wall',
    also: '膏肓 肩胛骨 背痛 駝背 久坐 網球 按摩',
    keys: (() => {
      const hug = {
        at: [-17, 141, 11],
        f: [-0.95, 0.15, -0.25],
        palm: [-0.2, 0, -1],
        pole: [0.3, -1, 0.4],
      };
      const at = (d) => onWall(d, 139, 8, -23.3, { armL: { ...hug, at: [-17, 141 + d, 11] } });
      return roll(at(0), at(-9), 1.8, 0.8);
    })(),
    props: { fixed: wall(-26.8, -1), moving: [BALL] },
    view: [1, 0.14, 0.35],
    muscles: [
      ['Upper Back', 1],
      ['Traps', 0.7],
      ['Rear Delts', 0.3],
    ],
    side: true,
    needs: ['牆', '網球'],
    steps: [
      '背對牆站，把網球放在肩胛骨與脊椎中間的肌肉上。',
      '同一邊的手抱住另一邊的肩膀，讓肩胛骨打開。',
      '膝蓋慢慢彎、伸直，讓球上下滾。',
      '遇到緊的地方停 10 秒。球不要壓在脊椎的骨頭上。',
    ],
    wrong: [['spine', 'back', '腰往前凸、只靠頭頂牆', { pelvis: [12], chest: [-20] }]],
  }),
  press({
    id: 'massage-lowback-wall',
    zh: '靠牆用球按腰側',
    en: 'Lower Back Ball on Wall',
    also: '腰痠 下背 腰方肌 久坐 網球 按摩',
    keys: roll(onWall(0, 108, 8, -12, FLAT), onWall(-7, 108, 8, -12, FLAT), 1.8, 0.8),
    props: { fixed: wall(-15.7, -1), moving: [BALL] },
    view: [1, 0.14, 0.35],
    muscles: [
      ['Lower Back', 1],
      ['Glutes', 0.3],
    ],
    dose: '每邊 30 秒',
    side: true,
    needs: ['牆', '網球'],
    steps: [
      '背對牆站，網球放在腰的一側、脊椎旁邊的肌肉上。',
      '膝蓋微彎，輕輕靠著牆，慢慢上下移動。',
      '不要壓到脊椎與最下面的肋骨，力氣要比按別的地方輕。',
      '腳麻、沒力氣，或腰痛又發燒時不要按，要看醫生。',
    ],
  }),
  press({
    id: 'massage-chest-wall',
    zh: '靠牆用球按胸口',
    en: 'Chest Ball on Wall',
    also: '圓肩 駝背 胸肌 肩膀前面 久坐 網球 按摩',
    keys: (() => {
      const at = (d) =>
        pose(STAND, {
          hip: [d, 93.5, 0],
          pelvis: [7],
          legs: sole(13, -12),
          armL: { dir: [0.5, -1, -0.5], bend: 15 },
          armR: { at: [-22, 128, 20], f: [0, 1, 0], palm: [0, 0, 1], pole: [-0.8, -1, 0] },
          parts: [ballAt(13 + d / 2, 136, 20)],
        });
      return roll(at(-3), at(4), 1.8, 0.8);
    })(),
    props: { fixed: wall(23.5), moving: [BALL] },
    view: [1, 0.14, -0.35],
    muscles: [
      ['Chest', 1],
      ['Front Delts', 0.5],
    ],
    side: true,
    needs: ['牆', '網球'],
    steps: [
      '面對牆站，網球放在鎖骨下面、靠近肩膀的胸肌上。',
      '身體輕輕靠過去，慢慢左右移動。',
      '遇到緊的地方停 10 秒，照常呼吸。',
      '手發麻、變冷就移開。胸口悶痛、喘、冒冷汗不是肌肉緊，要馬上就醫。',
    ],
  }),
  press({
    id: 'massage-glute-wall',
    zh: '靠牆用球按屁股',
    en: 'Glute Ball on Wall',
    also: '臀部 梨狀肌 坐骨 久坐 翹腳 網球 按摩',
    keys: (() => {
      const lean = {
        pelvis: [14],
        head: [-10],
        arms: { on: 'thighL', off: [3, 9, 6], palm: DOWN, pole: [1, 0.1, -0.5] },
      };
      return roll(onWall(0, 92, 11, -18, lean), onWall(-9, 92, 11, -18, lean), 1.8, 0.8);
    })(),
    props: { fixed: wall(-21.5, -1), moving: [BALL] },
    view: [1, 0.14, 0.35],
    muscles: [
      ['Glutes', 1],
      ['Abductors', 0.8],
    ],
    side: true,
    needs: ['牆', '網球'],
    steps: [
      '背對牆站，網球放在一邊屁股的外上方。',
      '身體微微前傾，膝蓋慢慢彎、伸直，讓球上下滾。',
      '遇到緊的地方停 10 秒。',
      '不要壓在尾椎與側邊凸出來的骨頭上；腿麻、像觸電就移開。',
    ],
  }),
  press({
    id: 'massage-upper-back-roller',
    zh: '滾筒按上背',
    en: 'Upper Back Foam Rolling',
    also: '背痛 駝背 久坐 泡棉滾筒 按摩',
    keys: (() => {
      const at = (d) =>
        pose(LIE, {
          hip: [0, 21, d],
          sit: false,
          pelvis: [-84],
          chest: [12],
          head: [16],
          legs: { at: [11, 8.5, 46], foot: 'flat', toe: [0, 1] },
          arms: {
            at: [9, 36, -61 + d],
            f: [-0.9, 0.1, -0.4],
            palm: [0, 0.9, 0.5],
            pole: [1, 0.5, 0.2],
          },
          parts: [rollAt(-45 + d / 2)],
        });
      return roll(at(-6), at(7), 2, 0.5);
    })(),
    props: { moving: [roller] },
    view: [1, 0.2, 0.25],
    muscles: [
      ['Upper Back', 1],
      ['Lats', 0.4],
      ['Traps', 0.4],
    ],
    dose: '45 秒',
    needs: ['滾筒', '瑜珈墊'],
    steps: [
      '躺下來，滾筒橫放在肩胛骨下面，兩手抱住後腦。',
      '腳踩地，屁股離地一點點。',
      '用腳慢慢推，讓滾筒在肩膀下緣到肋骨下緣之間來回。',
      '只滾上背，不要滾到腰。',
    ],
    wrong: [['neck', 'neck', '頭往後掉', { head: [-34] }]],
  }),
  press({
    id: 'massage-glute-roller',
    zh: '滾筒按屁股',
    en: 'Glute Foam Rolling',
    also: '臀部 梨狀肌 久坐 跑步 泡棉滾筒 按摩',
    keys: (() => {
      const at = (d) =>
        pose(SIT, {
          hip: [0, ROLL + 9.5, d],
          sit: false,
          pelvis: [-22],
          legR: { at: [-12, 8.5, 48], foot: 'flat', toe: [0, 1] },
          legL: {
            at: [-9, 44, 33 + d * 0.4],
            pole: [1, 0.5, 0],
            foot: [
              [-0.3, 0.75, 0.4],
              [0, -0.4, 1],
            ],
          },
          arms: palm(22, -38, [0.35, 0, -1]),
          parts: [rollAt(-3 + d / 2)],
        });
      return roll(at(-5), at(5), 1.8, 0.6);
    })(),
    props: { moving: [roller] },
    view: [0.9, 0.3, 0.7],
    muscles: [
      ['Glutes', 1],
      ['Abductors', 0.6],
    ],
    side: true,
    needs: ['滾筒', '瑜珈墊'],
    steps: [
      '坐在滾筒上，兩手撐在後面。',
      '要按的那一邊，腳踝放到另一腿的膝蓋上。',
      '重心往那一邊移，慢慢前後滾。',
      '只壓有肉的地方，避開尾椎；腿麻、像觸電就停。',
    ],
  }),
  press({
    id: 'massage-hamstring-roller',
    zh: '滾筒按大腿後側',
    en: 'Hamstring Foam Rolling',
    also: '腿後 大腿後面 跑步 久坐 泡棉滾筒 按摩',
    keys: roll(onLegs(-8, 25, 18.5), onLegs(9, 25, 18.5)),
    props: { moving: [roller] },
    view: SIDE,
    muscles: [
      ['Hamstrings', 1],
      ['Glutes', 0.3],
    ],
    dose: '45 秒',
    needs: ['滾筒', '瑜珈墊'],
    steps: [
      '坐在地上，滾筒放在大腿後面，兩手撐在身後。',
      '屁股離地一點點，慢慢前後滾。',
      '從屁股下緣滾到膝蓋上面就好，不要滾到膝蓋正後面。',
      '太痛就把一腳踩在地上，分掉一點重量。',
    ],
    wrong: [['slump', 'shoulders', '肩膀縮起來、駝背', { chest: [26], head: [12] }]],
  }),
  press({
    id: 'massage-calf-roller',
    zh: '滾筒按小腿',
    en: 'Calf Foam Rolling',
    also: '小腿肚 抽筋 跑步 站太久 鐵腿 泡棉滾筒 按摩',
    keys: roll(onLegs(-8, 61, 17), onLegs(9, 61, 17)),
    props: { moving: [roller] },
    view: SIDE,
    muscles: [['Calves', 1]],
    dose: '45 秒',
    needs: ['滾筒', '瑜珈墊'],
    steps: [
      '坐在地上，小腿放在滾筒上，兩手撐在身後。',
      '屁股離地，慢慢從腳踝上面滾到膝蓋下面。',
      '遇到緊的地方停 10 秒，腳尖勾起來、放下去幾次。',
      '只有一邊小腿忽然腫、紅、熱、痛時不要按，要看醫生。',
    ],
    wrong: [['slump', 'shoulders', '肩膀縮起來、駝背', { chest: [26], head: [12] }]],
  }),
  press({
    id: 'massage-quad-roller',
    zh: '滾筒按大腿前側',
    en: 'Quad Foam Rolling',
    also: '股四頭 大腿 膝蓋上面 爬山 跑步 鐵腿 泡棉滾筒 按摩',
    keys: (() => {
      const at = (d) =>
        pose(PRONE, {
          hip: [0, 23.5, d],
          sit: false,
          pelvis: [86],
          chest: [-10],
          head: [-14],
          legs: { at: [9, 17, -86 + d], foot: 55 },
          arms: palm(17, 68, [0, 0, 1], { pole: [0.1, -1, -0.2] }),
          parts: [rollAt(-26 + d / 2)],
        });
      return roll(at(-7), at(8));
    })(),
    props: { moving: [roller] },
    view: SIDE,
    muscles: [
      ['Quads', 1],
      ['Hip Flexors', 0.4],
    ],
    dose: '45 秒',
    level: 1,
    needs: ['滾筒', '瑜珈墊'],
    steps: [
      '趴著，滾筒橫放在大腿前面，用前臂撐地。',
      '肚子收緊，腰不要往下掉。',
      '慢慢前後滾，從大腿根到膝蓋上面。',
      '不要滾到膝蓋骨。',
    ],
    wrong: [['sag', 'back', '腰往下掉', { pelvis: [-12], chest: [-14] }]],
  }),
];
