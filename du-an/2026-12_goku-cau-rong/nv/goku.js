// Son Goku (Dragon Ball, Toei 1986): nhân vật có sẵn, thử vẽ nhân vật nổi tiếng bằng nhanvat.js.
// Mặt, mắt, mũi, miệng, cổ giữ đúng head80 (luật xưởng); nhận ra Goku nhờ: tóc đen gai toả ra như vương miện + mái gai rủ trước trán,
// mắt đen, mi con trai, áo võ cam cổ chữ V lộ áo lót xanh, miếng vá tròn chữ 亀 (phái Rùa) trên ngực trái.
import { cel, path, line, TAU, rgba, mix } from '../cel.js';
import { LW, LS, LH, bangMau, CO_TOC_NGAN } from '../nhanvat.js';

export const ten = 'Son Goku';

const BASE = {
  skin: { f: '#ffd8b8', s: '#e2a08a', h: '#fff0e4', l: '#5a2e26' },
  blush: '#ff9a8a',
  hair: { f: '#262838', s: '#121420', h: '#5a6a96', l: '#05060c' },
  lash: '#0a0a12',
  eye: { f: '#24222c', s: '#0e0c14', h: '#4e4a5e', l: '#05040a' },
  white_eye: '#fbf8ff',
  mouth: '#9a3b4a',
  gi: { f: '#ff8a1e', s: '#cc5a16', h: '#ffbe6c', l: '#5a2006' },
  ao: { f: '#2c4cb0', s: '#1a2c76', h: '#5a7ad8', l: '#0a1238' },
  va: { f: '#fbfaf0', s: '#d6d0c0', h: '#ffffff', l: '#3a2a18' },
  chu: '#1a1410',
};
export const mau = bangMau(BASE, {
  night: { skin: { f: '#ecc8bc', s: '#9b82b4', h: '#fff2f2' }, blush: '#e0869a' },
});

export const mat = { mi: 'nam' };

// ——— tóc: ít gai mà to, chân gai rộng, lệch theo hướng (kiểu Goku); lớp sau là gai tối mọc giữa hai gai trước cho dày ———
// crown(đỉnh gai, tâm, bán kính chân gai, điểm đầu, các điểm cuối): chân gai nằm giữa hai đỉnh, cách tâm r
// góc ở giữa hai đỉnh nhìn từ tâm c: cộng hai vector đơn vị (lấy trung bình cộng hai góc thì sai khi hai đỉnh nằm hai bên ±180°, sau gáy)
function giuaGoc(p, q, c) {
  const u = Math.hypot(p[0] - c[0], p[1] - c[1]), v = Math.hypot(q[0] - c[0], q[1] - c[1]);
  return Math.atan2((p[1] - c[1]) / u + (q[1] - c[1]) / v, (p[0] - c[0]) / u + (q[0] - c[0]) / v);
}
function crown(tips, c, r, dau, cuoi) {
  const out = [dau];
  tips.forEach((t, i) => {
    out.push([t[0], t[1], 1]);
    const n = tips[i + 1]; if (!n) return;
    const a = giuaGoc(t, n, c);
    out.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, 1]);   // chân gai cũng là góc: gai thành tam giác rộng
  });
  return out.concat(cuoi);
}
function lopSau(tips, c, r, dau, cuoi) {   // gai sau: mọc giữa hai gai trước, dài 0.9
  const T = [];
  for (let i = 0; i + 1 < tips.length; i++) {
    const [a, b] = [tips[i], tips[i + 1]], la = Math.hypot(a[0] - c[0], a[1] - c[1]), lb = Math.hypot(b[0] - c[0], b[1] - c[1]);
    const g = giuaGoc(a, b, c), L = (la + lb) / 2 * .84;
    T.push([c[0] + Math.cos(g) * L, c[1] + Math.sin(g) * L]);
  }
  return crown(T, c, r * .9, dau, cuoi);
}
const GAI = {
  front: { c: [0, -20], r: 100, tips: [[-134, 22], [-160, -46], [-136, -122], [-52, -178], [44, -174], [128, -128], [160, -42], [132, 24]] },
  q: { c: [-14, -20], r: 98, tips: [[-142, 14], [-172, -54], [-140, -128], [-60, -180], [30, -172], [100, -122], [112, -58]] },
  side: { c: [-20, -20], r: 94, tips: [[-96, 62], [-150, 12], [-168, -60], [-130, -130], [-52, -176], [30, -164], [84, -114]] },
};
const capOf = v => { const G = GAI[v]; return {
  front: () => crown(G.tips, G.c, G.r, [-72, 14], [[72, 12], [62, -24], [0, -52], [-62, -24]]),
  q: () => crown(G.tips, G.c, G.r, [-80, 12], [[64, -38], [58, -8], [46, -30], [0, -54], [-58, -34]]),
  side: () => crown(G.tips, G.c, G.r, [-58, 22], [[72, -66], [64, -40], [30, -58], [-4, -40], [-12, 0], [-38, 28]]),
}[v](); };
const backOf = v => { const G = GAI[v]; return lopSau(G.tips, G.c, G.r, { front: [-74, 20], q: [-80, 20], side: [-36, 44] }[v], [{ front: [74, 20], q: [56, -30], side: [50, -70] }[v], [0, -40]]); };

export const toc = {
  front: {
    back: backOf('front'), cap: capOf('front'),
    locks: [[-76, -54, -42, -78, -76, 8, -7], [-50, -80, -10, -92, -46, 0, -5], [-20, -92, 18, -94, -10, 16, 3], [8, -92, 46, -82, 34, 2, 6], [36, -78, 74, -56, 70, 6, 7]],
    strays: [[-30, -92, -54, 4, -6]],
    side: [[-78, -40, -60, -54, -84, 34, -8], [78, -40, 60, -54, 84, 34, 8]],
    halo: [0, -12, 78, 64, Math.PI * 1.1, Math.PI * 1.9, 9, 10],
  },
  q: {
    back: backOf('q'), cap: capOf('q'),
    locks: [[-92, -50, -58, -74, -88, 14, -7], [-66, -80, -26, -92, -56, 0, -5], [-36, -92, 4, -96, -16, 16, 3], [-4, -96, 34, -88, 24, 2, 6], [22, -88, 58, -70, 54, 8, 7], [40, -74, 66, -52, 64, 12, 5]],
    strays: [[-40, -92, -66, 4, -5]],
    side: [[-80, -44, -60, -58, -88, 42, -9], [56, -40, 62, -30, 64, 30, 6]],
    halo: [-12, -14, 74, 62, Math.PI * 1.12, Math.PI * 1.85, 9, 9],
  },
  side: {
    back: backOf('side'), cap: capOf('side'),
    neck: CO_TOC_NGAN.side, gay: [[-80, -4], [-86, 30], [-72, 58, 1], [-60, 38], [-50, 68, 1], [-40, 44], [-26, 60, 1], [-20, 34], [-12, 20], [-12, -10]],
    locks: [[8, -96, 40, -88, 72, -2, 6], [28, -90, 60, -76, 90, 2, 7], [44, -78, 76, -58, 96, 10, 8], [54, -64, 80, -44, 88, 18, 6]],
    strays: [[36, -86, 78, 12, 6]],
    side: [[0, -60, 22, -50, 12, 40, 8]],
    halo: [0, -12, 68, 60, Math.PI * 1.1, Math.PI * 1.82, 9, 9],
  },
};

// ——— biểu cảm riêng ———
export const bieucam = {
  sansang: { open: .92, lid: .36, brow: [8, -5, 1], mouth: 'set', look: [.35, 0] },        // thủ thế
  cuoi: { open: .74, lid: .08, brow: [-5, -3, 3.5], mouth: 'smileopen', smileEyes: true },  // cười toe
  ngac: { open: 1.12, lid: -.25, brow: [-9, -7, 4.5], mouth: 'oh', iris: .78 },
  het: { open: 1.0, lid: .3, brow: [10, -6, 1], mouth: 'pant', iris: .85, shoulders: -8 },   // hét (lúc ra chiêu)
};
export const bangmau_bieucam = [['THỦ THẾ', 'sansang'], ['CƯỜI', 'cuoi'], ['NGẠC NHIÊN', 'ngac'], ['HÉT', 'het']];

function tai(g, P, x, y, s) {   // s = 1 tai bên phải màn hình, -1 bên trái
  const E = [[x, y - 16], [x + s * 10, y - 12], [x + s * 12, y + 2], [x + s * 6, y + 16], [x, y + 18]];
  cel(g, E, { f: P.skin.f, s: P.skin.s, sh: [[[x + s * 2, y - 8], [x + s * 7, y - 6], [x + s * 6, y + 8], [x + s * 2, y + 10]]], l: P.skin.l, lw: LS });
}

// ——— thân: cổ áo võ sau gáy → thân áo cam vai rộng → áo lót xanh trong cổ V → hai ve áo → miếng vá 亀 ———
const DX = { front: 0, q: -14, side: -34 };
const VC = { front: 0, q: 16, side: 48 };    // tâm cổ V theo góc (quay theo mặt)
const VA = { front: [58, 1], q: [42, .74], side: [66, .5] };   // miếng vá: x, độ bẹt theo góc
export function than(g, P, { view, E }) {
  const dx = DX[view], dy = E.shoulders || 0, vc = dx + VC[view];
  cel(g, [[-64 + dx, 156], [-54 + dx, 108], [-22 + dx, 98], [22 + dx, 98], [54 + dx, 108], [64 + dx, 156]], { f: P.gi.s, s: mix(P.gi.s, '#000000', .25), so: [0, -8], l: P.gi.l, lw: LW });
  cel(g, [[-180 + dx, 470, 1], [-178 + dx, 320], [-174 + dx, 200 + dy], [-142 + dx, 154 + dy], [-60 + dx, 134 + dy * .5], [60 + dx, 134 + dy * .5], [134 + dx, 152 + dy], [168 + dx, 198 + dy], [172 + dx, 320], [174 + dx, 470, 1]],
    { f: P.gi.f, s: P.gi.s, so: [-28, -10], h: P.gi.h, ho: [8, 6], l: P.gi.l, lw: LW * 1.1,
      sh: [[[-150 + dx, 230], [-128 + dx, 226], [-140 + dx, 360, 1]], [[110 + dx, 240], [126 + dx, 232], [118 + dx, 350, 1]]] });
  cel(g, [[vc - 36, 132, 1], [vc + 36, 132, 1], [vc + 4, 300, 1]], { f: P.ao.f, s: P.ao.s, sh: [[[vc - 36, 132], [vc - 14, 132], [vc - 2, 280]]], h: P.ao.h, hi: [[[vc + 14, 134], [vc + 26, 134], [vc + 8, 200]]], l: P.ao.l, lw: LS });
  for (const s of [-1, 1]) {   // ve áo: dải cam dày dọc hai mép cổ V
    cel(g, [[vc + s * 34, 130, 1], [vc + s * 62, 134, 1], [vc + s * 20, 324, 1], [vc + 4, 302, 1]], { f: P.gi.f, s: P.gi.s, sh: s < 0 ? [[[vc - 34, 130], [vc - 44, 132], [vc - 4, 306]]] : [], h: P.gi.h, hi: s > 0 ? [[[vc + 36, 132], [vc + 44, 133], [vc + 14, 250]]] : [], l: P.gi.l, lw: LW });
  }
  const [vx, k] = VA[view], cx = dx + vx, cy = 226;
  const C = new Path2D(); C.ellipse(cx, cy, 25 * k, 25, 0, 0, TAU);
  cel(g, C, { f: P.va.f, s: P.va.s, sh: [[[cx - 26, cy + 8], [cx + 26, cy + 8], [cx + 26, cy + 28], [cx - 26, cy + 28]]], l: P.va.l, lw: LS });
  g.save(); g.translate(cx, cy + 1); g.scale(k, 1);
  g.fillStyle = P.chu; g.font = '30px "Dela Gothic One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('亀', 0, 1);
  g.restore();
}
export function co(g, P, { view }) {
  if (view === 'front') { tai(g, P, -66, 26, -1); tai(g, P, 66, 26, 1); }
  if (view === 'q') tai(g, P, -62, 26, -1);
}
export function giua(g, P, { view }) {   // góc nghiêng: tai nằm trên mặt
  if (view === 'side') { const x = -2, y = 28; cel(g, [[x + 10, y - 18], [x - 4, y - 14], [x - 8, y + 2], [x - 2, y + 18], [x + 10, y + 16]], { f: P.skin.f, s: P.skin.s, sh: [[[x + 6, y - 10], [x - 2, y - 6], [x, y + 8], [x + 6, y + 10]]], l: P.skin.l, lw: LS }); }
}

export const bangmau_o = { wind: .1 };
