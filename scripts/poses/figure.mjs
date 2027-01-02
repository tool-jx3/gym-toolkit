/**
 * 把「腳踩哪裡、手碰哪裡、身體怎麼彎」算成每個關節的旋轉（瑜珈、皮拉提斯、伸展用；動作寫在旁邊幾個檔）。
 * 座標：公分，地板是 0，人站著時臉朝 +z、左手在 +x；寫的是男生的大小，女生照身高比例縮。
 */
import { Matrix4, Quaternion, Vector3 } from 'three';

const RAD = Math.PI / 180;
const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);
const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
const vec = (a) => V(a[0], a[1], a[2]);
const about = (axis, deg) => new Quaternion().setFromAxisAngle(axis, deg * RAD);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** 去掉沿著 axis 的部分 */
const across = (v, axis) => v.clone().addScaledVector(axis, -v.dot(axis));
/** 兩個方向定出一組軸：y＝第一個，z＝第二個拉垂直之後 */
function axes(y, z) {
  const a = y.clone().normalize();
  const b = across(z, a);
  if (b.lengthSq() < 1e-8) b.copy(across(Math.abs(a.x) < 0.9 ? X : Z, a));
  b.normalize();
  return new Quaternion().setFromRotationMatrix(
    new Matrix4().makeBasis(V().crossVectors(a, b), a, b),
  );
}
/** 從 (y0, z0) 轉到 (y1, z1) */
const turnTo = (y0, z0, y1, z1) => axes(y1, z1).multiply(axes(y0, z0).invert());
/** 身體的角度：往前彎、往自己的左邊轉、往左邊側彎、沿著身體長軸滾（都是度） */
const lean = ([fwd = 0, turn = 0, side = 0, spin = 0] = []) =>
  about(Y, turn).multiply(about(X, fwd)).multiply(about(Z, -side)).multiply(about(Y, spin));
const ease = (t) => t * t * (3 - 2 * t);

const PALM = 9;
const WRIST = { male: [0.212, 0.52, -0.004], female: [0.184, 0.541, 0] };
const HEIGHT = { male: 182, female: 171 };

/** 姿勢裡的角度（沒寫的用這個） */
export const STAND = {
  hip: [0, 95.5, 0],
  pelvis: [0],
  chest: [0],
  head: [0],
  legL: { at: [13, 0], foot: 'flat' },
  legR: { at: [-13, 0], foot: 'flat' },
  armL: { dir: [0.16, -1, 0.05], bend: 8 },
  armR: { dir: [-0.16, -1, 0.05], bend: 8 },
};

/** 左右相反的同一個姿勢 */
export function mirror(pose) {
  const flip = (v) => (v.length === 2 ? [-v[0], v[1]] : [-v[0], v[1], v[2]]);
  const turn = ([a = 0, b = 0, c = 0, d = 0] = []) => [a, -b, -c, -d];
  const swap = (s) => s.replace(/[LR]$/, (c) => (c === 'L' ? 'R' : 'L'));
  const limb = (l) => {
    const out = { ...l };
    for (const k of ['at', 'dir', 'pole', 'f', 'palm', 'off', 'toe']) if (l[k]) out[k] = flip(l[k]);
    if (l.on) out.on = swap(l.on);
    if (Array.isArray(l.foot)) out.foot = l.foot.map(flip);
    return out;
  };
  const p = { ...pose, hip: flip(pose.hip) };
  for (const k of ['pelvis', 'chest', 'head']) p[k] = turn(pose[k]);
  for (const k of ['leg', 'arm'])
    for (const s of ['L', 'R']) p[k + s] = limb(pose[k + (s === 'L' ? 'R' : 'L')]);
  return p;
}

/** 整個人往前後左右搬 */
export function shift(pose, x, z) {
  const move = (v) => (v.length === 2 ? [v[0] + x, v[1] + z] : [v[0] + x, v[1], v[2] + z]);
  const p = { ...pose, hip: move(pose.hip) };
  for (const k of ['legL', 'legR', 'armL', 'armR'])
    if (pose[k].at) p[k] = { ...pose[k], at: move(pose[k].at) };
  return p;
}

export class Figure {
  /** lib＝網站自己的程式（motion/library、pose、skin） */
  constructor(sex, lib, skin) {
    this.sex = sex;
    this.lib = lib;
    this.skin = skin;
    this.pivots = lib.PIVOTS[sex];
    this.J = Object.fromEntries(lib.FRAME.joints.map((n, i) => [n, i]));
    this.size = (this.at('thighL').y - this.at('footL').y) / 87;
    this.out = new Float32Array(skin.rest.length);
    this.main = this.mainBones();
    this.waist = this.at('thighL').clone().add(this.at('thighR')).multiplyScalar(0.5);
    this.arms = Object.fromEntries(['L', 'R'].map((s) => [s, this.armRest(s)]));
    this.legs = Object.fromEntries(['L', 'R'].map((s) => [s, this.legRest(s)]));
  }
  at(name) {
    return this.pivots[this.J[name]];
  }
  mainBones() {
    const { bone, weight, rest } = this.skin;
    const n = rest.length / 3;
    const pulls = bone.length / n;
    return Uint8Array.from({ length: n }, (_, i) => {
      let best = 0;
      for (let k = 1; k < pulls; k++)
        if (weight[i * pulls + k] > weight[i * pulls + best]) best = k;
      return bone[i * pulls + best];
    });
  }
  armRest(s) {
    const grip = this.skin.grips.find((g) => g.joint === this.J[`grip${s}`]);
    const k = s === 'L' ? 1 : -1;
    const [x, y, z] = WRIST[this.sex];
    const wrist = V(k * x, y, z).multiplyScalar(HEIGHT[this.sex]);
    const S = this.at(`upper${s}`);
    const E = this.at(`fore0${s}`);
    const u = E.clone().sub(S);
    const w = wrist.clone().sub(E);
    const q = new Quaternion(...grip.q);
    return {
      k,
      S,
      E,
      wrist,
      l1: u.length(),
      l2: w.length(),
      u: u.normalize(),
      w: w.normalize(),
      q,
    };
  }
  legRest(s) {
    const H = this.at(`thigh${s}`);
    const K = this.at(`shin${s}`);
    const A = this.at(`foot${s}`);
    const u = K.clone().sub(H);
    const w = A.clone().sub(K);
    return {
      k: s === 'L' ? 1 : -1,
      H,
      K,
      A,
      l1: u.length(),
      l2: w.length(),
      u: u.normalize(),
      w: w.normalize(),
    };
  }

  /** 兩段骨頭：從 from 到 to，中間的關節往 pole 那邊凸；回傳兩段的方向 */
  two(from, to, l1, l2, pole) {
    const d = to.clone().sub(from);
    const far = clamp(d.length(), Math.abs(l1 - l2) + 0.5, l1 + l2 - 0.02);
    const dir = d.normalize();
    const p = across(pole, dir);
    if (p.lengthSq() < 1e-6) p.copy(across(Math.abs(dir.y) < 0.9 ? Y : Z, dir));
    p.normalize();
    const cos = clamp((l1 * l1 + far * far - l2 * l2) / (2 * l1 * far), -1, 1);
    const a = dir
      .clone()
      .multiplyScalar(cos)
      .addScaledVector(p, Math.sqrt(1 - cos * cos));
    const mid = from.clone().addScaledVector(a, l1);
    const end = from.clone().addScaledVector(dir, far);
    return { a, b: end.clone().sub(mid).normalize(), mid, end, pole: p };
  }
  reach(l1, l2, bend) {
    return Math.sqrt(l1 * l1 + l2 * l2 + 2 * l1 * l2 * Math.cos(bend * RAD));
  }

  /* ---------- 一個姿勢 ---------- */

  /** 姿勢 → 世界座標的目標（腳踝、手心、膝蓋與手肘凸的方向） */
  aim(pose, lift = {}) {
    const s = this.size;
    const spine = this.spine(pose, lift.hip ?? 0);
    const t = { ...spine, leg: {}, arm: {} };
    for (const side of ['L', 'R'])
      t.leg[side] = this.aimLeg(pose[`leg${side}`], side, spine, lift[`leg${side}`] ?? 0, s);
    const feet = Object.fromEntries(
      ['L', 'R'].map((side) => [side, this.leg(side, t, t.leg[side])]),
    );
    for (const side of ['L', 'R'])
      t.arm[side] = this.aimArm(pose[`arm${side}`], side, t, feet, lift[`arm${side}`] ?? 0, s);
    return t;
  }
  spine(pose, up) {
    const q = lean(pose.pelvis);
    const hip = vec(pose.hip)
      .multiplyScalar(this.size)
      .add(V(0, up, 0));
    return { hip, pelvis: q, chest: lean(pose.chest), head: lean(pose.head) };
  }
  hipAt(t, side) {
    const { H } = this.legs[side];
    return H.clone().sub(this.waist).applyQuaternion(t.pelvis).add(t.hip);
  }
  chestQ = (t) => t.pelvis.clone().multiply(t.chest);
  inChest(t, p) {
    const c = this.at('chest');
    return p
      .clone()
      .sub(c)
      .applyQuaternion(this.chestQ(t))
      .add(c.clone().sub(this.waist).applyQuaternion(t.pelvis))
      .add(t.hip);
  }
  aimLeg(l, side, t, up, s) {
    const r = this.legs[side];
    const hip = this.hipAt(t, side);
    let at;
    if (l.at) {
      at = l.at.length === 2 ? V(l.at[0] * s, r.A.y, l.at[1] * s) : vec(l.at).multiplyScalar(s);
    } else
      at = hip.clone().addScaledVector(vec(l.dir).normalize(), this.reach(r.l1, r.l2, l.bend ?? 4));
    at.y += up;
    const dir = at.clone().sub(hip).normalize();
    const pole = l.pole
      ? vec(l.pole)
      : Z.clone()
          .applyQuaternion(t.pelvis)
          .applyQuaternion(
            new Quaternion().setFromUnitVectors(V(0, -1, 0).applyQuaternion(t.pelvis), dir),
          )
          .applyAxisAngle(dir, -r.k * (l.out ?? 0) * RAD);
    const foot = l.foot ?? 20;
    const toe = l.toe ? V(l.toe[0], 0, l.toe[1]) : pole.clone().setY(0);
    /* [腳尖朝哪, 腳背朝哪] 直接指定 */
    const flat =
      foot === 'flat'
        ? axes(Y, toe)
        : Array.isArray(foot)
          ? axes(vec(foot[1]), vec(foot[0]))
          : null;
    return { at, pole: across(pole, dir).normalize(), flat, foot };
  }
  leg(side, t, l) {
    const r = this.legs[side];
    const hip = this.hipAt(t, side);
    const two = this.two(hip, l.at, r.l1, r.l2, l.pole);
    /* 膝蓋的軸：站直時往 +x；彎起來小腿往後 */
    const hinge = V().crossVectors(two.a, two.pole.clone().negate()).normalize();
    const rest = V()
      .crossVectors(r.u, V(0, 0, -1))
      .normalize();
    const thigh = turnTo(r.u, rest, two.a, hinge);
    const shin = turnTo(r.w, rest, two.b, hinge);
    const foot =
      l.footQ?.clone() ?? l.flat?.clone() ?? shin.clone().multiply(about(X, Number(l.foot)));
    return { hip, knee: two.mid, ankle: two.end, thigh, shin, foot, pole: two.pole };
  }
  shoulder(t, side, toward) {
    const { S, k } = this.arms[side];
    /* 手往上舉，肩膀跟著抬；往前伸，肩膀跟著往前 */
    const q = this.chestQ(t).invert();
    const d = toward.clone().sub(this.inChest(t, S)).normalize().applyQuaternion(q);
    const up = Math.max(0, d.y);
    const move = V(-k * 2 * up, 4 * up, 2 * Math.max(0, d.z));
    return { move, at: this.inChest(t, S.clone().add(move)) };
  }
  aimArm(a, side, t, feet, up, s) {
    const r = this.arms[side];
    const chest = this.chestQ(t);
    const root = this.inChest(t, r.S);
    let at;
    if (a.on) {
      const leg = feet[a.on.at(-1)];
      const name = a.on.slice(0, -1);
      const toe = V(0, -5, 12).applyQuaternion(leg.foot).add(leg.ankle);
      const spot = {
        ankle: leg.ankle,
        knee: leg.knee,
        toe,
        heel: V(0, -5, -4).applyQuaternion(leg.foot).add(leg.ankle),
        thigh: leg.hip.clone().lerp(leg.knee, 0.55),
        shin: leg.knee.clone().lerp(leg.ankle, 0.5),
      }[name];
      at = spot.clone().add(vec(a.off ?? [0, 0, 0]).multiplyScalar(s));
    } else if (a.at) at = vec(a.at).multiplyScalar(s);
    else
      at = root
        .clone()
        .addScaledVector(vec(a.dir).normalize(), this.reach(r.l1, r.l2 + PALM * s, a.bend ?? 4));
    at.y += up;
    const sh = this.shoulder(t, side, at);
    const dir = at.clone().sub(sh.at).normalize();
    const given = a.f && a.palm;
    const hand = given ? axes(vec(a.f), vec(a.palm).negate()) : null;
    /* 手肘平常往哪裡凸：從手垂著轉過去；舉高時往外、往前 */
    const d = dir.clone().applyQuaternion(chest.clone().invert());
    const swing = V(0, 0, -1).applyQuaternion(new Quaternion().setFromUnitVectors(r.u, d));
    const high = ease(clamp((d.y - 0.1) / 0.8, 0, 1));
    const usual = across(swing.multiplyScalar(1 - high).addScaledVector(V(r.k, 0, 0.45), high), d)
      .normalize()
      .applyQuaternion(chest);
    const base = {
      at,
      root: sh,
      hand,
      palm: a.palm && !given ? vec(a.palm) : null,
      pron: a.pron ?? 65,
    };
    if (a.pole)
      return this.fixHand(side, t, { ...base, pole: across(vec(a.pole), dir).normalize() });
    /* 轉一圈手肘，挑手腕與前臂最不扭的 */
    let best = null;
    for (let deg = -110; deg <= 110; deg += 10) {
      const pole = usual.clone().applyAxisAngle(dir, deg * RAD);
      const one = this.arm(side, t, { ...base, pole });
      /* 手肘不要跑到身體裡面 */
      const e = one.mid.clone().sub(sh.at).applyQuaternion(chest.clone().invert());
      const into = Math.max(0, -e.x * r.k - 2) * (e.z < 12 && e.y < 10 ? 1 : 0);
      const cost =
        (into / 4) ** 2 +
        (one.bent / 55) ** 2 +
        ((one.twist - 65) / 70) ** 2 +
        (deg / (given || base.palm ? 60 : 20)) ** 2;
      if (!best || cost < best.cost) best = { cost, pole };
    }
    return this.fixHand(side, t, { ...base, pole: best.pole });
  }
  /** 記下手掌現在的方向，之後手撐著不動時用 */
  fixHand(side, t, a) {
    return { ...a, hand: this.arm(side, t, a).grip };
  }
  arm(side, t, a) {
    const r = this.arms[side];
    const s = this.size;
    const { move, at: S } = this.shoulder(t, side, a.at);
    const wrist = a.hand
      ? a.at.clone().addScaledVector(Y.clone().applyQuaternion(a.hand), -PALM)
      : a.at;
    const two = this.two(S, wrist, r.l1, a.hand ? r.l2 : r.l2 + PALM * s, a.pole);
    const hinge = V().crossVectors(two.a, two.pole.clone().negate()).normalize();
    const rest = V().crossVectors(r.u, Z).normalize();
    const upper = turnTo(r.u, rest, two.a, hinge);
    const fore = turnTo(r.w, rest, two.b, hinge);
    const axis = r.w;
    const pronate = (deg) => new Quaternion().setFromAxisAngle(axis, -r.k * deg * RAD);
    let grip = a.hand?.clone();
    if (!grip) {
      const y = two.b;
      grip = a.palm
        ? axes(y, a.palm.clone().negate())
        : fore.clone().multiply(pronate(a.pron)).multiply(r.q);
    }
    /* 手要轉多少，分給前臂的三段；剩下的是手腕彎 */
    const rel = fore.clone().invert().multiply(grip).multiply(r.q.clone().invert());
    const along = axis.dot(V(rel.x, rel.y, rel.z));
    let twist = (2 * Math.atan2(along, rel.w)) / RAD;
    twist = -r.k * (((twist + 540) % 360) - 180);
    if (twist < -110) twist += 360;
    const swing = rel.clone().multiply(pronate(twist).invert());
    const bent = (2 * Math.acos(clamp(Math.abs(swing.w), 0, 1))) / RAD;
    const palm = a.hand ? a.at.clone().add(two.end.clone().sub(wrist)) : two.end;
    return {
      S,
      move,
      upper,
      fore0: fore.clone().multiply(pronate(twist * 0.12)),
      fore1: fore.clone().multiply(pronate(twist * 0.55)),
      fore2: fore.clone().multiply(pronate(twist)),
      grip,
      palm,
      mid: two.mid,
      pole: two.pole,
      twist,
      bent,
    };
  }

  /* ---------- 目標 → 關節 ---------- */

  /** 每個關節相對父關節的旋轉與位移（和動作檔一樣） */
  local(t) {
    const { J } = this;
    const q = [];
    q[J.pelvis] = t.pelvis;
    q[J.chest] = this.chestQ(t);
    q[J.head] = q[J.chest].clone().multiply(t.head);
    const move = new Float32Array(19 * 3);
    t.hip.clone().sub(this.waist.clone().applyQuaternion(t.pelvis)).toArray(move, 0);
    const grips = {};
    for (const s of ['L', 'R']) {
      const l = this.leg(s, t, t.leg[s]);
      [q[J[`thigh${s}`]], q[J[`shin${s}`]], q[J[`foot${s}`]]] = [l.thigh, l.shin, l.foot];
      const a = this.arm(s, t, t.arm[s]);
      q[J[`upper${s}`]] = a.upper;
      for (const k of [0, 1, 2]) q[J[`fore${k}${s}`]] = a[`fore${k}`];
      q[J[`grip${s}`]] = a.grip;
      a.move.toArray(move, J[`upper${s}`] * 3);
      grips[s] = a.palm;
    }
    const turn = new Float32Array(19 * 4);
    this.lib.FRAME.parents.forEach((p, j) => {
      const own = p < 0 ? q[j] : q[p].clone().invert().multiply(q[j]);
      own.normalize().toArray(turn, j * 4);
    });
    const loc = { turn, move, bar: null, parts: null, rigid: null };
    /* 手心在前臂的座標裡的位置 */
    const pose = this.lib.lay(loc, this.lib.FRAME, this.pivots);
    for (const s of ['L', 'R']) {
      const f = J[`fore2${s}`];
      grips[s]
        .clone()
        .sub(pose.p[f])
        .applyQuaternion(pose.q[f].clone().invert())
        .toArray(move, J[`grip${s}`] * 3);
    }
    return loc;
  }
  /** 皮上每一點（公分） */
  points(loc) {
    const pose = this.lib.lay(loc, this.lib.FRAME, this.pivots);
    this.lib.bend(this.skin, pose, this.lib.FRAME.joints, this.out);
    return this.out;
  }
  /** 一組骨頭的皮最低到哪裡 */
  low(points, bones) {
    const set = new Set(bones.map((b) => this.J[b]));
    let y = Infinity;
    for (let i = 0; i < this.main.length; i++)
      if (set.has(this.main[i])) y = Math.min(y, points[i * 3 + 1]);
    return y;
  }
  /** 貼好地板的姿勢：sit＝屁股或身體貼地（seat＝坐在多高的椅子上）；手腳寫 floor 的貼地 */
  settle(pose) {
    const lift = {};
    const body = ['pelvis', 'chest', 'head', 'thighL', 'thighR'];
    const limbs = ['legL', 'legR', 'armL', 'armR'].filter((k) => pose[k].floor);
    const bonesOf = (k) =>
      k.startsWith('leg')
        ? [`shin${k.at(-1)}`, `foot${k.at(-1)}`]
        : [`fore0${k.at(-1)}`, `fore1${k.at(-1)}`, `fore2${k.at(-1)}`, `grip${k.at(-1)}`];
    for (let i = 0; i < 6 && (pose.sit || limbs.length); i++) {
      const pts = this.points(this.local(this.aim(pose, lift)));
      if (pose.sit) {
        const over = this.low(pts, body) - (pose.seat ?? 0) * this.size;
        lift.hip = (lift.hip ?? 0) - over * 0.95 - 0.02;
      }
      for (const k of limbs) lift[k] = (lift[k] ?? 0) - this.low(pts, bonesOf(k)) * 0.9;
    }
    return this.aim(pose, lift);
  }

  /* ---------- 一個姿勢到下一個 ---------- */

  between(a, b, k) {
    if (k <= 0) return a;
    if (k >= 1) return b;
    const e = ease(k);
    const t = {
      hip: a.hip.clone().lerp(b.hip, e),
      pelvis: a.pelvis.clone().slerp(b.pelvis, e),
      chest: a.chest.clone().slerp(b.chest, e),
      head: a.head.clone().slerp(b.head, e),
      leg: {},
      arm: {},
    };
    for (const s of ['L', 'R']) {
      t.leg[s] = this.legBetween(s, a, b, t, e);
      t.arm[s] = this.armBetween(s, a, b, t, e);
    }
    return t;
  }
  /** 兩邊都貼著地就沿著地板移動（中間抬起來一點），不然讓關節自己轉過去 */
  path(p, q, e, top) {
    const gap = p.distanceTo(q);
    if (gap < 3) return p.clone().lerp(q, e);
    if (Math.max(p.y, q.y) > top) return null;
    return p
      .clone()
      .lerp(q, e)
      .add(V(0, Math.sin(Math.PI * e) * Math.min(9, gap * 0.14), 0));
  }
  legBetween(s, a, b, t, e) {
    const [p, q] = [a.leg[s], b.leg[s]];
    const [u, v] = [this.leg(s, a, p), this.leg(s, b, q)];
    const at = this.path(u.ankle, v.ankle, e, 26);
    const footQ = u.foot.clone().slerp(v.foot, e);
    if (at) return { at, pole: u.pole.clone().lerp(v.pole, e).normalize(), footQ };
    /* 大腿、小腿相對骨盆轉過去 */
    const r = this.legs[s];
    const thigh = this.mix(a.pelvis, u.thigh, b.pelvis, v.thigh, t.pelvis, e);
    const knee = u.thigh
      .clone()
      .invert()
      .multiply(u.shin)
      .slerp(v.thigh.clone().invert().multiply(v.shin), e);
    const shin = thigh.clone().multiply(knee);
    const foot = shin
      .clone()
      .multiply(
        u.shin.clone().invert().multiply(u.foot).slerp(v.shin.clone().invert().multiply(v.foot), e),
      );
    const mid = this.hipAt(t, s).addScaledVector(r.u.clone().applyQuaternion(thigh), r.l1);
    const end = mid.clone().addScaledVector(r.w.clone().applyQuaternion(shin), r.l2);
    const pole = V(0, 0, 1).applyQuaternion(thigh);
    return { at: end, pole, footQ: foot };
  }
  mix(pa, qa, pb, qb, now, e) {
    const u = pa.clone().invert().multiply(qa);
    const v = pb.clone().invert().multiply(qb);
    return now.clone().multiply(u.slerp(v, e));
  }
  armBetween(s, a, b, t, e) {
    const [u, v] = [this.arm(s, a, a.arm[s]), this.arm(s, b, b.arm[s])];
    const at = this.path(u.palm, v.palm, e, 14);
    const hand = u.grip.clone().slerp(v.grip, e);
    if (at) return { at, pole: u.pole.clone().lerp(v.pole, e).normalize(), hand };
    const r = this.arms[s];
    const [ca, cb, cc] = [a, b, t].map((x) => this.chestQ(x));
    const upper = this.mix(ca, u.upper, cb, v.upper, cc, e);
    const fore = upper
      .clone()
      .multiply(
        u.upper
          .clone()
          .invert()
          .multiply(u.fore0)
          .slerp(v.upper.clone().invert().multiply(v.fore0), e),
      );
    const grip = fore
      .clone()
      .multiply(
        u.fore0
          .clone()
          .invert()
          .multiply(u.grip)
          .slerp(v.fore0.clone().invert().multiply(v.grip), e),
      );
    const root = this.inChest(t, r.S.clone().add(u.move.clone().lerp(v.move, e)));
    const end = root
      .addScaledVector(r.u.clone().applyQuaternion(upper), r.l1)
      .addScaledVector(r.w.clone().applyQuaternion(fore), r.l2)
      .addScaledVector(Y.clone().applyQuaternion(grip), PALM);
    return { at: end, pole: V(0, 0, -1).applyQuaternion(upper), hand: grip };
  }
}
