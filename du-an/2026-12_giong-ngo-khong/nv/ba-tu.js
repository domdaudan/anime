// Bà Tư: bà bán đào ở chợ Bến Thành, nhân vật riêng của "Đêm Bến Thành".
// Mặt head80 giữ nguyên (luật xưởng); nhận ra bà nhờ: tóc bạc rẽ ngôi giữa, búi tó sau gáy cài trâm, áo bà ba tím than,
// khăn rằn đen trắng vắt cổ, quần đen, dép. Dáng người nhỏ, vai hẹp.
import { cel, line, TAU, mix, path, ribbon } from '../cel.js';
import { LW, LS, bangMau, CO_TOC_NGAN } from '../nhanvat.js';
import { veThan, matTruoc, DX } from '../than.js';
import * as TG from './thanh-giong.js';

export const ten = 'Bà Tư';

const BASE = {
  skin: { f: '#f6d0b0', s: '#d49a80', h: '#fff0e4', l: '#5a2e26' },
  blush: '#f09a8a',
  hair: { f: '#d4d2dc', s: '#9a98a8', h: '#ffffff', l: '#4a4858' },   // tóc bạc
  lash: '#3a3440',
  eye: { f: '#4a3020', s: '#24160c', h: '#8a6448', l: '#0e0804' },
  white_eye: '#fbf8ff',
  mouth: '#9a4a52',
  ao: { f: '#5a3470', s: '#3a1e4c', h: '#8a62a2', l: '#16081e' },     // bà ba tím than
  ran: { f: '#f2ece0', s: '#bcb4a4', h: '#ffffff', l: '#1a1612' },     // khăn rằn: nền trắng ngà
  o: '#1a1814',                                                          // ô đen của khăn rằn
  quan: { f: '#22202a', s: '#121018', h: '#44404e', l: '#050408' },
  giay: { f: '#6a4a30', s: '#44301e', h: '#94704e', l: '#160c04' },
  tram: { f: '#c89a3a', s: '#8a6418', h: '#f4d27a', l: '#3a2604' },
};
export const mau = bangMau(BASE, {
  night: { skin: { f: '#e6c2b6', s: '#9480aa', h: '#fff0ee' }, blush: '#d8868e' },
});

export const mat = {};   // mi nữ của head80

// tóc rẽ ngôi giữa, chải sát đầu ra sau; không mái
const ngoi = v => ({
  front: [[-6, -94, -40, -80, -76, -6, -4], [6, -94, 40, -80, 76, -6, 4], [-4, -92, -26, -84, -62, -30, -3], [4, -92, 26, -84, 62, -30, 3]],
  q: [[-18, -96, -54, -80, -86, -8, -4], [-6, -96, 24, -86, 54, -20, 4], [-14, -94, -36, -86, -70, -32, -3]],
  side: [[0, -96, 30, -84, 58, -40, 4], [-6, -96, -40, -84, -62, -30, -3]],
}[v]);
export const toc = {
  front: { ...TG.toc.front, cap: [[-76, 4], [-82, -40], [-62, -84], [-24, -98], [0, -96], [24, -98], [62, -84], [82, -40], [76, 4], [66, -20], [40, -52], [0, -64], [-40, -52], [-66, -20]], locks: ngoi('front'), strays: [[20, -84, 70, -20, 3]], side: [], fringeShade: 0 },
  q: { ...TG.toc.q, cap: [[-84, 4], [-90, -44], [-68, -88], [-24, -102], [22, -98], [54, -78], [62, -46], [56, -12], [40, -44], [0, -62], [-56, -40]], locks: ngoi('q'), strays: [], side: [], fringeShade: 0 },
  side: { ...TG.toc.side, cap: [[-64, 18], [-74, -30], [-58, -80], [-18, -102], [30, -98], [62, -76], [70, -52], [44, -60], [10, -50], [-12, -10], [-38, 24]], locks: ngoi('side'), strays: [], side: [], fringeShade: 0 },
};

export const bieucam = {
  hien: { open: .7, lid: .25, brow: [-5, 3, 2], mouth: 'smile', smileEyes: true },          // cười hiền
  lo: { open: .95, lid: .1, brow: [-8, 6, 1.5], mouth: 'closed', look: [.2, 0] },           // lo lắng
  hoang: { open: 1.12, lid: -.2, brow: [-9, -7, 4.5], mouth: 'oh', iris: .78 },              // hoảng / "Ối!"
  xuc: { open: .6, lid: .45, brow: [-8, 7, 1.5], mouth: 'smile', look: [0, .1] },           // xúc động, rưng rưng
};
export const bangmau_bieucam = [['CƯỜI HIỀN', 'hien'], ['LO LẮNG', 'lo'], ['HOẢNG', 'hoang'], ['XÚC ĐỘNG', 'xuc']];

// búi tó sau gáy + trâm
const BUI = { front: null, q: [-78, -20], side: [-86, -10] };
export function sau(g, P, { view }) {
  if (view === 'front') { const C = new Path2D(); C.ellipse(0, -40, 50, 34, 0, 0, TAU); cel(g, C, { f: P.hair.s, l: P.hair.l, lw: LW }); }
}
function bui(g, P, x, y) {
  const C = new Path2D(); C.ellipse(x, y, 40, 34, 0, 0, TAU);
  cel(g, C, { f: P.hair.f, s: P.hair.s, so: [6, 6], h: P.hair.h, l: P.hair.l, lw: LW });
  line(g, [[x - 26, y - 14], [x, y - 4], [x + 22, y - 18]], P.hair.s, LS);
  cel(g, [[x - 50, y + 10], [x + 30, y - 22], [x + 34, y - 16], [x - 46, y + 16]], { f: P.tram.f, s: P.tram.s, l: P.tram.l, lw: LS });
}

export const dang = [[134, 54, 46, 2], [154, 118, 62, 0], [200, 146, 78, 4], [300, 150, 92, 14], [420, 138, 86, 8], [560, 132, 84, 2], [650, 142, 88, 0], [740, 150, 92, -6], [900, 140, 86, -4]];
export function than(g, P, { view, K, lx }) {
  veThan(g, K, { f: P.ao.f, s: P.ao.s, so: [-24, -10], h: P.ao.h, ho: [8, 6], l: P.ao.l, lw: LW * 1.1 }, { lx, y1: Math.min(K.chan ?? 900, 740) });
  const co = matTruoc(K, [[-44, 134], [-22, 164], [0, 170], [22, 164], [44, 134]]); if (co) line(g, co, P.ao.l, LW);
  const khuy = matTruoc(K, [[0, 170], [4, 736]]); if (khuy) line(g, khuy, P.ao.l, LW * .8);
  for (const s of [-1, 1]) { const t = matTruoc(K, [[s * 40, 600, 1], [s * 104, 600, 1], [s * 104, 690, 1], [s * 40, 690, 1]], .1); if (t) line(g, path(t, true), P.ao.l, LW * .8); }   // hai túi áo
  if (K.chan) { const g2 = matTruoc(K, [[-150, 738], [150, 738]]); if (g2) line(g, g2, P.ao.l, LW); }
}
export function co(g, P, { view, K, ph = 0, wind = 0 }) {
  if (view === 'front') { tai(g, P, -66, 26, -1); tai(g, P, 66, 26, 1); }
  if (view === 'q') tai(g, P, -62, 26, -1);
  if (BUI[view]) bui(g, P, ...BUI[view]);
  // khăn rằn vắt quanh cổ, hai đầu rủ trước ngực
  const dx = DX[view], w = Math.sin(ph * TAU) * 4 * (.3 + wind);
  const vong = [[-60 + dx, 116], [0 + dx, 108], [56 + dx, 116], [60 + dx, 142], [0 + dx, 150], [-64 + dx, 142]];
  const duoi = [ribbon([[dx - 40, 140], [dx - 50 + w, 230], [dx - 46 + w * 1.4, 330]], u => 34 - 6 * u), ribbon([[dx + 30, 140], [dx + 46 + w, 220], [dx + 42 + w * 1.4, 300]], u => 32 - 6 * u)];
  for (const P2 of [...duoi, vong]) {
    cel(g, P2, { f: P.ran.f, s: P.ran.s, so: [-4, -5], l: P.ran.l, lw: LW * .9 });
    g.save(); g.clip(Array.isArray(P2) ? path(P2, true) : P2); g.fillStyle = P.o;
    g.globalAlpha = .85; for (let x = -120; x < 120; x += 18) g.fillRect(x + dx, 90, 5, 260); for (let y = 100; y < 340; y += 18) g.fillRect(dx - 130, y, 260, 5); g.globalAlpha = 1;
    g.restore();
  }
}
function tai(g, P, x, y, s) {
  const E = [[x, y - 16], [x + s * 10, y - 12], [x + s * 12, y + 2], [x + s * 6, y + 16], [x, y + 18]];
  cel(g, E, { f: P.skin.f, s: P.skin.s, sh: [[[x + s * 2, y - 8], [x + s * 7, y - 6], [x + s * 6, y + 8], [x + s * 2, y + 10]]], l: P.skin.l, lw: LS });
}
export const giua = TG.giua;
export const bangmau_o = { wind: .2 };

export const tay = { ao: 'ao', dai: 500 };
export const chan = { quan: 'quan', giay: 'giay', rong: 1.05, tu: 740 };

// tư thế riêng của phim "Đêm Bến Thành"
export const tuthe = {
  voi: { P: { co: [80, 40, 470], ban: 'mo', huong: [.1, -.1, 1] }, T: { co: [-30, 300, 160], ban: 'khum', huong: [0, -.4, .9], pole: [.4, 1, 0] } },   // với tay đòi lại
  om: {
    P: { co: [160, 190, 330], ban: 'xoe', huong: [1, 0, .2], pole: [-.6, .6, 0] },
    T: { co: [-80, 170, 340], ban: 'xoe', huong: [1, 0, .2], ngua: true, pole: [.6, .6, 0] },
  },
  'om-sap': {     // ôm giữ sạp: hai tay vòng ra trước thấp
    P: { co: [90, 300, 300], ban: 'xoe', huong: [.6, .4, .6], pole: [-.6, .6, 0] },
    T: { co: [-90, 300, 320], ban: 'xoe', huong: [.6, .4, .6], ngua: true, pole: [.6, .6, 0] },
  },
};
