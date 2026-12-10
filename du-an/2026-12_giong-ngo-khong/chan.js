// Chân cho nhanvat.js (o.chan): hông → gối → cổ chân → bàn chân, mọc từ khớp hông của khối thân than.js, đúng ở cả ba góc.
// Cùng cách với tay.js: tư thế viết MỘT lần trong không gian thân (x sang phải màn hình khi nhìn thẳng, y xuống, z về phía mặt),
// xoay theo góc nhìn, gối tự tính (IK hai khớp, gập về phía `pole`), co phối cảnh theo độ sâu.
// Thêm 09/12/2026 để nhân vật đứng được cả người (đứng tấn, đứng thẳng); trước đó thân chỉ vẽ tới đùi (y 900).
// Tỉ lệ (người ~7 đầu, đầu 240): khớp hông y 740 · đùi 360 · cẳng chân 350 → cổ chân ~1440 khi đứng thẳng, đế giày ~1510.
import { cel, line, mix, path, LWK } from './cel.js';
import { ong, ik, PF } from './tay.js';
import { YAW, khoiThan } from './than.js';

const LW = 1.5, LS = LW * .78;
export const CL = { L1: 360, L2: 350, HONG: 740, w: [150, 112, 104, 72], BAN: 150 };   // đùi, cẳng chân, độ cao khớp hông; bề ngang: gốc đùi, gối, bắp chân, cổ chân; dài bàn chân
export const DAY_CHAN = 1510;   // đế giày khi đứng thẳng (để canh khung)

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const nor = a => { const l = Math.hypot(...a) || 1; return mul(a, 1 / l); };
const rot = (a, th) => [a[0] * Math.cos(th) + a[2] * Math.sin(th), a[1], -a[0] * Math.sin(th) + a[2] * Math.cos(th)];
const lerp2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
function baoLoi(P) {   // bao lồi (monotone chain)
  const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], hi = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}

// thư viện tư thế chân. Mỗi chân: co: [dx,dy,dz] cổ chân so với khớp hông · pole: hướng gối · huong: hướng mũi chân (mặc định thẳng trước)
// P = chân bên trái màn hình khi nhìn thẳng (chân phải của nhân vật; ở góc q, side là chân GẦN máy), T = chân kia.
export const TU_THE_CHAN = {
  dung: { P: { co: [-8, 700, 0], pole: [0, 0, 1], huong: [-.2, 0, 1] }, T: { co: [8, 700, 0], pole: [0, 0, 1], huong: [.2, 0, 1] } },   // đứng thẳng, hai bàn chân hơi xoè
  tan: {   // đứng tấn (mã bộ): hai bàn chân dang rộng hơn vai, gối gập mở ra ngoài, mũi chân chếch ra
    P: { co: [-190, 545, 20], pole: [-.8, 0, .8], huong: [-.45, 0, 1] },
    T: { co: [190, 545, 20], pole: [.8, 0, .8], huong: [.45, 0, 1] },
  },
  'buoc-toi': {   // bước tới: chân gần đưa ra trước, chân sau duỗi
    P: { co: [-20, 640, 240], pole: [0, 0, 1], huong: [-.1, 0, 1] },
    T: { co: [20, 660, -200], pole: [0, -.2, 1], huong: [.1, 0, 1] },
  },
};

// đế giày (y cục bộ) của một tư thế chân, khi chưa vẽ: để đặt nhân vật lên mặt đất trong thế giới 3D (may.js). Không có chân → đứng thẳng.
export function dayChan(NV, chan) {
  const def = typeof chan === 'string' ? (NV?.tuthechan?.[chan] || TU_THE_CHAN[chan]) : chan;
  if (!def) return DAY_CHAN;
  return Math.max(...['P', 'T'].filter(b => def[b]).map(b => CL.HONG + def[b].co[1])) + 76;
}

const PF_CHAN = PF * 2.6;   // chân xa máy hơn tay (máy ngang vai): phối cảnh nhẹ hơn, bàn chân không chúi xuống
function tinhChan(NV, view, ben, a, K) {
  const th = YAW[view], F = PF_CHAN / K, KT = khoiThan(NV, view);
  const [, aH] = KT.lat(CL.HONG), xb = (ben === 'P' ? -1 : 1) * aH * .6;
  const Hb = [xb, CL.HONG, 0], Ab = add(Hb, a.co);
  const S = [KT.dx + rot(Hb, th)[0], Hb[1], rot(Hb, th)[2]];
  const Wt = [KT.dx + rot(Ab, th)[0], Ab[1], rot(Ab, th)[2]];
  const J = ik(S, Wt, CL.L1, CL.L2, rot(a.pole || [0, 0, 1], th));
  const h = nor(rot(a.huong || [0, 0, 1], th));
  const got = add(J.W, [0, 46, 0]), mui = add(add(J.W, mul(h, CL.BAN)), [0, 58, 0]), gotSau = add(got, mul(h, -34));
  const pr = p => { const z = Math.min(p[2], F * .7), f = F / (F - z); return [p[0] * f, 200 + (p[1] - 200) * f, f, p[2]]; };
  return { S: pr(J.S), E: pr(J.E), W: pr(J.W), G: pr(gotSau), M: pr(mui), ben, rongGoc: 2 * (aH - Math.abs(xb)) + 16 };
}

// NV.chan = { quan: khoá màu quần, giay: khoá màu giày, vien: khoá màu viền giày, rong: độ phồng ống quần (quần võ ~1.3), tu: mép dưới của thân khi có chân (660 ngay dưới đai, quần bắt đầu từ đây; áo dài phủ đùi → 900), boc: ống quần nhét trong ủng }
function kieuChan(NV, P) {
  const c = NV.chan || {};
  const quan = P[c.quan || 'quan'] || P[c.quan] || { f: '#3a3c4e', s: '#24252f', h: '#5c5f78', l: '#0e0e16' };
  const giay = P[c.giay] || { f: '#2a2630', s: '#16141a', h: '#5a5664', l: '#08070a' };
  return { quan, giay, vien: c.vien && P[c.vien], rong: c.rong || 1, tu: c.tu ?? 660, boc: !!c.boc };
}

// Gộp nhiều mảnh cùng màu thành MỘT hình cel (không có nét ở chỗ các mảnh chồng nhau): nét viền vẽ dày gấp đôi trước, nền phủ lên sau,
// bóng = phần hợp không bị chính nó (dịch về phía nguồn sáng) phủ, giống crescent của cel() nhưng cho cả hợp.
const dienTich = q => { let a = 0; for (let i = 0; i < q.length; i++) { const p = q[i], n = q[(i + 1) % q.length]; a += p[0] * n[1] - n[0] * p[1]; } return a; };
function celGop(g, manh, o) {
  const U = new Path2D();
  for (const q of manh) U.addPath(path(dienTich(q) < 0 ? q.slice().reverse() : q));   // cùng chiều → nonzero = phép hợp
  g.save(); g.strokeStyle = o.l; g.lineWidth = 2 * (o.lw || 2.2) * LWK.k; g.lineJoin = 'round'; g.stroke(U); g.restore();
  g.fillStyle = o.f; g.fill(U);
  if (o.so) { g.save(); g.clip(U); g.fillStyle = o.s; g.fill(U); g.translate(o.so[0], o.so[1]); g.fillStyle = o.f; g.fill(U); g.restore(); }
  return U;
}

// vẽ hai chân. nhanvat gọi TRƯỚC khi vẽ thân; thân dừng ở `tu` (k.K.chan, nên trùng mép dưới đai để đai che mép áo) và phủ lên mép trên của quần.
// Mặc quần (tu < 900): quần là MỘT hình gộp (eo + hai khớp hông + hai ống đùi), không có gấu áo cắt ngang đùi, không có mảnh hông lộ cạnh;
// thứ tự: cẳng + giày chân xa → quần gộp → nét tách ống đùi gần (dưới đáy quần, để hai đùi chồng nhau ở góc q/side vẫn rõ) → cẳng + giày chân gần.
// Áo dài phủ đùi (tu 900): mỗi ống đùi vẽ riêng như cũ.
export const tuChan = NV => (NV.chan?.tu ?? 660);
export function veChan(g, NV, P, k, o) {
  const def = typeof o.chan === 'string' ? (NV.tuthechan?.[o.chan] || TU_THE_CHAN[o.chan]) : o.chan;
  if (!def) return null;
  const C = kieuChan(NV, P), rim = k.hairSt?.rim, view = k.view, K = o.chanK || o.tayK || 1;
  const legs = ['P', 'T'].filter(b => def[b]).map(b => tinhChan(NV, view, b, def[b], K)).sort((p, q) => (p.S[3] + p.W[3]) - (q.S[3] + q.W[3]));
  const quan = { f: C.quan.f, s: C.quan.s, so: k.SO(12), h: C.quan.h, l: C.quan.l, lw: LW, rim };
  const giay = { f: C.giay.f, s: C.giay.s, so: k.SO(8), h: C.giay.h, l: C.giay.l, lw: LW, rim };
  const w = CL.w, r = C.rong;
  let day = 0;
  const rDui = L => Math.min(w[0] * r, L.rongGoc) * L.S[2];
  const dui = L => ong(L.S, L.E, rDui(L), w[1] * r * L.E[2], { ph: .05, at: .4 });
  const cang = L => {   // cẳng chân + giày
    const { E, W, G, M } = L;
    cel(g, ong(E, W, w[2] * r * E[2], w[3] * (C.boc ? 1.1 : r * 1.15) * W[2], { ph: .08, at: .28, cuoiBang: !C.boc }), quan);
    if (r > 1.15 && !C.boc) cel(g, ong(lerp2(E, W, .86), W, w[3] * r * 1.2 * W[2], w[3] * r * 1.1 * W[2], { dauBang: true, cuoiBang: true }), { ...quan, f: mix(C.quan.f, C.quan.s, .35) });   // gấu quần võ bó lại
    if (C.boc) cel(g, ong(lerp2(E, W, .55), W, w[3] * 1.3 * E[2], w[3] * 1.25 * W[2], { dauBang: true }), giay);
    cel(g, ong([G[0], G[1] - 18 * G[2]], [M[0], M[1] - 10 * M[2]], 86 * G[2], 62 * M[2], { ph: .08, at: .5 }), giay);
    if (C.vien) cel(g, ong(lerp2(E, W, .5), lerp2(E, W, .62), w[3] * 1.36 * W[2], w[3] * 1.34 * W[2], { dauBang: true, cuoiBang: true }), { ...giay, f: C.vien.f, s: C.vien.s, l: C.vien.l });
    line(g, [[G[0], G[1] + 22 * G[2]], [M[0], M[1] + 18 * M[2]]], C.giay.l, LS);   // đế
    day = Math.max(day, G[1] + 30 * G[2], M[1] + 26 * M[2]);
  };
  if (C.tu < 900) {
    const KT = k.K, ye = C.tu - 30, gan = legs[legs.length - 1];
    const a = k.nghieng || 0, H0 = k.hong || [0, 740];   // eo đi theo thân trên khi nghiêng (nhanvat o.nghieng)
    const xoay = p => a ? [H0[0] + (p[0] - H0[0]) * Math.cos(a) - (p[1] - H0[1]) * Math.sin(a), H0[1] + (p[0] - H0[0]) * Math.sin(a) + (p[1] - H0[1]) * Math.cos(a)] : p;
    const eo = [xoay([KT.cx(ye) - KT.hw(ye), ye])];
    for (const L of legs) for (let i = 0; i < 12; i++) { const t = i / 12 * 2 * Math.PI, R = rDui(L) / 2; eo.push([L.S[0] + Math.cos(t) * R, L.S[1] + Math.sin(t) * R]); }   // khớp hông tròn
    eo.push(xoay([KT.cx(ye) + KT.hw(ye), ye]));
    for (const L of legs.slice(0, -1)) cang(L);
    celGop(g, [baoLoi(eo), ...legs.map(dui)], quan);
    const yDay = Math.max(...legs.map(L => L.S[1] + rDui(L) / 2));   // đáy quần
    if (legs.length > 1) { g.save(); const cl = new Path2D(); cl.rect(-4000, yDay, 8000, 8000); g.clip(cl); line(g, dui(gan), C.quan.l, LW, true); g.restore(); }
    cang(gan);
  } else for (const L of legs) { cel(g, ong([L.S[0], L.S[1] - 60], L.E, rDui(L), w[1] * r * L.E[2], { ph: .05, at: .4, dauBang: true }), quan); cang(L); }
  return day;
}

// —— điểm trên chân ra toạ độ cục bộ (như diemTay của tay.js): cho = 'M' mũi giày · 'G' gót · 'W' cổ chân · 'E' gối · 'S' khớp hông ——
export function diemChan(NV, view, chan, ben = 'T', cho = 'M') {
  const def = typeof chan === 'string' ? (NV?.tuthechan?.[chan] || TU_THE_CHAN[chan]) : chan;
  if (!def?.[ben]) return null;
  const L = tinhChan(NV, view, ben, def[ben], 1), p = L[cho] || L.M;
  return [p[0], p[1]];
}
