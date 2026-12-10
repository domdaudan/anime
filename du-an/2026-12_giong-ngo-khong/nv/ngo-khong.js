// Tôn Ngộ Không (Tây Du Ký, Ngô Thừa Ân): thiết kế riêng của xưởng theo lời tả trong truyện, không theo bản phim / truyện tranh nào.
// Mặt, mắt, mũi, miệng, cổ giữ đúng head80 (luật xưởng). Nhận ra Ngộ Không nhờ: lông vàng nâu bờm xờm + tóc mai lông xuống má,
// "hoả nhãn kim tinh" (mắt vàng), vòng kim cô vàng trên trán, áo vàng (hoàng cẩm trực xuyết) viền đỏ, váy da hổ, đuôi khỉ,
// gậy như ý (giữa sắt đen, hai đầu bịt vàng) đeo chéo sau lưng.
import { cel, path, line, TAU, rgba, mix, ribbon } from '../cel.js';
import { LW, LS, LP, bangMau, CO_TOC_NGAN } from '../nhanvat.js';
import { veThan, matTruoc, DX } from '../than.js';

export const ten = 'Tôn Ngộ Không';

const BASE = {
  skin: { f: '#ffd2ac', s: '#dc9a7e', h: '#fff0e0', l: '#5a2e20' },
  blush: '#ff9a8a',
  hair: { f: '#d8902c', s: '#9a5a16', h: '#ffd27a', l: '#3a1c04' },   // lông vàng nâu
  lash: '#2a1406',
  eye: { f: '#f0b020', s: '#b06a0c', h: '#fff08a', l: '#3a2004' },    // hoả nhãn kim tinh
  white_eye: '#fffbea',
  mouth: '#9a3b4a',
  ao: { f: '#e8b83c', s: '#b07c1c', h: '#fff0a0', l: '#4a2c06' },     // áo vàng
  do: { f: '#d0302a', s: '#8e1614', h: '#ff8070', l: '#46060a' },     // viền, đai đỏ
  ho: { f: '#f08a22', s: '#b8560e', h: '#ffc070', l: '#4a2006' },     // da hổ
  van: '#1a1008',                                                        // vằn hổ
  vang: { f: '#ffd040', s: '#c08a10', h: '#fff6b0', l: '#4a3004' },   // kim cô, đầu gậy
  sat: { f: '#2e2a34', s: '#16141a', h: '#5a5466', l: '#050408' },    // thân gậy
  quan: { f: '#6a4426', s: '#442a16', h: '#94683e', l: '#160a04' },
  giay: { f: '#2a1e1a', s: '#160e0c', h: '#4e3e36', l: '#050302' },
};
export const mau = bangMau(BASE, {
  night: { skin: { f: '#ecc6b4', s: '#9b80ae', h: '#fff2ee' }, blush: '#e0869a' },
});

export const mat = { mi: 'nam' };

// ——— lông đầu: nhiều chỏm ngắn bờm xờm toả quanh đầu (không phải gai dài), lớp sau tối hơn ———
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
    out.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, 1]);
  });
  return out.concat(cuoi);
}
// chỏm lông theo cung: góc từ a0 tới a1 (độ), bán kính dao động quanh R
const chom = (c, a0, a1, n, R, lech) => Array.from({ length: n }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180, r = R + lech[i % lech.length];
  return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
});
const LONG = {
  front: { c: [0, -14], r: 96, tips: chom([0, -14], 168, 372, 9, 118, [0, 20, -6, 12, 24, -2, 16, 4, 10]) },
  q: { c: [-12, -14], r: 94, tips: chom([-12, -14], 162, 334, 8, 118, [6, 20, -4, 22, 8, 14, -2, 10]) },
  side: { c: [-18, -14], r: 90, tips: chom([-18, -14], 118, 316, 9, 118, [4, 22, -2, 14, 24, 6, 18, 0, 8]) },
};
const DAU = { front: [-74, 16], q: [-82, 14], side: [-50, 30] };
const CUOI = {
  front: [[74, 16], [62, -24], [0, -52], [-62, -24]],
  q: [[60, -30], [58, -8], [46, -30], [0, -54], [-58, -34]],
  side: [[68, -60], [64, -40], [30, -58], [-4, -40], [-12, 0], [-38, 28]],
};
const capOf = v => { const G = LONG[v]; return crown(G.tips, G.c, G.r, DAU[v], CUOI[v]); };
const backOf = v => {
  const G = LONG[v], T = [];
  for (let i = 0; i + 1 < G.tips.length; i++) { const a = giuaGoc(G.tips[i], G.tips[i + 1], G.c); T.push([G.c[0] + Math.cos(a) * 138, G.c[1] + Math.sin(a) * 128]); }
  return crown(T, G.c, G.r * .92, { front: [-76, 24], q: [-82, 24], side: [-40, 44] }[v], [{ front: [76, 24], q: [52, -26], side: [48, -64] }[v], [0, -40]]);
};

export const toc = {
  front: {
    back: backOf('front'), cap: capOf('front'),
    locks: [[-70, -50, -40, -66, -66, 0, -5], [-44, -66, -10, -74, -34, -8, -3], [-16, -72, 18, -72, 2, -4, 2], [10, -72, 44, -66, 34, -6, 4], [38, -64, 70, -50, 66, 2, 5]],
    strays: [[-22, -74, -40, -14, -4]],
    side: [[-80, -30, -62, -40, -82, 76, -7], [80, -30, 62, -40, 82, 76, 7]],   // tóc mai lông xuống tận má
    halo: [0, -16, 76, 58, Math.PI * 1.12, Math.PI * 1.88, 9, 10],
  },
  q: {
    back: backOf('q'), cap: capOf('q'),
    locks: [[-86, -46, -54, -64, -80, 4, -5], [-60, -66, -24, -74, -48, -8, -3], [-32, -74, 4, -76, -14, -4, 2], [-2, -76, 34, -68, 22, -6, 4], [24, -68, 56, -54, 52, 2, 5]],
    strays: [[-34, -76, -52, -12, -4]],
    side: [[-82, -36, -62, -48, -88, 78, -8], [54, -34, 60, -24, 62, 62, 6]],
    halo: [-12, -18, 72, 56, Math.PI * 1.12, Math.PI * 1.85, 9, 9],
  },
  side: {
    back: backOf('side'), cap: capOf('side'),
    neck: CO_TOC_NGAN.side, gay: [[-80, -4], [-88, 30], [-74, 58, 1], [-62, 40], [-52, 70, 1], [-40, 46], [-28, 62, 1], [-20, 34], [-12, 20], [-12, -10]],
    locks: [[10, -82, 40, -74, 62, -26, 5], [30, -76, 60, -62, 76, -22, 6], [46, -62, 70, -48, 78, -12, 5]],
    strays: [[34, -78, 74, 6, 5]],
    side: [[-2, -50, 22, -42, 10, 80, 7]],
    halo: [0, -16, 66, 56, Math.PI * 1.1, Math.PI * 1.82, 9, 9],
  },
};

export const bieucam = {
  nhech: { open: .8, lid: .38, brow: [8, 4, 1], mouth: 'smile', look: [.3, 0] },                  // cười nhếch, mắt khinh khỉnh
  cuoi: { open: .74, lid: .08, brow: [-5, -3, 3.5], mouth: 'smileopen', smileEyes: true },        // cười khành khạch
  gian: { open: 1.0, lid: .32, brow: [11, -6, 1], mouth: 'pant', iris: .82, shoulders: -8 },      // nổi giận, hét
  ngac: { open: 1.12, lid: -.25, brow: [-9, -7, 4.5], mouth: 'oh', iris: .76 },
  thua: { open: .62, lid: .48, brow: [-7, 5, 1.5], mouth: 'closed', look: [0, .3] },               // nhận thua, cúi mắt
};
export const bangmau_bieucam = [['NHẾCH MÉP', 'nhech'], ['CƯỜI', 'cuoi'], ['NỔI GIẬN', 'gian'], ['NHẬN THUA', 'thua']];

function tai(g, P, x, y, s) {   // tai khỉ: to, tròn, vành lông
  const E = [[x, y - 24], [x + s * 18, y - 22], [x + s * 24, y - 2], [x + s * 16, y + 20], [x, y + 22]];
  cel(g, E, { f: P.skin.f, s: P.skin.s, sh: [[[x + s * 3, y - 12], [x + s * 12, y - 10], [x + s * 11, y + 10], [x + s * 3, y + 12]]], l: P.skin.l, lw: LS });
  line(g, [[x + s * 4, y - 22], [x + s * 18, y - 20], [x + s * 23, y - 2]], P.hair.s, LS * 1.3);
}

// ——— sau lưng: gậy như ý đeo chéo + đuôi khỉ cong lên ———
const DUOI = {
  front: [[70, 700], [200, 760], [300, 660], [300, 540], [250, 470]],
  q: [[-110, 700], [-240, 780], [-330, 680], [-340, 560], [-290, 480]],
  side: [[-140, 690], [-270, 760], [-360, 660], [-370, 540], [-320, 460]],
};
const GAY = { front: [[-210, 920], [190, -170]], q: [[-250, 880], [150, -180]], side: [[-220, 900], [80, -190]] };
export function sau(g, P, { view, o, ph = 0, wind = 0 }) {
  if (!o.noGay) {
    const [[x0, y0], [x1, y1]] = GAY[view], L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy * 12, ny = ux * 12;
    const doan = (a, b, st) => cel(g, [[x0 + ux * a + nx, y0 + uy * a + ny], [x0 + ux * b + nx, y0 + uy * b + ny], [x0 + ux * b - nx, y0 + uy * b - ny], [x0 + ux * a - nx, y0 + uy * a - ny]], st);
    doan(70, L - 70, { f: P.sat.f, s: P.sat.s, so: [-4, 0], h: P.sat.h, l: P.sat.l, lw: LW });
    for (const [a, b] of [[0, 74], [L - 74, L]]) doan(a, b, { f: P.vang.f, s: P.vang.s, so: [-4, 0], h: P.vang.h, l: P.vang.l, lw: LW });
  }
  const s = Math.sin(ph * TAU) * 14 * (.4 + wind), D = DUOI[view].map(([x, y], i) => [x + s * i * .4, y - Math.abs(s) * i * .2]);
  cel(g, ribbon(D, u => 30 - 12 * u), { f: P.hair.f, s: P.hair.s, so: [-6, -4], h: P.hair.h, l: P.hair.l, lw: LW });
  const [tx, ty] = D[D.length - 1]; const C = new Path2D(); C.ellipse(tx, ty, 20, 22, 0, 0, TAU);
  cel(g, C, { f: P.hair.s, l: P.hair.l, lw: LS });   // chỏm lông cuối đuôi
}

// ——— thân: áo vàng cổ chéo viền đỏ, áo lót đỏ, đai đỏ, váy da hổ phủ đùi ———
export const dang = 'gay';
export function than(g, P, { view, K, lx }) {
  const cw = (K.hw(140) + 6) / 64, c0 = K.cx(140);
  cel(g, [[-64, 156], [-54, 108], [-22, 98], [22, 98], [54, 108], [64, 156]].map(([x, y]) => [c0 + x * cw, y]), { f: P.do.s, s: mix(P.do.s, '#000000', .25), so: [0, -8], l: P.do.l, lw: LW });
  veThan(g, K, { f: P.ao.f, s: P.ao.s, so: [-28, -10], h: P.ao.h, ho: [8, 6], l: P.ao.l, lw: LW * 1.1 }, { lx, y1: Math.min(K.chan ?? 900, 640) });
  for (const [u0, u1] of [[-112, -92], [104, 88]]) { const p = matTruoc(K, [[u0, 460], [u1, 570]]); if (p) line(g, p, P.ao.l, LW * .6); }
  const V = matTruoc(K, [[-38, 132, 1], [38, 132, 1], [6, 290, 1]]);
  if (V) cel(g, V, { f: P.do.f, s: P.do.s, h: P.do.h, l: P.do.l, lw: LS });
  for (const s of [-1, 1]) { const ve = matTruoc(K, [[s * 36, 130, 1], [s * 58, 134, 1], [s * 22, 310, 1], [6, 292, 1]]); if (ve) cel(g, ve, { f: P.do.f, s: P.do.s, h: P.do.h, l: P.do.l, lw: LW }); }
  const vat = matTruoc(K, [[6, 292], [-28, 420], [-60, 580]]); if (vat) line(g, vat, P.do.f, LW * 1.6);
  // váy da hổ: từ đai xuống quá đùi, mép dưới răng cưa (tấm da), vằn đen
  const yt = 600, yb = 960, xt = K.cx(yt), wt = K.hw(yt) + 8, xb = K.cx(760), wb = K.hw(760) * 1.22;
  const vay = [[xt - wt, yt, 1], [xb - wb, yb - 30, 1]];
  for (let i = 1; i < 8; i++) { const t = i / 8; vay.push([xb - wb + 2 * wb * t, yb + (i % 2 ? 26 : -8), 1]); }
  vay.push([xb + wb, yb - 30, 1], [xt + wt, yt, 1]);
  cel(g, vay, { f: P.ho.f, s: P.ho.s, so: [-14, -6], h: P.ho.h, ho: [4, 4], l: P.ho.l, lw: LW });
  g.save(); g.clip(path(vay, true));
  g.fillStyle = P.van;
  for (let i = -3; i <= 3; i++) {
    const x = xb + i * wb * .3, y0 = i % 2 ? 640 : 760, d = i % 2 ? 1 : -1;
    g.fill(path([[x - 12, y0], [x + 10, y0 - 6], [x + 20 + d * 10, y0 + 80], [x + 2 + d * 18, y0 + 130], [x - 4 + d * 6, y0 + 70]], true));
  }
  g.restore();
  line(g, path(vay, true), P.ho.l, LW);
  cel(g, K.dai(572, 622, 5), { f: P.do.f, s: P.do.s, so: [-10, -6], h: P.do.h, l: P.do.l, lw: LW });
  const nut = matTruoc(K, [[-50, 582], [-24, 584], [-22, 612], [-48, 614]]);
  if (nut) {
    for (const [du, dl] of [[-46, 120], [-30, 104]]) { const d = matTruoc(K, [[du - 11, 610, 1], [du + 11, 610, 1], [du + 16, 610 + dl, 1], [du - 8, 610 + dl - 8, 1]]); if (d) cel(g, d, { f: P.do.f, s: P.do.s, so: [-6, -4], l: P.do.l, lw: LW * .9 }); }
    cel(g, nut, { f: P.do.s, s: mix(P.do.s, '#000000', .3), l: P.do.l, lw: LW });
  }
}
export function co(g, P, { view }) {
  if (view === 'front') { tai(g, P, -66, 26, -1); tai(g, P, 66, 26, 1); }
  if (view === 'q') tai(g, P, -62, 26, -1);
}
export function giua(g, P, { view }) {
  if (view === 'side') { const x = -4, y = 28; cel(g, [[x + 12, y - 24], [x - 6, y - 20], [x - 12, y + 2], [x - 4, y + 22], [x + 12, y + 20]], { f: P.skin.f, s: P.skin.s, sh: [[[x + 7, y - 12], [x - 3, y - 8], [x - 1, y + 10], [x + 7, y + 12]]], l: P.skin.l, lw: LS }); }
}
// vòng kim cô: dải vàng ôm trán, đè lên lông, có hai gờ và một hạt giữa
const KIMCO = {
  front: { tren: [[-80, -52], [-40, -64], [0, -68], [40, -64], [80, -52]], day: 14, hat: [0, -61] },
  q: { tren: [[-90, -50], [-52, -64], [-12, -70], [26, -66], [56, -54]], day: 14, hat: [-8, -63] },
  side: { tren: [[-70, -60], [-30, -68], [10, -68], [44, -62], [62, -52]], day: 14, hat: null },
};
export function truoc(g, P, { view, SO }) {
  const kc = KIMCO[view], tren = kc.tren, duoi = tren.map(([x, y]) => [x, y + kc.day]).reverse();
  cel(g, [...tren.map((p, i) => i === 0 || i === tren.length - 1 ? [...p, 1] : p), ...duoi.map((p, i) => i === 0 || i === duoi.length - 1 ? [...p, 1] : p)], { f: P.vang.f, s: P.vang.s, so: SO(4), h: P.vang.h, ho: [0, 3], l: P.vang.l, lw: LS });
  line(g, tren.map(([x, y]) => [x, y + 5]), P.vang.s, LS * .7);
  if (kc.hat) { const C = new Path2D(); C.ellipse(kc.hat[0], kc.hat[1], 7, 6, 0, 0, TAU); cel(g, C, { f: P.vang.h, l: P.vang.l, lw: LS * .8 }); }
}
export const bangmau_o = { wind: .4 };

// tay: áo vàng tay lỡ (tới giữa cẳng tay), cổ tay áo đỏ, băng cổ tay vàng
export const tay = { ao: 'ao', dai: 400, vien: 'do', bang: 'vang' };
// chân: quần nâu bó trong ủng đen; thân áo dừng dưới đai, váy da hổ phủ đùi
export const chan = { quan: 'quan', giay: 'giay', boc: true, rong: .95, tu: 640 };
// cách đánh: võ sĩ, khí vàng kim
export const vo = { kieu: 'vo-thuat', mau: '#ffd23f' };

// tư thế riêng của phim "Đêm Bến Thành"
export const tuthe = {
  'can-dao': {    // tay gần đưa quả đào lên miệng, tay xa bưng mâm ngang hông
    P: { moc: 'cam', lech: [0, 10, 30], ban: 'khum', huong: [.1, -1, .3], pole: [-.6, 1, .2] },
    T: { co: [-150, 300, 230], ban: 'mo', huong: [0, 0, 1], ngua: true, pole: [.5, 1, 0] },
  },
  'tho-long': {   // nhúm lông trước môi, sắp thổi
    P: { moc: 'mui', lech: [0, 24, 30], ban: 'kinh', huong: [.1, -1, .3], pole: [-.6, 1, .2] },
    T: { co: [20, 430, 40], ban: 'xoe', huong: [0, 1, .1], ngua: true },
  },
  'dang-mam': {   // hai tay dâng mâm
    P: { co: [60, 170, 400], ban: 'mo', huong: [0, 0, 1], ngua: true, pole: [-.4, 1, 0] },
    T: { co: [-60, 180, 390], ban: 'mo', huong: [0, 0, 1], ngua: true, pole: [.4, 1, 0] },
  },
  'chong-hong': { // chống nạnh cười
    P: { co: [-150, 380, -20], ban: 'nam', huong: [.4, .2, .2], pole: [-1, 0, -.3] },
    T: { co: [150, 380, -20], ban: 'nam', huong: [-.4, .2, .2], pole: [1, 0, -.3] },
  },
};
