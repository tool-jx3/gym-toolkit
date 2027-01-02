/**
 * 檢查姿勢（不會改檔案）：手腳有沒有插進別的部位、關節有沒有轉過頭、躺著的時候頭有沒有浮著。
 *   node scripts/poses/check.mjs            本站自己擺的，只列超過的
 *   node scripts/poses/check.mjs --all      連原作的 680 個，列出多少算正常（約一分半）
 *   node scripts/poses/check.mjs <編號>…    這幾個動作的每一項
 * 數字是公分與度，括號裡是一輪的第幾成。
 */
import fs from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { createServer } from 'vite';
import { ankleOf, clash, clashes, hipOf, NAMES, placeAll, shapesOf, twistOf } from './shape.mjs';

/** 超過就列出來，拍出來看一下；看過 115 個之後定的，再大就真的怪了 */
const LIMIT = {
  插: 7,
  大腿往外轉: 92,
  大腿往內轉: 60,
  腳踝歪: 38,
  手腕彎: 100,
  前臂扭: 152,
  手肘彎: 158,
  膝蓋彎: 160,
  脖子: 76,
  躺著頭離地: 6,
};
const data = new URL('../../src/motion/data/', import.meta.url);
const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  logLevel: 'error',
});
const load = (f) => server.ssrLoadModule(`/motion/${f}.ts`);
const [
  { LIST, BASE_COUNT, FRAME, PIVOTS, packOf, takeIn },
  { lay, sample },
  { bend },
  { readSkin },
] = await Promise.all(['library', 'pose', 'skin', 'codec'].map(load));
const J = Object.fromEntries(FRAME.joints.map((n, i) => [n, i]));
const DEG = 180 / Math.PI;
const PAIRS = NAMES.flatMap((a) => NAMES.filter((b) => clashes(a, b)).map((b) => [a, b]));

const bodies = new Map();
function bodyOf(sex, rig) {
  const key = `${sex}-${rig}`;
  if (!bodies.has(key)) {
    const skin = readSkin(fs.readFileSync(new URL(`body/${key}.bin`, data)));
    bodies.set(key, {
      skin,
      ...shapesOf(skin, PIVOTS[sex], FRAME.joints),
      out: new Float32Array(skin.rest.length),
    });
  }
  return bodies.get(key);
}
const turned = (q) => 2 * Math.acos(Math.min(1, Math.abs(q.w))) * DEG;
function angles(sex, skin, pose) {
  const pivots = PIVOTS[sex];
  const rel = (a, b) => pose.q[J[a]].clone().invert().multiply(pose.q[J[b]]);
  const dir = (a, b) => pivots[J[b]].clone().sub(pivots[J[a]]).normalize();
  const bent = (a, b, c) => {
    const [u, v] = [dir(a, b), dir(b, c)];
    return u.angleTo(v.applyQuaternion(rel(a, b))) * DEG;
  };
  const list = [['脖子', turned(rel('chest', 'head'))]];
  for (const s of ['L', 'R']) {
    const hip = hipOf(rel('pelvis', `thigh${s}`), s);
    const foot = ankleOf(rel(`shin${s}`, `foot${s}`));
    const grip = skin.grips.find((g) => g.joint === J[`grip${s}`]);
    const fore = dir(`fore0${s}`, `fore2${s}`);
    list.push(
      [`大腿往外轉${s}`, hip.turn],
      [`大腿往內轉${s}`, -hip.turn],
      [`膝蓋彎${s}`, bent(`thigh${s}`, `shin${s}`, `foot${s}`)],
      [`腳踝歪${s}`, Math.max(Math.abs(foot.yaw), Math.abs(foot.roll))],
      [`手肘彎${s}`, bent(`upper${s}`, `fore0${s}`, `fore2${s}`)],
      [`前臂扭${s}`, Math.abs(twistOf(rel(`fore0${s}`, `fore2${s}`), fore))],
      [
        `手腕彎${s}`,
        grip
          ? turned(rel(`fore2${s}`, `grip${s}`).multiply(new Quaternion(...grip.q).invert()))
          : 0,
      ],
    );
  }
  return list;
}

const args = process.argv.slice(2);
const all = args[0] === '--all';
const only = all ? [] : args;
const files = new Map();
const results = [];
for (const [i, c] of LIST.clips.entries()) {
  if (only.length ? !only.includes(c.id) : !all && i < BASE_COUNT) continue;
  const f = packOf(i);
  if (!files.has(f)) files.set(f, new Uint8Array(fs.readFileSync(new URL(f, data))));
  for (const sex of ['male', 'female']) {
    const take = takeIn(files.get(f), i, sex);
    const body = bodyOf(sex, take.rig);
    const most = {};
    for (const phase of [c.peak, 0, 0.2, 0.4, 0.6, 0.8]) {
      const note = (k, v) => {
        if (v > (most[k]?.[0] ?? 0)) most[k] = [v, phase];
      };
      const pose = lay(sample(take.forms.good, phase), FRAME, PIVOTS[sex]);
      const parts = placeAll(body.shapes, body.skin, pose, FRAME.joints);
      /* 彎到底的時候肚子本來就會壓在大腿上 */
      for (const [a, b] of PAIRS)
        note(
          `插 ${[a, b].sort().join('-')}`,
          clash(parts[a], parts[b]).deep -
            ([a, b].includes('chest') && /thigh/.test(a + b) ? 4 : 0),
        );
      for (const [k, v] of angles(sex, body.skin, pose)) note(k, v);
      if (new Vector3(0, 0, -1).applyQuaternion(pose.q[J.chest]).y > -0.93) continue;
      bend(body.skin, pose, FRAME.joints, body.out);
      let low = Infinity;
      const head = NAMES.indexOf('head');
      for (let k = 0; k < body.owner.length; k++)
        if (body.owner[k] === head) low = Math.min(low, body.out[k * 3 + 1]);
      if (low < 25) note('躺著頭離地', low);
    }
    results.push({ id: c.id, own: i >= BASE_COUNT, sex, most });
  }
}
await server.close();
const kindOf = (k) => (k.startsWith('插') ? '插' : k.replace(/[LR]$/, ''));
if (all)
  for (const key of Object.keys(LIMIT)) {
    const list = results
      .filter((r) => !r.own)
      .map((r) => [
        Math.max(
          0,
          ...Object.entries(r.most)
            .filter(([k]) => kindOf(k) === key)
            .map(([, v]) => v[0]),
        ),
        r.id,
      ])
      .sort((a, b) => a[0] - b[0]);
    const q = (x) => list[Math.floor(x * (list.length - 1))][0].toFixed(0);
    console.log(
      `${key}：原作一半在 ${q(0.5)} 以內、九成 ${q(0.9)}、98% ${q(0.98)}；最大`,
      [...new Set(list.slice(-16).map((v) => `${v[1]} ${v[0].toFixed(0)}`))].reverse().join('、'),
    );
  }
let bad = 0;
for (const r of results) {
  if (all && !r.own) continue;
  const list = Object.entries(r.most)
    .filter(([k, [v]]) => (only.length ? v > LIMIT[kindOf(k)] * 0.6 : v > LIMIT[kindOf(k)]))
    .sort((a, b) => b[1][0] / LIMIT[kindOf(b[0])] - a[1][0] / LIMIT[kindOf(a[0])]);
  if (!list.length) continue;
  bad++;
  console.log(
    `${r.id} ${r.sex}：${list.map(([k, [v, at]]) => `${k} ${v.toFixed(0)}（${at.toFixed(2)}）`).join('、')}`,
  );
}
console.log(`${results.length} 個裡有 ${bad} 個要看一下`);
