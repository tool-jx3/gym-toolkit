/**
 * 身體每個部位有多粗：沿著骨頭分段、繞一圈分格，記皮離軸多遠（站直時的座標，公分）。
 * 用來知道一個點是不是跑進別的部位裡面、要往哪裡推出來。figure.mjs 擺姿勢、check.mjs 檢查都用這一份。
 */
import { Quaternion, Vector3 } from 'three';

const SIDES = ['L', 'R'];
/** bones＝皮跟著哪些骨頭；from＝跟著哪根骨頭動，軸從它的關節往 to 的關節 */
export const PARTS = {
  pelvis: { bones: ['pelvis'], from: 'pelvis', to: 'chest' },
  chest: { bones: ['chest'], from: 'chest', to: 'head' },
  head: { bones: ['head'], from: 'head' },
  ...Object.fromEntries(
    SIDES.flatMap((s) => [
      [`thigh${s}`, { bones: [`thigh${s}`], from: `thigh${s}`, to: `shin${s}` }],
      [`shin${s}`, { bones: [`shin${s}`], from: `shin${s}`, to: `foot${s}` }],
      [`foot${s}`, { bones: [`foot${s}`], from: `foot${s}` }],
      [`upper${s}`, { bones: [`upper${s}`], from: `upper${s}`, to: `fore0${s}` }],
      [
        `fore${s}`,
        { bones: [`fore0${s}`, `fore1${s}`, `fore2${s}`], from: `fore1${s}`, to: `fore2${s}` },
      ],
      [`hand${s}`, { bones: [`grip${s}`], from: `grip${s}` }],
    ]),
  ),
};
export const NAMES = Object.keys(PARTS);
const [T, A] = [14, 20];

/** 貼在一起、本來就會擠的不算 */
function beside(a, b) {
  const set = new Set([a, b].map((v) => v.replace(/[LR]$/, '')));
  const has = (x, y) => set.has(x) && set.has(y);
  if (has('pelvis', 'chest') || has('chest', 'head') || has('chest', 'upper')) return true;
  if (has('pelvis', 'thigh') || has('pelvis', 'head')) return true;
  if (a.at(-1) !== b.at(-1) || !/[LR]$/.test(a)) return false;
  return has('thigh', 'shin') || has('shin', 'foot') || has('upper', 'fore') || has('fore', 'hand');
}
export const clashes = (a, b) => a !== b && !beside(a, b);

const d = new Vector3();
/** 每個部位：軸、粗細、皮上的幾個點 */
export function shapesOf(skin, pivots, joints) {
  const J = Object.fromEntries(joints.map((n, i) => [n, i]));
  const n = skin.rest.length / 3;
  const pulls = skin.bone.length / n;
  const of = new Map(NAMES.flatMap((p, i) => PARTS[p].bones.map((v) => [J[v], i])));
  const owner = Int8Array.from({ length: n }, (_, i) => {
    let best = 0;
    for (let k = 1; k < pulls; k++)
      if (skin.weight[i * pulls + k] > skin.weight[i * pulls + best]) best = k;
    return of.get(skin.bone[i * pulls + best]) ?? -1;
  });
  const shapes = {};
  NAMES.forEach((name, i) => {
    const { from, to } = PARTS[name];
    const pts = [];
    for (let k = 0; k < n; k++)
      if (owner[k] === i) pts.push(new Vector3().fromArray(skin.rest, k * 3));
    const mid = pts.reduce((a, p) => a.add(p), new Vector3()).divideScalar(pts.length);
    /* 腳、手、頭沒有下一個關節：軸通過正中間 */
    const axis = to
      ? pivots[J[to]].clone().sub(pivots[J[from]]).normalize()
      : name.startsWith('foot')
        ? new Vector3(0, 0, 1)
        : name === 'head'
          ? new Vector3(0, 1, 0)
          : mid.clone().sub(pivots[J[from.replace('grip', 'fore2')]]).normalize();
    const root = to ? pivots[J[from]].clone() : mid;
    /* 身體的骨頭在背後，軸放到中間 */
    if (name === 'pelvis' || name === 'chest') root.set(0, root.y, mid.z);
    const u = Math.abs(axis.x) < 0.9 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0);
    u.addScaledVector(axis, -u.dot(axis)).normalize();
    const v = axis.clone().cross(u);
    const all = pts.map((p) => {
      d.copy(p).sub(root);
      const [x, y] = [d.dot(u), d.dot(v)];
      return [d.dot(axis), Math.hypot(x, y), Math.atan2(y, x)];
    });
    const lo = Math.min(...all.map((q) => q[0]));
    const hi = Math.max(...all.map((q) => q[0]));
    const s = { name, root, axis, u, v, lo, hi, wide: new Float32Array(T * A), most: 0 };
    const cnt = new Float32Array(T * A);
    for (const [t, r, a] of all) {
      const c = cellOf(s, t, a);
      s.wide[c] += r;
      cnt[c]++;
    }
    cnt.forEach((c, k) => {
      if (c) s.wide[k] /= c;
      s.most = Math.max(s.most, s.wide[k]);
    });
    const step = Math.max(1, Math.floor(pts.length / 90));
    s.skin = pts.filter((_, k) => k % step === 0);
    shapes[name] = s;
  });
  return { shapes, owner };
}
const cellOf = (s, t, a) =>
  Math.min(T - 1, Math.floor(((t - s.lo) / (s.hi - s.lo)) * T)) * A +
  (Math.floor(((a + Math.PI) / (2 * Math.PI)) * A) % A);

/** 這個點（站直時的座標）在裡面多深；out＝往哪裡出來。在外面是負的（離皮多遠），離很遠是 -99 */
export function depthIn(s, p, out) {
  d.copy(p).sub(s.root);
  const t = d.dot(s.axis);
  if (t <= s.lo || t >= s.hi) return -99;
  const [x, y] = [d.dot(s.u), d.dot(s.v)];
  const r = Math.hypot(x, y);
  if (r > s.most + 12) return -99;
  const deep = s.wide[cellOf(s, t, Math.atan2(y, x))] - r;
  const end = Math.min(t - s.lo, s.hi - t);
  if (out)
    out
      .copy(s.u)
      .multiplyScalar(x / (r || 1))
      .addScaledVector(s.v, y / (r || 1));
  return deep > 0 ? Math.min(deep, end) : deep;
}

/** 放好的部位：站直的點 → 現在的位置（手的座標已經換好） */
export class Placed {
  constructor(shape, q, at, pivot) {
    this.shape = shape;
    this.q = q;
    this.back = q.clone().invert();
    this.at = at;
    this.pivot = pivot;
  }
  world(p, to = new Vector3()) {
    return to.copy(p).sub(this.pivot).applyQuaternion(this.q).add(this.at);
  }
  /** 世界的點在這個部位裡面多深 */
  depth(p, out) {
    probe.copy(p).sub(this.at).applyQuaternion(this.back).add(this.pivot);
    const deep = depthIn(this.shape, probe, out);
    if (out && deep > -99) out.applyQuaternion(this.q);
    return deep;
  }
  /** 中心離得夠遠就不用一點一點算 */
  get middle() {
    const s = this.shape;
    this.mid ??= this.world(s.root.clone().addScaledVector(s.axis, (s.lo + s.hi) / 2));
    return this.mid;
  }
  get size() {
    return (this.shape.hi - this.shape.lo) / 2 + this.shape.most;
  }
}
const probe = new Vector3();
const spot = new Vector3();
const way = new Vector3();
/** a 的皮插進 b 最深的地方：{ deep, out }；沒碰到 deep ≤ 0 */
export function clash(a, b) {
  const best = { deep: -99, out: new Vector3() };
  if (a.middle.distanceTo(b.middle) > a.size + b.size) return best;
  for (const p of a.shape.skin) {
    const deep = b.depth(a.world(p, spot), way);
    if (deep > best.deep) {
      best.deep = deep;
      best.out.copy(way);
    }
  }
  return best;
}
/** 骨架排好的姿勢（motion/pose 的 lay）→ 每個部位 */
export function placeAll(shapes, skin, pose, joints) {
  const out = {};
  for (const name of NAMES) {
    const j = joints.indexOf(PARTS[name].from);
    const grip = skin.grips.find((g) => g.joint === j);
    let q = pose.q[j].clone();
    let at = pose.p[j].clone();
    if (grip) {
      q = q.multiply(new Quaternion(...grip.q).invert());
      at = at.sub(new Vector3(...grip.p).applyQuaternion(q));
    }
    out[name] = new Placed(shapes[name], q, at, new Vector3());
  }
  return out;
}

/* ---------- 關節 ---------- */

const DEG = 180 / Math.PI;
const DOWN = new Vector3(0, -1, 0);
/** 繞著 axis 扭了幾度（-180～180） */
export function twistOf(q, axis) {
  const t = 2 * Math.atan2(axis.x * q.x + axis.y * q.y + axis.z * q.z, q.w) * DEG;
  return ((t + 540) % 360) - 180;
}
/** 大腿相對骨盆：先往前抬、再往旁邊開，剩下的是轉。往外轉是正的 */
export function hipOf(q, side) {
  const k = side === 'L' ? 1 : -1;
  const to = DOWN.clone().applyQuaternion(q);
  const lift = Math.atan2(to.z, -to.y);
  const open = Math.asin(Math.max(-1, Math.min(1, to.x)));
  const base = new Quaternion()
    .setFromAxisAngle(new Vector3(1, 0, 0), -lift)
    .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), open));
  return {
    lift: lift * DEG,
    open: k * open * DEG,
    turn: -k * twistOf(base.invert().multiply(q), DOWN),
  };
}
/** 腳相對小腿：up＝腳尖往上，yaw＝腳尖往旁邊，roll＝腳底翻起來 */
export function ankleOf(q) {
  const toe = new Vector3(0, 0, 1).applyQuaternion(q);
  return {
    up: Math.asin(Math.max(-1, Math.min(1, toe.y))) * DEG,
    yaw: Math.atan2(toe.x, Math.hypot(toe.y, toe.z)) * DEG,
    roll: Math.asin(Math.max(-1, Math.min(1, new Vector3(1, 0, 0).applyQuaternion(q).y))) * DEG,
  };
}
