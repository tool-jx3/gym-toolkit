/** 動作庫（規格 3.5）：分類、肌肉、部位、器材的中文名稱與搜尋。純計算。 */
import FACTS from './data/facts.json';
import { LIST, OWN, type OwnClip } from './library';
import { MISTAKES, NAMES } from './names';

/** 分類：代號與原作的分組 */
const SETS = {
  squat: ['a_squat'],
  lunge: ['b_lunge'],
  legs: ['c_legs'],
  hinge: ['d_hinge'],
  glutes: ['e_glutes'],
  bench: ['f_bench'],
  push: ['g_push'],
  press: ['h_press'],
  raise: ['i_raise'],
  arms: ['j_arms', 'c_pull'],
  rows: ['k_rows'],
  pulls: ['l_pulls'],
  core: ['m_core'],
  power: ['n_power'],
  straps: ['p_straps'],
  mobility: ['q_mobility', 'relax'],
  yoga: ['yoga', 'flow'],
  pilates: ['pilates'],
  gentle: ['gentle'],
  massage: ['massage'],
  cardio: ['r_cardio'],
} as const;
export type GroupId = keyof typeof SETS;
export const GROUPS = Object.keys(SETS) as GroupId[];
export const GROUP_LABEL: Record<GroupId, string> = {
  squat: '深蹲',
  lunge: '弓步與單腳',
  legs: '腿部器械',
  hinge: '硬舉與臀推',
  glutes: '臀與小腿',
  bench: '臥推',
  push: '伏地挺身與撐體',
  press: '推舉與夾胸',
  raise: '肩膀',
  arms: '手臂',
  rows: '划船',
  pulls: '引體向上與下拉',
  core: '核心',
  power: '爆發與跳躍',
  straps: '懸吊訓練',
  mobility: '伸展與活動度',
  yoga: '瑜珈',
  pilates: '皮拉提斯',
  gentle: '溫和活動',
  massage: '按摩放鬆',
  cardio: '有氧與運動',
};
const groupOf = new Map<string, GroupId>(
  GROUPS.flatMap((g) => SETS[g].map((s) => [s, g] as [string, GroupId])),
);

const MUSCLE_ZH: Record<string, string> = {
  Quads: '股四頭肌',
  Glutes: '臀肌',
  Adductors: '大腿內側',
  Hamstrings: '大腿後側',
  'Lower Back': '下背',
  Core: '腹肌',
  'Upper Back': '上背',
  Forearms: '前臂',
  Traps: '斜方肌',
  'Front Delts': '前三角肌',
  Triceps: '肱三頭肌',
  'Side Delts': '中三角肌',
  'Hip Flexors': '髖屈肌',
  Biceps: '肱二頭肌',
  Calves: '小腿',
  Abductors: '臀部外側',
  Obliques: '側腹',
  'Rear Delts': '後三角肌',
  Tibialis: '小腿前側',
  Chest: '胸肌',
  Lats: '背闊肌',
  Neck: '頸部',
};
const REGION_ZH: Record<string, string> = {
  arms: '手臂',
  back: '背',
  chest: '胸口',
  elbows: '手肘',
  feet: '腳',
  hips: '髖部',
  knees: '膝蓋',
  neck: '脖子',
  shoulders: '肩膀',
  torso: '軀幹',
  wrists: '手腕',
};
const TOOL_ZH: Record<string, string> = {
  body: '徒手',
  barbell: '槓鈴',
  dumbbell: '啞鈴',
  kettlebell: '壺鈴',
  cable: '滑輪',
  machine: '機器',
  band: '彈力帶',
  strap: '懸吊帶',
  other: '其他',
};
export const MUSCLES: readonly string[] = LIST.muscles.map((m) => MUSCLE_ZH[m] ?? m);
export const REGIONS: readonly string[] = LIST.regions.map((m) => REGION_ZH[m] ?? m);
export const TOOLS: readonly string[] = LIST.tools.map((m) => TOOL_ZH[m] ?? m);

/** 難度 */
export const LEVELS = ['入門', '中等', '進階'] as const;
/** 怎麼用力 */
export const FORCES = ['推', '拉', '彎腰拉起', '停住不動', '其他'] as const;
/** scripts/guides.mjs 寫的：難度、怎麼用力、MET、是不是一次動好幾個關節、別的名稱 */
type Facts = [level: number, force: number, met: number, compound: number, also: string];
const own = new Map(OWN.map((c) => [c.id, c]));
/** 本站自己擺的動作：說明、份量寫在一起 */
export const ownOf = (id: string): OwnClip | undefined => own.get(id);
const factsOf = (id: string): Facts | undefined => {
  const c = own.get(id);
  return c ? [c.level, c.force, c.met, 1, c.also ?? ''] : facts[id];
};
const facts = FACTS as unknown as Readonly<Record<string, Facts | undefined>>;

/** 做得太快：沒有另外的動作，用正確的動作播兩倍快 */
export const FAST = 'tempo';
export interface Mistake {
  id: string;
  name: string;
  region: number;
}
export interface Clip {
  id: string;
  name: string;
  en: string;
  group: GroupId;
  /** 一輪幾秒 */
  seconds: number;
  /** 離起點最遠的是第幾秒 */
  peak: number;
  /** 最用力的排前面 */
  muscles: readonly (readonly [index: number, share: number])[];
  mistakes: readonly Mistake[];
  tools: readonly number[];
  /** LEVELS、FORCES 的編號 */
  level: number;
  force: number;
  /** 消耗的熱量：坐著不動的幾倍 */
  met: number;
  /** 一次動好幾個關節的大動作 */
  compound: boolean;
}
export const CLIPS: readonly Clip[] = LIST.clips.map((c) => {
  const seconds = c.frames / 30;
  const [level, force, met, compound] = factsOf(c.id) ?? [0, 4, 3, 0];
  return {
    id: c.id,
    name: own.get(c.id)?.zh ?? NAMES[c.id] ?? c.en,
    en: c.en,
    group: groupOf.get(c.set)!,
    seconds,
    peak: Math.round(seconds * c.peak * 100) / 100,
    muscles: [...c.muscles].sort((a, b) => b[1] - a[1]),
    mistakes: c.mistakes.map(([id, region, label]) => ({
      id,
      region,
      name: MISTAKES[label] ?? label,
    })),
    tools: c.tools,
    level,
    force,
    met,
    compound: compound === 1,
  };
});
const byId = new Map(CLIPS.map((c) => [c.id, c]));
export const clipOf = (id: string): Clip | undefined => byId.get(id);
export const FIRST = 'barbell-squat';

/** 練得到這塊肌肉：至少用三成的力 */
export const trains = (c: Clip, muscle: number): boolean =>
  c.muscles.some(([i, share]) => i === muscle && share >= 0.3);
/**
 * 同一件事的別種說法：前面的符合動作的名稱、肌肉、器材（中文），就連後面的字一起找得到。
 * 不看分類：「推舉與夾胸」這種名稱會把整類都算進去。
 * 名稱裡已經有的字不用寫。
 */
const ALSO: readonly (readonly [when: RegExp, words: string])[] = [
  [/自由式|踢水|仰式|(?<!青)蛙式|蝶式/, '游泳 游水'],
  [/棒式/, '平板支撐 平板式'],
  [/引體|暴力上槓|懸吊抬|懸吊停留|腳尖碰槓/, '單槓 拉單槓'],
  [/伏地挺身/, '俯臥撐 掌上壓'],
  [/弓步|分腿蹲/, '弓箭步 箭步蹲'],
  [/硬舉/, '硬拉'],
  [/臥推/, '仰臥推舉'],
  [/推舉/, '肩推'],
  [/(?<!手腕|腿|腿後)彎舉/, '二頭彎舉'],
  [/臀橋/, '橋式'],
  [/踮腳/, '提踵 墊腳'],
  [/跳躍深蹲/, '深蹲跳'],
  [/空拳/, '拳擊 打拳 出拳'],
  [/飛輪|風扇車/, '腳踏車 單車 自行車'],
  [/長跑|跑後緩跑|節奏跑|跑步機跑步/, '慢跑 跑步'],
  [/健行/, '爬山 走路'],
  [/貓駝|鳥狗|撐起伸展脊椎/, '瑜珈 瑜伽'],
  [/懸吊帶/, 'TRX'],
  [/槓鈴|啞鈴|壺鈴|滑輪|機器/, '重訓 重量訓練'],
  [/臀肌/, '屁股'],
  [/背闊肌/, '闊背肌'],
  [/側腹/, '腹斜肌'],
  [/大腿後側/, '腿後肌'],
];
const GROUP_ALSO: Partial<Record<GroupId, string>> = {
  mobility: '拉筋 暖身',
  yoga: '瑜伽 yoga 伸展',
  pilates: '普拉提 彼拉提斯 pilates 核心訓練',
  gentle: '物理治療 復健 長輩 年長 老人 居家 安全',
  massage: '放鬆 舒緩 按壓 筋膜 激痛點 痠痛',
};
const words = new Map(
  CLIPS.map((c) => {
    const zh = [
      c.name,
      ...c.muscles.map(([i]) => MUSCLES[i]),
      ...c.tools.map((i) => TOOLS[i]),
    ].join(' ');
    const also = ALSO.filter(([when]) => when.test(zh)).map(([, w]) => w);
    const group = [GROUP_LABEL[c.group], GROUP_ALSO[c.group] ?? ''];
    const also2 = factsOf(c.id)?.[4] ?? '';
    const en = [also2, c.en, c.id, ...c.muscles.map(([i]) => LIST.muscles[i])];
    return [c.id, [zh, ...group, ...also, ...en].join(' ').toLowerCase()];
  }),
);
/** 打的每個字都要有（中文、英文、肌肉、器材、別種說法都找） */
export const finds = (c: Clip, query: string): boolean =>
  query
    .toLowerCase()
    .split(/\s+/)
    .every((w) => words.get(c.id)!.includes(w));
/** 用到的肌肉有多像（0～1） */
export function alike(a: Clip, b: Clip): number {
  const dot = (x: Clip, y: Clip) =>
    x.muscles.reduce((s, [m, v]) => s + v * (y.muscles.find(([k]) => k === m)?.[1] ?? 0), 0);
  return dot(a, b) / (Math.sqrt(dot(a, a) * dot(b, b)) || 1);
}
/** 練差不多地方的動作，最像的在前面；同一類的優先 */
export const similar = (c: Clip, n = 12): Clip[] =>
  CLIPS.filter((x) => x.id !== c.id)
    .map((x) => [x, alike(c, x) + (x.group === c.group ? 0.1 : 0)] as const)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([x]) => x);
