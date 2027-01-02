/**
 * 哪裡緊（規格 3.15）：每個地方怎麼按、按多久、什麼時候不要按、之後拉哪裡。
 * 對照的資料與授權在 docs/open-source.md；寫法是本站整理的，不是診斷。純資料。
 */
export interface Area {
  id: string;
  name: string;
  /** 在正面還是背面那張圖、從左上角算起幾 %；兩邊都有的會畫在左右 */
  spot: readonly [side: 'front' | 'back', x: number, y: number];
  /** 別的說法，說明用 */
  feel: string;
  why: string;
  /** 按：massage 的動作；空的＝這裡不要自己按 */
  press: readonly string[];
  /** 接著拉、動一動 */
  move: readonly string[];
  /** 不要按的地方、停下來的情況 */
  avoid: string;
  doctor: string;
}
export const AREAS: readonly Area[] = [
  {
    id: 'jaw',
    name: '臉頰與下巴',
    spot: ['front', 43, 13.5],
    feel: '咬牙、張嘴時臉頰痠，早上起來下巴緊。',
    why: '緊張時咬著牙、睡覺磨牙、常常只用一邊嚼東西。',
    press: ['massage-jaw'],
    move: ['gentle-neck-turn', 'seated-chin-tuck-neck-retraction'],
    avoid: '力氣輕輕的就好。牙齒痛、臉腫起來時不要按。',
    doctor: '下巴痛又胸悶、喘、冒冷汗，要馬上就醫。',
  },
  {
    id: 'neck',
    name: '後頸與後腦',
    spot: ['back', 46.5, 12.5],
    feel: '頭很重、後腦脹、看螢幕久了眼睛痠。',
    why: '頭往前伸看手機或電腦、枕頭太高。',
    press: ['massage-neck-base', 'massage-shoulder-hand'],
    move: [
      'gentle-neck-turn',
      'seated-lateral-neck-flexion-hold',
      'seated-chin-tuck-neck-retraction',
    ],
    avoid:
      '不要按脖子前面與兩側會跳動的地方，不要按脊椎的骨頭，也不要讓人用力扳脖子。頭暈、看東西變兩個就停。',
    doctor:
      '手發麻、手臂變冷、幾個星期都沒有好，要看醫生。忽然非常痛的頭痛，或脖子僵硬又發燒，馬上就醫。',
  },
  {
    id: 'shoulder',
    name: '肩膀上面',
    spot: ['back', 40, 18.5],
    feel: '肩膀硬、轉頭時脖子旁邊緊。',
    why: '打字時聳著肩膀、單邊背包包、吹冷氣。',
    press: ['massage-shoulder-hand', 'massage-back-wall'],
    move: [
      'gentle-neck-turn',
      'seated-shoulder-rolls-scapular-retraction',
      'stretch-cross-body-arm',
    ],
    avoid: '只捏肌肉，不要按鎖骨上面的凹洞。按的時候整隻手觸電、發麻就移開。',
    doctor: '手臂抬不起來、肩膀變形或很腫、兩個星期都沒有好，要看醫生。',
  },
  {
    id: 'blade',
    name: '肩胛骨旁邊（膏肓）',
    spot: ['back', 45, 25],
    feel: '坐一整天之後，背中間痠，想找牆角蹭。',
    why: '手一直往前伸、駝背。這裡常常是被拉太久，胸口與前肩也要一起放鬆。',
    press: ['massage-back-wall', 'massage-upper-back-roller', 'massage-chest-wall'],
    move: ['gentle-chair-twist', 'gentle-chair-chest', 'yoga-thread-needle'],
    avoid: '球放在肩胛骨與脊椎中間的肌肉，不要壓脊椎的骨頭。不要一直用力按同一點。',
    doctor: '背上面忽然很痛、胸口也痛，要馬上就醫。',
  },
  {
    id: 'chest',
    name: '胸口與前肩',
    spot: ['front', 39, 25.5],
    feel: '肩膀往前捲，擴胸時前面緊。',
    why: '久坐打字、抱手機，或常做臥推、伏地挺身卻沒有拉開。',
    press: ['massage-chest-wall'],
    move: ['gentle-chair-chest', 'stretch-chest-opener', 'standing-wall-shoulder-opening-stretch'],
    avoid: '按在肩膀內側的肌肉，不要按腋下。手發麻、變冷就移開。',
    doctor: '胸口悶、像被壓住，又喘、冒冷汗，或痛到手臂、下巴，馬上叫救護車，不要當成肌肉緊。',
  },
  {
    id: 'forearm',
    name: '前臂與手肘',
    spot: ['front', 19, 43],
    feel: '提東西、轉門把時手肘外側痛，打字久了前臂緊。',
    why: '手腕一直翹著用滑鼠、握東西太久。',
    press: ['massage-forearm'],
    move: ['seated-wrist-extensor-stretch', 'seated-wrist-flexor-stretch'],
    avoid: '不要按手肘內側（會麻的那條筋）與骨頭凸出來的地方。',
    doctor: '手一直麻、沒有力氣、拿不住東西，要看醫生。',
  },
  {
    id: 'hand',
    name: '手掌與大拇指',
    spot: ['front', 15, 52.5],
    feel: '大拇指根部痠，滑手機、拿筷子時不舒服。',
    why: '單手滑大手機、寫字、抱小孩。',
    press: ['massage-hand', 'massage-forearm'],
    move: ['seated-wrist-flexor-stretch'],
    avoid: '輕輕按。關節又紅又腫時不要按。',
    doctor: '晚上手麻到醒來，或大拇指下面那塊肉變扁，要看醫生。',
  },
  {
    id: 'lowback',
    name: '腰',
    spot: ['back', 44, 38.5],
    feel: '坐久站起來腰很硬、彎腰時緊。',
    why: '坐太久沒有動、坐姿歪一邊、彎腰搬東西。',
    press: ['massage-lowback-wall', 'massage-glute-wall'],
    move: ['gentle-pelvic-rock', 'cat-camel', 'stretch-knee-to-chest', 'yoga-child'],
    avoid:
      '只用球輕輕按兩側的肌肉，不要壓脊椎與最下面的肋骨，不要用硬滾筒滾腰。多起來走動，比一直躺著好。',
    doctor:
      '兩腿都麻或沒有力氣、大小便控制不了、屁股中間沒有感覺，或受傷之後開始痛，馬上就醫。腰痛又發燒、晚上更痛、變瘦、幾個星期都沒有好，要看醫生。',
  },
  {
    id: 'glute',
    name: '屁股',
    spot: ['back', 39, 46],
    feel: '坐久了屁股深處痠，翹腳、爬樓梯時緊。',
    why: '久坐、翹腳、褲子後面放錢包。',
    press: ['massage-glute-wall', 'massage-glute-roller'],
    move: ['stretch-figure-four', 'yoga-pigeon', 'glute-bridge'],
    avoid: '只壓有肉的地方，避開尾椎與側邊凸出來的骨頭。不要坐在很硬的球上；腿麻、像觸電就停。',
    doctor: '腳尖抬不起來、腿沒有力氣，要看醫生。大小便控制不了、屁股中間沒有感覺，馬上就醫。',
  },
  {
    id: 'hip',
    name: '大腿根前面',
    spot: ['front', 36, 47],
    feel: '坐久站起來，前幾步腰挺不直。',
    why: '久坐時這裡一直縮著。',
    press: [],
    move: ['yoga-low-lunge', 'half-kneeling-hip-flexor-rock', 'stretch-standing-quad'],
    avoid: '這裡與肚子裡面有大血管，不要自己用球或手指用力按，用拉的就好。',
    doctor: '肚子忽然很痛，或大腿根腫起來、走路很痛，要看醫生。',
  },
  {
    id: 'quad',
    name: '大腿前側',
    spot: ['front', 33, 58],
    feel: '爬山、跑步之後大腿前面硬，下樓梯時膝蓋上面緊。',
    why: '下坡、深蹲、跑步之後，或久坐。',
    press: ['massage-thigh-hand', 'massage-quad-roller'],
    move: ['stretch-standing-quad', 'gentle-knee-straighten', 'yoga-low-lunge'],
    avoid: '不要壓膝蓋骨，也不要往大腿內側深處用力壓。',
    doctor: '膝蓋很腫、卡住、站不住，或又紅又熱還發燒，要趕快看醫生。',
  },
  {
    id: 'hamstring',
    name: '大腿後側',
    spot: ['back', 37, 58],
    feel: '彎腰摸不到腳、膝蓋後面繃著。',
    why: '久坐、椅子前緣卡著大腿、衝刺。',
    press: ['massage-hamstring-roller'],
    move: ['gentle-chair-hamstring', 'stretch-hamstring-heel', 'stretch-supine-hamstring'],
    avoid: '絕對不要按膝蓋正後面，那裡有大血管。',
    doctor: '跑步時忽然像被打到、之後大片瘀青，要看醫生。',
  },
  {
    id: 'shin',
    name: '小腿前面',
    spot: ['front', 31, 77],
    feel: '走很多路之後，小腿前外側痠。',
    why: '走太快、下坡、一直勾著腳。',
    press: [],
    move: ['gentle-chair-ankle', 'seated-ankle-circles', 'heel-and-toe-walks'],
    avoid: '用手指順著骨頭旁邊的肉輕輕推就好，不要刮骨頭，也不要按膝蓋外側下面那顆骨頭。',
    doctor:
      '運動後小腿越來越脹、皮膚繃亮、腳背麻，馬上就醫，不要熱敷或按。骨頭上有一點特別痛，也要看醫生。',
  },
  {
    id: 'calf',
    name: '小腿肚',
    spot: ['back', 31.5, 73],
    feel: '站久、走久小腿脹，晚上會抽筋。',
    why: '站一整天、穿高跟鞋、跑步。',
    press: ['massage-calf-hand', 'massage-calf-roller'],
    move: ['stretch-calf-lunge', 'gentle-calf-raise', 'gentle-chair-ankle'],
    avoid: '不要按膝蓋正後面。',
    doctor:
      '只有一邊小腿忽然腫、紅、熱、痛，可能是血塊，不要按，馬上就醫，久坐飛機、開刀或臥床之後更要小心。',
  },
  {
    id: 'foot',
    name: '腳底',
    spot: ['back', 29.5, 91],
    feel: '早上第一步腳跟痛，站久腳底痠。',
    why: '站太久、鞋子太硬或太舊、小腿太緊。',
    press: ['massage-foot-ball', 'massage-calf-hand'],
    move: ['stretch-calf-lunge', 'seated-ankle-circles', 'gentle-calf-raise'],
    avoid: '滾腳弓就好，避開腳跟的骨頭。有傷口不要按。',
    doctor: '腳底麻、兩個星期都沒有好，或有糖尿病，要看醫生。',
  },
];
export const areaOf = (id: string): Area | undefined => AREAS.find((a) => a.id === id);

/** 每個地方都一樣的做法 */
export const RULES = [
  '力氣：按下去痠痠的，還能照常呼吸。會忍不住縮起來就是太大力。',
  '時間：一個地方 30～60 秒，特別緊的一點停 10 秒就換位置。',
  '剛扭到、拉傷的頭兩三天不要按，也不要熱敷，輕輕動就好。',
  '皮膚有傷口、紅腫發熱，正在發燒，有血塊、骨質疏鬆、癌症，在吃抗凝血藥，或懷孕，先問過醫生。',
] as const;
/** 有什麼用、沒有什麼用 */
export const TRUTH =
  '按完通常會比較鬆、比較好拉，但多半是暫時的。滾筒放在運動前的效果比放在運動後清楚；能不能減少痠痛，研究的結果不一致。運動後的痠痛多半在一到三天之間最明顯，會自己好。';
