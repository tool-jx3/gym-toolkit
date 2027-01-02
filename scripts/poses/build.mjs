/**
 * 瑜珈、皮拉提斯、伸展、溫和活動、按摩放鬆的動作：姿勢（旁邊的 yoga.mjs 等幾個檔）→ src/motion/data/clips/85.bin 之後的幾包與 own.json。
 *   node scripts/poses/build.mjs
 * 跑完再用 scripts/thumbs.mjs 拍新動作的縮圖。
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import { deflateSync } from 'fflate';
import { Vector3 } from 'three';
import { createServer } from 'vite';
import { Figure } from './figure.mjs';
import { MASSAGE } from './massage.mjs';
import { GENTLE } from './physio.mjs';
import { PILATES } from './pilates.mjs';
import { STRETCHES } from './stretch.mjs';
import { YOGA } from './yoga.mjs';

const out = new URL('../../src/motion/data/', import.meta.url);
const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  logLevel: 'error',
});
const load = (f) => server.ssrLoadModule(`/motion/${f}.ts`);
const [library, { lay }, { bend }, { readSkin }] = await Promise.all(
  ['library', 'pose', 'skin', 'codec'].map(load),
);
const lib = { ...library, lay, bend };
const { joints, muscles: MUSCLES, regions: REGIONS } = library.LIST;
const FIRST = library.BASE_COUNT;
const PACK = 8;
/** 每秒存幾格 */
const RATE = 10;
const figures = new Map();
function figure(sex, rig) {
  const key = `${sex}-${rig}`;
  if (!figures.has(key))
    figures.set(
      key,
      new Figure(sex, lib, readSkin(fs.readFileSync(new URL(`body/${key}.bin`, out)))),
    );
  return figures.get(key);
}

/* ---------- 一格一格 ---------- */

const breath = (pose, t, period) => {
  /* 呼吸：胸口輕輕起伏 */
  const a = (Math.sin((t / period) * Math.PI * 2) * 0.9 * Math.PI) / 180;
  const q = pose.chest.clone();
  q.multiply(q.clone().set(Math.sin(-a / 2), 0, 0, Math.cos(a / 2)));
  return { ...pose, chest: q };
};
const LIMBS = [
  ['leg', ['shin', 'foot']],
  ['arm', ['fore0', 'fore1', 'fore2', 'grip']],
];
/** keys：[姿勢, 用幾秒到這個姿勢, 停幾秒]，最後回到第一個 */
function frames(fig, keys, id) {
  const spots = keys.map(([p], i) => {
    const t = fig.settle(p);
    fig.short.forEach((v, k) => {
      if (v > 3)
        console.log(id, fig.sex, `第 ${i + 1} 個姿勢`, k ? '右手' : '左手', '差', v.toFixed(0));
    });
    return t;
  });
  const plan = [];
  let at = 0;
  keys.forEach(([, , hold], i) => {
    plan.push({ from: at, to: at + hold, a: spots[i], b: spots[i] });
    at += hold;
    const next = (i + 1) % keys.length;
    const move = keys[next][1];
    plan.push({ from: at, to: at + move, a: spots[i], b: spots[next] });
    at += move;
  });
  const count = Math.round(at * RATE) + 1;
  const period = at / Math.max(1, Math.round(at / 4));
  const list = [];
  const gear = keys.map(([p]) => (p.parts ?? []).flat().map((v) => v * fig.size));
  for (let i = 0; i < count; i++) {
    const t = ((i / (count - 1)) * at) % at;
    const s = plan.find((v) => t >= v.from && t < v.to) ?? plan[0];
    const k = s.to > s.from ? (t - s.from) / (s.to - s.from) : 0;
    const e = k * k * (3 - 2 * k);
    const [g, h] = [s.a, s.b].map((v) => gear[spots.indexOf(v)]);
    const now = breath(fig.between(s.a, s.b, k), t, period);
    let loc = fig.local(now);
    /* 中途不要穿過地板 */
    for (let n = 0; n < 2 && k > 0 && s.a !== s.b; n++) {
      const pts = fig.points(loc);
      let moved = false;
      const sink = fig.low(pts, ['pelvis', 'chest', 'head', 'thighL', 'thighR']);
      if (sink < -0.4) {
        now.hip = now.hip.clone().add(new Vector3(0, -sink - 0.2, 0));
        moved = true;
      }
      for (const [limb, bones] of LIMBS)
        for (const side of ['L', 'R']) {
          const y = fig.low(
            pts,
            bones.map((b) => b + side),
          );
          if (y > -0.5) continue;
          now[limb][side] = {
            ...now[limb][side],
            at: now[limb][side].at.clone().add(new Vector3(0, -y, 0)),
          };
          moved = true;
        }
      if (!moved) break;
      loc = fig.local(now);
    }
    loc.parts = g.map((v, c) => v + (h[c] - v) * e);
    list.push(loc);
  }
  return { list, seconds: at };
}

/* ---------- 範圍與鏡頭 ---------- */

function bounds(fig, list, from, ends) {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  const dir = new Vector3(...from).normalize();
  const side = new Vector3(0, 1, 0).cross(dir).normalize();
  const up = dir.clone().cross(side);
  const p = new Vector3();
  const scan = (each) => {
    for (let i = 0; i < list.length; i += 4) {
      const pts = fig.points(list[i]);
      for (let k = 0; k < pts.length; k += 9) each(p.fromArray(pts, k));
    }
    /* 椅子、滾筒也要裝得下 */
    for (let k = 0; k < ends.length; k += 3) each(p.fromArray(ends, k));
  };
  scan(() => {
    p.toArray().forEach((v, c) => {
      lo[c] = Math.min(lo[c], v);
      hi[c] = Math.max(hi[c], v);
    });
  });
  const m = new Vector3(...lo.map((v, c) => (v + hi[c]) / 2));
  /* 近的地方看起來大：往鏡頭這邊凸多少也要算進去（鏡頭是 28 度、畫面約 3:2） */
  const tan = Math.tan((14 * Math.PI) / 180);
  const seen = [Infinity, -Infinity, Infinity, -Infinity];
  scan(() => {
    p.sub(m);
    const near = p.dot(dir);
    const [u, v] = [p.dot(side), p.dot(up)];
    seen[0] = Math.min(seen[0], u - near * tan * 1.5);
    seen[1] = Math.max(seen[1], u + near * tan * 1.5);
    seen[2] = Math.min(seen[2], v - near * tan);
    seen[3] = Math.max(seen[3], v + near * tan);
  });
  const at = m
    .clone()
    .addScaledVector(side, (seen[0] + seen[1]) / 2)
    .addScaledVector(up, (seen[2] + seen[3]) / 2);
  return {
    box: [lo, hi].map((v) => v.map((x) => r3(x / 100))),
    view: {
      at: at.toArray().map((x) => r3(x / 100)),
      from: dir.toArray().map(r3),
      h: r3(((seen[3] - seen[2]) * 1.12) / 100),
      w: r3(((seen[1] - seen[0]) * 1.12) / 100),
    },
  };
}
const r3 = (v) => Math.round(v * 1000) / 1000;

/* ---------- 寫成檔案（格式見 src/motion/codec.ts） ---------- */

function column(list) {
  const n = list.length;
  const bytes = new Uint8Array(n * 2);
  let last = 0;
  let step = 0;
  for (let i = 0; i < n; i++) {
    const d = list[i] - last;
    const e = (d - step) & 0xffff;
    last = list[i];
    step = i ? d : 0;
    bytes[i] = e & 255;
    bytes[n + i] = e >> 8;
  }
  return bytes;
}
function columns(list) {
  const cols = [];
  joints.forEach((name, j) => {
    let last = null;
    const turns = list.map(({ turn }) => {
      let q = [0, 1, 2, 3].map((c) => turn[j * 4 + c]);
      const same = last ? q.reduce((s, v, c) => s + v * last[c], 0) : q[3];
      if (same < 0) q = q.map((v) => -v);
      last = q;
      return q;
    });
    for (let c = 0; c < 4; c++) cols.push(turns.map((q) => Math.round(q[c] * 8192)));
    if (/^(pelvis|upper|grip)/.test(name))
      for (let c = 0; c < 3; c++)
        cols.push(list.map(({ move }) => Math.round(move[j * 3 + c] * 40)));
  });
  for (let c = 0; c < list[0].parts.length; c++)
    cols.push(list.map(({ parts }) => Math.round(parts[c] * 40)));
  return cols.map(column);
}
/** 圓柱、方塊、球：[樣子, 寬, 深, 顏色, ...兩端]，公分 → 公尺 */
const stick = ([shape, width, depth, color, ...ends], size) => [
  shape,
  r3((width * size) / 100),
  r3((depth * size) / 100),
  color,
  ...ends.map((v) => r3((v * size) / 100)),
];
function bundle(head, chunks) {
  const text = new TextEncoder().encode(JSON.stringify(head));
  const size = new Uint8Array(4);
  new DataView(size.buffer).setUint32(0, text.length, true);
  return deflateSync(Buffer.concat([size, text, ...chunks]), { level: 9 });
}
/** 錯誤的做法：把每個姿勢照寫的改一改（chest、head 是再加幾度） */
function spoil(keys, patch) {
  const add = (a = [], b = []) => [0, 1, 2, 3].map((i) => (a[i] ?? 0) + (b[i] ?? 0));
  return keys.map(([p, go, hold, soft]) => {
    /* soft＝這一格不用改（準備的姿勢） */
    if (soft) return [p, go, hold];
    const q = { ...p };
    for (const [k, v] of Object.entries(patch)) {
      if (k === 'chest' || k === 'head' || k === 'pelvis') q[k] = add(p[k], v);
      else if (k === 'hip') q.hip = add(p.hip, v).slice(0, 3);
      else q[k] = { ...p[k], ...v };
    }
    return [q, go, hold];
  });
}
function record(c, sex) {
  const rig = c.rig ?? 'palm-flat';
  const fig = figure(sex, rig);
  const good = frames(fig, c.keys, c.id);
  const forms = { good: good.list.length };
  const chunks = columns(good.list);
  /* 椅子、滾筒：fixed 不會動，moving 的位置寫在每個姿勢的 parts */
  const { fixed = [], moving = [] } = c.props ?? {};
  const around = fixed.flatMap((v) => v.slice(4)).map((v) => v * fig.size);
  const { box, view } = bounds(fig, good.list, c.view, around);
  const guides = {};
  for (const [id, , , patch] of c.wrong ?? []) {
    const bad = frames(fig, spoil(c.keys, patch), `${c.id}/${id}`).list;
    forms[id] = bad.length;
    chunks.push(...columns(bad));
    guides[id] = bounds(fig, bad, c.view, around).view;
  }
  return {
    bytes: bundle(
      {
        rig,
        forms,
        view,
        guides,
        box,
        ...(fixed.length && { fixed: fixed.map((v) => stick(v, fig.size)) }),
        ...(moving.length && { parts: moving.map((v) => stick(v, fig.size)) }),
      },
      chunks,
    ),
    seconds: good.seconds,
    list: good.list,
    fig,
  };
}
/** 縮圖用哪一刻：停最久的那個姿勢 */
function peakOf(c, seconds) {
  let at = 0;
  let best = [0, 0];
  c.keys.forEach(([, , hold, soft], i) => {
    if (!soft && hold > best[0]) best = [hold, at + hold / 2];
    at += hold + c.keys[(i + 1) % c.keys.length][1];
  });
  return r3((c.peak ?? best[1]) / seconds);
}

const all = [...YOGA, ...PILATES, ...STRETCHES, ...GENTLE, ...MASSAGE];
/* 算過的留在 node_modules/.cache：姿勢與算法沒改就不用再算；分幾個程序一起算 */
const cache = new URL('../../node_modules/.cache/poses/', import.meta.url);
fs.mkdirSync(cache, { recursive: true });
const code = ['figure.mjs', 'shape.mjs', 'build.mjs'].map((f) =>
  fs.readFileSync(new URL(f, import.meta.url)),
);
const fileOf = (c, sex) => {
  const h = createHash('sha1');
  for (const v of [...code, sex, JSON.stringify([c.keys, c.view, c.rig, c.wrong, c.props])])
    h.update(v);
  return new URL(`${c.id}-${sex}-${h.digest('hex').slice(0, 12)}`, cache);
};
const jobs = all.flatMap((c) => ['male', 'female'].map((sex) => [c, sex]));
const todo = jobs.filter(([c, sex]) => !fs.existsSync(fileOf(c, sex)));
const [flag, which] = process.argv.slice(2);
if (flag === '--part') {
  const [i, n] = which.split('/').map(Number);
  for (const [c, sex] of jobs.filter((_, k) => k % n === i)) {
    if (fs.existsSync(fileOf(c, sex))) continue;
    const r = record(c, sex);
    const low = lowest(r);
    if (low < -3) console.log(c.id, sex, '低於地板', low.toFixed(1));
    fs.writeFileSync(fileOf(c, sex), r.bytes);
  }
  await server.close();
  process.exit(0);
}
if (todo.length) {
  const n = Math.min(os.cpus().length, todo.length);
  const me = new URL(import.meta.url).pathname;
  const codes = await Promise.all(
    Array.from(
      { length: n },
      (_, i) =>
        new Promise((done) =>
          spawn(process.execPath, [me, '--part', `${i}/${n}`], { stdio: 'inherit' }).on(
            'exit',
            done,
          ),
        ),
    ),
  );
  if (codes.some(Boolean)) throw new Error('有的動作算不出來');
}
const secondsOf = (c) => c.keys.reduce((n, [, go, stay]) => n + go + stay, 0);
if (new Set(all.map((c) => c.id)).size !== all.length) throw new Error('編號重複');
const list = [];
let pack = [];
let size = 0;
for (const c of all) {
  const at = [];
  const seconds = secondsOf(c);
  for (const sex of ['male', 'female']) {
    const bytes = fs.readFileSync(fileOf(c, sex));
    at.push(size, bytes.length);
    pack.push(bytes);
    size += bytes.length;
  }
  const { keys, view, rig, props, ...texts } = c;
  list.push({
    ...texts,
    frames: Math.round(seconds * 30),
    peak: peakOf(c, seconds),
    muscles: c.muscles.map(([m, share]) => {
      const i = MUSCLES.indexOf(m);
      if (i < 0) throw new Error(`沒有這塊肌肉：${m}`);
      return [i, share];
    }),
    wrong: (c.wrong ?? []).map(([id, region, name]) => {
      const i = REGIONS.indexOf(region);
      if (i < 0) throw new Error(`沒有這個部位：${region}`);
      return [id, i, name];
    }),
    at,
  });
  if (list.length % PACK === 0) flush();
}
flush();
function flush() {
  if (!pack.length) return;
  const n = Math.floor((FIRST + list.length - 1) / PACK);
  fs.writeFileSync(new URL(`clips/${n}.bin`, out), Buffer.concat(pack));
  pack = [];
  size = 0;
}
/** 最低的地方（穿過地板是負的） */
function lowest(r) {
  let low = 0;
  for (let i = 0; i < r.list.length; i += 3)
    low = Math.min(low, r.fig.low(r.fig.points(r.list[i]), joints));
  return low;
}
fs.writeFileSync(
  new URL('own.json', out),
  `[\n${list.map((v) => JSON.stringify(v)).join(',\n')}\n]\n`,
);
await server.close();
console.log(list.length, '個動作');
