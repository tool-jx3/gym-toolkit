/**
 * 每個動作的說明、難度、消耗的熱量（MET）：把 MoveKit 的動作資料（CC BY 4.0，© MoveKit，https://movekit.com）
 * 的簡體中文轉成本站用的繁體說法，寫進 src/motion/data/guides.json（文字）與 facts.json（難度這類）。
 *
 *   node scripts/guides.mjs <exercises-dataset 的資料夾>
 *
 * 只讀 data/exercises.json 與 data/i18n/zh-CN.json；影片、圖片不在開放授權裡，不可以用。
 */
import fs from 'node:fs';
import path from 'node:path';
import * as OpenCC from 'opencc-js';

const [from] = process.argv.slice(2);
if (!from) throw new Error('用法：node scripts/guides.mjs <exercises-dataset 的資料夾>');
const read = (f) => JSON.parse(fs.readFileSync(path.join(from, 'data', f), 'utf8'));
const out = new URL('../src/motion/data/', import.meta.url);

/** 兩邊名稱不一樣的：我們的編號 → 他們的編號 */
const SAME = {
  'alternating-barbell-forward-lunges': 'barbell-forward-lunges',
  'b-stance-back-extension': 'single-leg-back-extension',
  'cable-rope-face-pulls': 'cable-seated-rope-face-pull',
  'calf-press': 'horizontal-leg-press-calf-press',
  'dumbbell-incline-row-elbows-in': 'dumbbell-incline-row',
  'front-plank-on-elbows': 'front-plank',
  'indoor-cycling-spin-bike': 'indoor-cycling-spin',
  'machine-plate-loaded-front-military-press': 'machine-front-military-press',
  'machine-seated-calf-raise': 'machine-seated-calf-raises',
  'parallel-bar-dips': 'parralel-bar-dips',
  'power-clean-no-overhead-press': 'power-clean',
  'single-leg-barbell-squat-low-box': 'single-leg-barbell-squat',
  'single-leg-dumbbell-romanian-deadlift-deficit': 'single-leg-dumbbell-romanian-deadlift',
  'single-leg-slider-leg-curl': 'slider-leg-curl',
  'sled-push-pull': 'sled-push',
  'standing-high-to-low-cable-chop': 'standing-cable-chop',
  'steady-state-rowing-machine': 'rowing-machine-steady-state',
  'step-up-with-knee-drive': 'barbell-step-up-knee-drive',
  'walking-lunge': 'lunge-walking',
};
/** 只有難度這類能用：那一份說明寫的是不一樣的做法 */
const FACTS_ONLY = new Set([
  'b-stance-back-extension',
  'cable-rope-face-pulls',
  'single-leg-barbell-squat-low-box',
  'single-leg-dumbbell-romanian-deadlift-deficit',
  'single-leg-slider-leg-curl',
  'step-up-with-knee-drive',
]);

/* ---------- 換成這裡的說法 ---------- */

const WORDS = [
  [/膕繩肌群?/g, '大腿後側'],
  [/肱三頭肌/g, '三頭肌'],
  [/肱二頭肌/g, '二頭肌'],
  [/股四頭肌/g, '大腿前側'],
  [/髖?內收肌群?/g, '大腿內側'],
  [/脛骨前肌/g, '小腿前側的肌肉'],
  [/脛骨/g, '小腿骨'],
  [/豎脊肌/g, '下背的肌肉'],
  [/腹斜肌/g, '側腹'],
  [/髖屈肌群?/g, '髖部前側的肌肉'],
  [/史密斯機(?:器)?/g, '史密斯機'],
  [/懸掛帶/g, '懸吊帶'],
  [/彈震/g, '爆發'],
  [/增強式/g, '跳躍'],
  [/俯臥撐/g, '伏地挺身'],
  [/平板支撐/g, '棒式'],
  [/引體向上/g, '引體向上'],
  [/自重/g, '徒手'],
  [/對握/g, '掌心相對握'],
  [/掌心相對掌心相對/g, '掌心相對'],
  [/掌心相對掌心/g, '掌心'],
  [/正握反握/g, '一手正握、一手反握'],
  [/把手/g, '握把'],
  [/手柄/g, '握把'],
  [/三頭繩/g, '滑輪繩'],
  [/繩索(?=器械|高位|低位|划船|彎舉|臥推|下壓|夾胸|飛鳥|側平舉|下拉|推|拉|交叉|站|機)/g, '滑輪'],
  [/滑輪器械/g, '滑輪機'],
  [/助力器械/g, '輔助機'],
  [/器械/g, '機器'],
  [/訓練杆|訓練棍/g, '長棍'],
  [/支撐杆/g, '柱子'],
  [/地雷管/g, '地雷管'],
  [/泡沫軸/g, '滾筒'],
  [/跳箱/g, '箱子'],
  [/健身球|穩定球/g, '抗力球'],
  [/藥球/g, '藥球'],
  [/配重片/g, '配重'],
  [/直杆/g, '直槓'],
  [/橫杆/g, '橫槓'],
  [/曲杆/g, '曲槓'],
  [/髖鉸鏈(?:動作|姿勢|模式)?/g, '從髖部往前彎'],
  [/鉸鏈/g, '往前彎'],
  [/做從髖部往前彎俯身/g, '從髖部往前彎'],
  [/俯身從髖部往前彎|從髖部往前彎俯身/g, '從髖部往前彎'],
  [/做(?=從髖部往前彎)/g, ''],
  [/收緊核心/g, '肚子用力'],
  [/核心收緊/g, '肚子用力'],
  [/收緊腹部肌肉|收緊腹肌|收緊腹部|腹部收緊/g, '肚子用力'],
  [/收緊軀幹|軀幹收緊/g, '身體繃緊'],
  [/夾緊臀部|收緊臀部|臀部收緊|臀部夾緊/g, '屁股夾緊'],
  [/屈髖屈膝/g, '彎曲髖部和膝蓋'],
  [/屈膝屈髖/g, '彎曲膝蓋和髖部'],
  [/伸髖伸膝/g, '伸直髖部和膝蓋'],
  [/屈髖俯身|俯身屈髖|屈髖前傾|屈髖/g, '從髖部往前彎'],
  [/伸髖(?=測試|活動|力量|訓練)/g, '髖部伸直'],
  [/伸髖/g, '把髖部往前推直'],
  [/屈膝/g, '彎膝蓋'],
  [/伸膝/g, '伸直膝蓋'],
  [/屈肘/g, '彎手肘'],
  [/伸肘/g, '伸直手肘'],
  [/屈臂/g, '彎手臂'],
  [/肘部/g, '手肘'],
  [/雙肘/g, '兩邊手肘'],
  [/(?<!手)肘(?=貼|向|指|保)/g, '手肘'],
  [/肩胛骨?後縮下沉/g, '肩胛骨往後、往下夾'],
  [/肩胛骨?後縮/g, '肩胛骨往後夾'],
  [/後縮下沉/g, '往後、往下夾'],
  [/肋骨下沉|肋骨下收/g, '肋骨收好'],
  [/脊柱/g, '脊椎'],
  [/腰椎/g, '下背'],
  [/胸椎/g, '上背'],
  [/中立位置?/g, '自然的位置'],
  [/保持中立/g, '保持自然'],
  [/中立/g, '自然'],
  [/踝背屈/g, '腳踝勾起'],
  [/背屈/g, '勾起'],
  [/等長收?縮?/g, '停住不動'],
  [/離心階段/g, '放下的過程'],
  [/離心/g, '慢慢放下的'],
  [/向心/g, '用力的'],
  [/單側/g, '單邊'],
  [/體側/g, '身體兩側'],
  [/軀幹/g, '身體'],
  [/俯臥/g, '趴著'],
  [/仰臥在/g, '躺在'],
  [/仰臥/g, '躺著'],
  [/趴著在/g, '趴在'],
  [/下一次重複/g, '下一下'],
  [/每次重複/g, '每一下'],
  [/下一次動作/g, '下一下'],
  [/再?做下一次(?=。|，|；)/g, '再做下一下'],
  [/按計劃次數重複(?:動作)?|按計劃完成次數|按計劃重複/g, '做完要做的次數'],
  [/完成規定次數|重複規定次數|重複至規定次數/g, '做完要做的次數'],
  [/規定次數|計劃次數/g, '要做的次數'],
  [/有控制地|受控地|可控地/g, '慢慢地'],
  [/控制(?:地)?下放/g, '慢慢放下'],
  [/受控/g, '慢慢'],
  [/下放/g, '放下'],
  [/(?<!爆)發力蹬地/g, '用力踩地'],
  [/蹬伸/g, '用力伸直'],
  [/蹬地/g, '踩地'],
  [/蹬/g, '踩'],
  [/(?<!爆)發力/g, '用力'],
  [/鍛鍊/g, '訓練'],
  [/[通透]過(?=。|，)/g, '穿過'],
  [/通過/g, '透過'],
  [/開啟/g, '打開'],
  [/激活|啟用/g, '用到'],
  [/質量/g, '品質'],
  [/(\d+)\s*-\s*(\d+)/g, '$1～$2'],
  [/(\d+)(?=秒|次|下|度|分鐘|英吋|公分|組|步|圈|個)/g, '$1 '],
  [/\(/g, '（'],
  [/\)/g, '）'],
  [/臥推架/g, '臥推架'],
  [/眼鏡蛇式/g, '眼鏡蛇式'],
  [/跨坐/g, '跨坐'],
  [/豎直/g, '直立'],
  [/直至/g, '直到'],
  [/置於/g, '放在'],
  [/置(?=在)/g, '放'],
  [/落回/g, '放回'],
  [/肌群/g, '肌肉'],
  [/腳踩實地面|踩實地面/g, '踩穩地面'],
  [/踩實/g, '踩穩'],
  [/全程/g, '從頭到尾'],
  [/勻速/g, '等速'],
  [/用力用力|用力(?=肚子用力|屁股夾緊)/g, ''],
  [/握握把/g, '握住握把'],
  [/工作(?=側|腳|腿|手|臂)/g, '練習'],
  [/核心/g, '肚子'],
  [/肚子肌肉/g, '腹部肌肉'],
  [/放松/g, '放鬆'],
  [/三角肌前束/g, '前三角肌'],
  [/三角肌中束/g, '中三角肌'],
  [/三角肌後束/g, '後三角肌'],
  [/上束/g, '上半部'],
  [/中束/g, '中間'],
  [/下束/g, '下半部'],
  [/放回前架(?:位置?)?/g, '放回肩膀前面'],
  [/前架(?:姿勢|位置?)?/g, '架在肩膀前面的姿勢'],
  [/直直向後/g, '直直往後'],
  [/豎抱/g, '直立抱'],
  [/往前彎往前彎/g, '往前彎'],
  [/(?:向前|俯身|做)從髖部往前彎/g, '從髖部往前彎'],
  [/釐米/g, '公分'],
  [/平臺/g, '平台'],
  [/硬拉/g, '硬舉'],
  [/提踵/g, '踮腳'],
  [/導軌/g, '軌道'],
  [/掛片杆/g, '掛槓片的桿子'],
  [/擋位/g, '卡榫'],
  [/髖內收/g, '大腿往內夾'],
  [/(?:完全|伸直)鎖定|鎖定(?=高度|位置)/g, '完全伸直的'],
  [/完全伸直的(?=。|，|；|$)/g, '完全伸直'],
  [/並鎖定|完成鎖定/g, '並完全伸直'],
  [/末段鎖定/g, '末段伸直'],
  [/(?<=手臂|手肘|頭頂|膝|推舉|雙腳|雙腿|直到|同時)鎖定/g, '完全伸直'],
  [/ +。/g, '。'],
];
const convert = OpenCC.Converter({ from: 'cn', to: 'twp' });
const say = (s) => WORDS.reduce((t, [a, b]) => t.replace(a, b), convert(s)).trim();

/* ---------- 寫出來 ---------- */

const list = JSON.parse((await import('../src/motion/data/list.ts')).LIST_TEXT);
const theirs = new Map(read('exercises.json').map((x) => [x.slug, x]));
const zh = read('i18n/zh-CN.json').exercises;
const LEVEL = { beginner: 0, intermediate: 1, advanced: 2 };
const FORCE = { push: 0, pull: 1, hinge: 2, static: 3, other: 4 };
const guides = {};
const facts = {};
for (const { id } of list.clips) {
  const slug = SAME[id] ?? id;
  const x = theirs.get(slug);
  const t = zh[slug];
  if (!x || !t) throw new Error(`找不到 ${id}`);
  const also = [...new Set(t.aliases.map(say).filter((a) => /[一-鿿]/.test(a)))];
  facts[id] = [
    LEVEL[x.difficulty],
    FORCE[x.forceType] ?? 4,
    x.met ?? 0,
    x.mechanic === 'compound' ? 1 : 0,
    also.join(' '),
  ];
  if (!FACTS_ONLY.has(id)) guides[id] = [say(t.description), ...t.instructions.map(say)];
}
const save = (name, data) => {
  const lines = Object.entries(data).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`);
  fs.writeFileSync(new URL(name, out), `{\n${lines.join(',\n')}\n}\n`);
};
save('guides.json', guides);
save('facts.json', facts);
console.log(`說明 ${Object.keys(guides).length} 個，難度 ${Object.keys(facts).length} 個`);
