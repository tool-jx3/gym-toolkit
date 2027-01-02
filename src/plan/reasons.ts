/**
 * 為什麼這樣排（docs/plan.md 3.9）：照現在的訓練表，說明每一個安排的原因與依據。
 * 內容是讀過來源之後用自己的話寫的，沒有翻譯或照抄；沒有研究支持的要寫明是一般的做法。純計算。
 */
import { type Clip, clipOf, MUSCLES } from '@/motion/catalog';
import { isHold, isTimed } from '@/motion/howto';
import { setsPer } from './heat';
import type { PlanDoc } from './model';
import { BIG, doseOf, type Goal, GROUPS, loaded, oftenOf, REST, slotOf } from './program';

/* ---------- 來源 ---------- */

interface Source {
  /** 段落下面寫的短名 */
  short: string;
  full: string;
  license: string;
}
const CC = 'CC BY 4.0';
export const SOURCES = {
  guide: {
    short: '美國運動指引 2018',
    full: '美國衛生及公共服務部《Physical Activity Guidelines for Americans》第 2 版（2018）',
    license: '美國政府的作品',
  },
  uga: {
    short: '喬治亞大學課本',
    full: 'UGA PEDB Program《Weight Training》（喬治亞大學的重訓課本）',
    license: CC,
  },
  time: {
    short: 'Iversen 2021',
    full: 'Iversen 等人〈No Time to Lift? Designing Time-Efficient Training Programs for Strength and Hypertrophy〉，Sports Medicine（2021），doi 10.1007/s40279-021-01490-1',
    license: CC,
  },
  load: {
    short: 'Schoenfeld 2021',
    full: 'Schoenfeld 等人〈Loading Recommendations for Muscle Strength, Hypertrophy, and Local Endurance〉，Sports（2021），doi 10.3390/sports9020032',
    license: CC,
  },
  order: {
    short: 'Tsartsapakis 2026',
    full: 'Tsartsapakis 等人〈Resistance Training for Hypertrophy in Trained Populations〉，Journal of Functional Morphology and Kinesiology（2026），doi 10.3390/jfmk11040454',
    license: CC,
  },
  rest: {
    short: 'Singer 2024',
    full: 'Singer 等人〈Give it a rest〉，Frontiers in Sports and Active Living（2024），doi 10.3389/fspor.2024.1429789',
    license: CC,
  },
  fail: {
    short: 'Refalo 2023',
    full: 'Refalo 等人〈Influence of Resistance Training Proximity-to-Failure on Skeletal Muscle Hypertrophy〉，Sports Medicine（2023），doi 10.1007/s40279-022-01784-y',
    license: CC,
  },
  progress: {
    short: 'Plotkin 2022',
    full: 'Plotkin 等人〈Progressive overload without progressing load?〉，PeerJ（2022），doi 10.7717/peerj.14142',
    license: CC,
  },
  cardio: {
    short: 'Schumann 2022',
    full: 'Schumann 等人〈Compatibility of Concurrent Aerobic and Strength Training〉，Sports Medicine（2022），doi 10.1007/s40279-021-01587-7',
    license: CC,
  },
  hold: {
    short: 'Chaabene 2019',
    full: 'Chaabene 等人〈Acute Effects of Static Stretching on Muscle Strength and Power〉，Frontiers in Physiology（2019），doi 10.3389/fphys.2019.01468',
    license: CC,
  },
  after: {
    short: 'Afonso 2021',
    full: 'Afonso 等人〈The Effectiveness of Post-exercise Stretching〉，Frontiers in Physiology（2021），doi 10.3389/fphys.2021.677581',
    license: CC,
  },
  cool: {
    short: 'Van Hooren 2018',
    full: 'Van Hooren 與 Peake〈Do We Need a Cool-Down After Exercise?〉，Sports Medicine（2018），doi 10.1007/s40279-018-0916-2',
    license: CC,
  },
  sore: {
    short: 'Jemni 2026',
    full: 'Jemni 等人〈Rethinking neurophysiology of delayed onset muscle soreness〉，Frontiers in Sports and Active Living（2026），doi 10.3389/fspor.2026.1709704',
    license: CC,
  },
  ease: {
    short: 'Bell 2023',
    full: 'Bell 等人〈Integrating Deloading into Strength and Physique Sports Training Programmes〉，Sports Medicine - Open（2023），doi 10.1186/s40798-023-00633-0',
    license: CC,
  },
} as const satisfies Record<string, Source>;
export type SourceId = keyof typeof SOURCES;
export const SOURCE_IDS = Object.keys(SOURCES) as SourceId[];
export const byText = (by: readonly SourceId[]): string =>
  `依據：${by.map((id) => SOURCES[id].short).join('、')}`;

/* ---------- 說明 ---------- */

/** 說明一份訓練表要看的欄位 */
export type PlanLike = Pick<PlanDoc, 'days' | 'goal' | 'plan'>;
export interface Reason {
  id: string;
  title: string;
  /** 你的表現在怎麼排 */
  now: string;
  why: readonly string[];
  by: readonly SourceId[];
}

const SPLIT: Record<number, { how: string; when: string }> = {
  2: { how: '兩天都練全身', when: '一、四' },
  3: { how: '三天都練全身', when: '一、三、五' },
  4: { how: '上半身兩天、下半身兩天，輪流練', when: '一、二、四、五' },
  5: { how: '先練推、拉、腿三天，再練上半身、下半身兩天', when: '一、二、三、五、六' },
};
const SPLIT_WHY: Record<number, string> = {
  2: '只有兩天的話，分開練會讓每個地方一週只練到一次，所以兩天都練全身。',
  3: '三天如果分成推、拉、腿，每個地方一週只練到一次，所以三天都練全身，只換不一樣的動作。',
  4: '四天都練全身會很久，所以拆成上半身和下半身。每邊還是一週練兩次，練上半身那天，腿剛好休息。',
  5: '五天可以分得更細，每天的動作少、比較快做完。推是胸、肩膀和手臂後側，拉是背和手臂前側。最後兩天把上半身和下半身再練一次，這樣每個地方還是練到兩次。',
};

/** 每個大肌群一週大約幾組、幾天；一個肌群有好幾塊時看練最多的那塊 */
export interface Weekly {
  name: string;
  days: number;
  sets: number;
}
export function weekOf({ plan, goal }: PlanLike): Weekly[] {
  const sets = setsPer(
    plan.flatMap((d) =>
      d.items.map(({ clip }) => ({ clip, sets: doseOf(clipOf(clip)!, goal).sets })),
    ),
  );
  const days = oftenOf(plan);
  return GROUPS.map(([name, list], i) => ({
    name,
    days: days[i]!.days,
    sets: Math.max(...list.map((m) => sets[MUSCLES.indexOf(m)]!)),
  }));
}
/** 一週最少幾組、想長得多幾組（Iversen 2021） */
export const LEAST = 4;
export const PLENTY = 10;

const isBig = (c: Clip): boolean => c.group !== 'cardio' && BIG.includes(slotOf(c));
const isCardio = (c: Clip): boolean => c.group === 'cardio';
const names = (list: readonly Weekly[]): string => list.map((w) => w.name).join('、');

const REPS: Record<Goal, { now: string; why: string[]; by: SourceId[] }> = {
  muscle: {
    now: '練肌肉：大動作一組 8～12 下，小動作 10～15 下。',
    why: [
      '做 5 下還是 30 下都能長肌肉，差別在有沒有夠累。8～12 下是最省事的範圍：太輕要做很多下，又久又難受；太重要多做好幾組，關節的負擔也大。',
      '小動作只靠一個關節出力，拿太重容易歪掉，所以輕一點、多做幾下。這一點是一般的做法。',
    ],
    by: ['load', 'uga'],
  },
  strength: {
    now: '練力量：大動作一組 4～6 下、用比較重的，小動作 8～10 下。',
    why: [
      '想舉得更重，就要常常練習舉重的。研究比較過，拿重的、做少下，最大力量進步得比較多。',
      '只有大動作做這麼重。小動作是幫忙補強的，重量輕一點，關節比較舒服。這一點是一般的做法。',
    ],
    by: ['load', 'time', 'uga'],
  },
  fit: {
    now: '練體能：一組 12～15 下，拿輕一點的，休息也短。',
    why: [
      '輕一點、多做幾下，心跳會一直有點快，一次練到力氣和體力。',
      '老實說，想練得更有力或更大塊，「練力量」和「練肌肉」比較直接。輕的重量要做到很累，肌肉才會長。',
    ],
    by: ['load', 'time'],
  },
};
/** 整份都不拿重量 */
const BARE: (typeof REPS)[Goal] = {
  now: '不拿重量：每組做到快做不動。',
  why: [
    '拿輕的、做很多下也能長肌肉，條件是每組都要做到很累。所以這裡不寫死幾下，做到快做不動就好。',
    '想讓它變難，可以放慢、在最低的地方停一下，或換成單手、單腳的動作。',
    '老實說，想舉得更重，還是要練習舉重的。有一對啞鈴，選擇會多很多。',
  ],
  by: ['load', 'time'],
};
const REST_WHY: Record<Goal, string[]> = {
  muscle: [
    '休息太短，下一組會少做好幾下。研究看到休息超過 1 分鐘，肌肉長得稍微多一點；超過 1 分半之後差別就不大，所以不用一直等。',
    '深蹲、硬舉這種大動作很喘，休息久一點再做，姿勢也比較穩。',
  ],
  strength: [
    '拿很重的時候，力氣要比較久才回得來。大動作休息 2 分鐘以上，每一組才舉得動一樣的重量。',
    '小動作比較輕，1～2 分鐘就夠。',
  ],
  fit: [
    '這裡故意休息得短，讓心跳慢不下來。代價是下一組會做得比較少、比較輕。',
    '喘到姿勢跑掉，就多休息一下再做。',
  ],
};

/** 照現在的訓練表寫出每一段說明 */
export function reasonsOf(d: PlanLike): Reason[] {
  const split = SPLIT[d.days] ?? SPLIT[3]!;
  const clips = d.plan.map((p) => p.items.flatMap(({ clip }) => clipOf(clip) ?? []));
  const all = clips.flat();
  const big = all.filter(isBig).length;
  const week = weekOf(d);
  const low = week.filter((w) => w.sets < LEAST);
  const good = week.filter((w) => w.sets >= PLENTY);
  const lifts = all.filter((c) => !isCardio(c));
  const body = lifts.filter((c) => !loaded(c) && !isHold(c) && !isTimed(c)).length;
  const first = clips.flatMap((list, i) =>
    list[0] ? [`${d.plan[i]!.name || `第 ${i + 1} 天`} 是${list[0].name}`] : [],
  );
  const cardio = clips.filter((list) => list.some(isCardio)).length;
  const bare = d.goal !== 'fit' && body > 0 && !lifts.some(loaded);
  const reps = bare ? BARE : REPS[d.goal];
  const held = lifts.some(isHold) ? '停住不動的算秒數。' : '';
  return [
    {
      id: 'split',
      title: '為什麼這樣分天',
      now: `你選一週 ${d.days} 天：${split.how}。可以排在星期${split.when}。`,
      why: [
        '美國的運動指引建議，全身主要的肌肉一週至少練兩天。這份表先顧到這一點，再決定每天練哪裡。',
        SPLIT_WHY[d.days] ?? SPLIT_WHY[3]!,
        '比起分成幾天，一週加起來做幾組的影響更大。所以先選你真的有空的天數，做得到比較重要。',
        '練同一個地方的兩天中間隔一天以上，是常見的做法，讓力氣先回來。我們沒有找到一定要隔幾天的研究，真的排不開，連著練也可以。',
      ],
      by: ['guide', 'time', 'uga'],
    },
    {
      id: 'pick',
      title: '為什麼挑這些動作',
      now: all.length
        ? `${all.length} 個動作裡有 ${big} 個是大動作：蹲、彎腰拉起、單腳、推、拉。`
        : '現在表上沒有動作。',
      why: [
        '大動作一次用到好幾塊肌肉，同樣的時間練到比較多。沒空的時候，留一個練腿的、一個推的、一個拉的就夠。',
        '推和拉都排，前面和後面才都練得到。運動只會練到有出力的肌肉，只做伏地挺身，背不會變強。',
        '二頭、肩膀側邊、小腿這些小動作，補大動作練得比較少的地方。',
      ],
      by: ['time', 'guide', 'uga'],
    },
    {
      id: 'order',
      title: '為什麼照這個順序',
      now: first.length ? `每天的第一個動作：${first.join('、')}。` : '現在表上沒有動作。',
      why: [
        '排在後面的動作，因為已經累了，會少做幾下。排在最前面的，力氣進步得最多。所以先做用到最多肌肉、最重的，小動作放後面。',
        '如果你特別想練某個地方，例如肩膀，那天就先做它。只看肌肉長多少，順序的差別不大。',
      ],
      by: ['order'],
    },
    {
      id: 'reps',
      title: '為什麼做這幾下',
      ...reps,
      now: `${reps.now}${!bare && body && d.goal !== 'fit' ? '不拿重量的做到快做不動。' : ''}${held}`,
    },
    {
      id: 'sets',
      title: '為什麼做這幾組',
      now: low.length
        ? `${names(low)}一週不到 ${LEAST} 組，可以加一個動作，或多做一、兩組。`
        : good.length === week.length
          ? `每個大肌群一週都有 ${PLENTY} 組以上。`
          : `每個大肌群一週都有 ${LEAST} 組以上${good.length ? `，${names(good)}有 ${PLENTY} 組以上` : ''}。`,
      why: [
        `看的是一週加起來幾組，不是一天做多少。一塊肌肉一週 ${LEAST} 組就會進步；想長得更多，慢慢加到 ${PLENTY} 組以上。`,
        '整理很多研究的結果：一週不到 5 組，肌肉大約多 5%；5～9 組大約 7%；10 組以上大約 10%。越往上加，多出來的越少，所以剛開始不用做很多。',
        '推的動作也會練到手臂，所以這裡照用力的比例一起算，是大概的數字。',
      ],
      by: ['time', 'guide'],
    },
    {
      id: 'rest',
      title: '為什麼休息這麼久',
      now: REST[d.goal],
      why: REST_WHY[d.goal],
      by: d.goal === 'muscle' ? ['rest', 'time'] : ['time', 'rest'],
    },
    {
      id: 'hard',
      title: '要做到多累',
      now: '做到「大概還能再做一、兩下」就停。',
      why: [
        '太輕鬆不會進步，但也不用每組都做到完全推不動。研究沒有看到做到推不動比較會長肌肉，反而比較累、姿勢容易跑掉。',
        ...(body
          ? [
              '不拿重量的動作沒辦法加重，每組要做得很接近做不動才有效。一組輕鬆超過 20 下，就按「換一個」換難一點的。',
            ]
          : []),
      ],
      by: ['fail', 'guide', 'time'],
    },
    {
      id: 'more',
      title: '怎麼越練越多',
      now: '每組都做到最多的那個次數，下次就加一點重量，再從少的次數做起。',
      why: [
        '身體習慣之後，同樣的量就不夠了，要一點一點往上加。研究比較過「加重量」和「多做幾下」，兩種都有用。',
        '一次只加一點點，身體才跟得上，也比較不會受傷。剛開始先少做、先練姿勢。',
        '做完到「紀錄」記下來，才知道什麼時候該加。',
      ],
      by: ['progress', 'guide', 'uga'],
    },
    {
      id: 'cardio',
      title: '有氧要怎麼配',
      now: cardio ? `有 ${cardio} 天排了有氧，放在重訓後面。` : '這份表只有重訓，有氧要另外安排。',
      why: [
        '美國的運動指引建議一週走路、騎車這類有點喘的運動 150 分鐘，最好分散在好幾天。重訓不能代替它。',
        '做有氧不會讓肌肉長得比較少，也不會讓力量退步。只有跳躍、衝刺這種爆發力，同一次一起練可能會差一點，想練的人隔 3 小時以上再做。',
        ...(cardio ? ['有氧放在後面，重訓的時候才不會先累了。'] : []),
      ],
      by: ['guide', 'cardio'],
    },
    {
      id: 'warm',
      title: '暖身和伸展',
      now: '先用很輕的重量做同一個動作一、兩組，再拿正式的重量。',
      why: [
        '暖身最有用的是做等一下要做的動作，只是輕一點。時間不多時，這樣就夠。',
        '練之前停著拉筋，一個地方不要超過 1 分鐘。短的影響很小，拉太久，力氣會暫時變小。',
        '練完伸展可以讓身體比較柔軟，也讓心跳慢慢降下來。但研究沒有看到它能減少痠痛，不想做可以跳過。',
      ],
      by: ['time', 'hold', 'after', 'cool', 'guide'],
    },
    {
      id: 'miss',
      title: '少練了、痠痛、很累',
      now: '少練一天，下次接著做就好，不用一次補兩天。',
      why: [
        '停不到三週，練出來的大多還在。很忙的時候做少一點，也比完全停掉好。',
        '剛開始或換新動作，隔天會痠，練一陣子就比較不會。還很痠就先練別的地方；很痛、腫起來或尿的顏色變深，要看醫生。',
        '連續幾週越來越累，可以有一週少做幾組、拿輕一點。很多教練每 4～8 週會這樣安排，不過還沒有足夠的研究證明一定要。',
      ],
      by: ['time', 'sore', 'ease'],
    },
  ];
}
/** 沒有照書的地方，老實寫 */
export const LIMITS =
  '研究說的是很多人的平均，你自己的身體反應最準。每天練哪些動作、選哪幾個，是本站照上面的原則排的，沒有請教練看過。';
