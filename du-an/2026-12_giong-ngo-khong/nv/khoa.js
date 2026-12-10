// Khoa: cậu bé thám tử ~12 tuổi (nhân vật tự thiết kế, thử bộ vẽ nhanvat.js trên nhân vật không đội mũ).
// Mặt, mắt, mũi, miệng giữ đúng head80 như Tàu đêm; riêng: mi con trai, tóc nâu hạt dẻ mái hất sang phải, mắt xanh rêu,
// áo khoác vải dạ xanh ô liu có mũ trùm sau gáy và khuy gỗ, áo len cổ lọ đỏ rượu (màu nhấn).
import { cel, poly, line, TAU, rgba, mix } from '../cel.js';
import { LW, LS, LH, LP, bangMau, CO_TOC_NGAN } from '../nhanvat.js';
import { veThan, matTruoc, DX } from '../than.js';

export const ten = 'Khoa';

const BASE = {
  skin: { f: '#ffd9c4', s: '#e2a395', h: '#fff1e8', l: '#5a2e2e' },
  blush: '#ff9a9a',
  hair: { f: '#6a3a26', s: '#43231a', h: '#b0704e', l: '#2a120a' },
  lash: '#2a120a',
  eye: { f: '#4a6a3a', s: '#24381c', h: '#94b474', l: '#10200a' },
  white_eye: '#fbf8ff',
  mouth: '#9a3b4a',
  coat: { f: '#7d8a5a', s: '#57603c', h: '#a8b482', l: '#262c16' },
  sweater: { f: '#a8324a', s: '#76203a', h: '#d8607a', l: '#3a0a18' },
  wood: { f: '#c8945a', s: '#8a5e30', h: '#ecc28e', l: '#3a2410' },
  quan: { f: '#4a3a32', s: '#2e231e', h: '#6e5a4e', l: '#140e0a' },   // quần nhung nâu
  giay: { f: '#7a4a2a', s: '#4e2e18', h: '#a8704a', l: '#1e1008' },   // giày da bò
};
export const mau = bangMau(BASE, {
  night: { skin: { f: '#ecc8bc', s: '#9b82b4', h: '#fff2f2' }, blush: '#e0869a' },
});

export const mat = { mi: 'nam' };

// ——— tóc: khối và lọn theo head80, ngắn lại (tóc hai bên dừng ở dái tai), mái hất sang phải màn hình ———
const GAT = 14;   // độ hất của ngọn mái
const hat = L => [L[0], L[1], L[2], L[3], L[4] + GAT, L[5], L[6] + 3];
export const toc = {
  front: {
    back: [[-80, -20], [-84, 18], [-76, 44, 1], [-64, 36], [-56, 52, 1], [56, 52, 1], [64, 36], [76, 44, 1], [84, 18], [80, -20], [0, -60]],
    cap: [[-84, 8], [-90, -40], [-68, -84], [-26, -102], [26, -102], [68, -84], [90, -40], [84, 8], [66, -26], [0, -54], [-66, -26]],
    locks: [[-90, -52, -52, -72, -76, 6, -5], [-70, -74, -26, -86, -52, -2, -3], [-44, -86, -2, -92, -24, -8, 3], [-16, -92, 20, -90, 0, 10, 0], [4, -90, 44, -86, 22, -10, -3], [28, -82, 70, -70, 50, -2, 3], [52, -70, 90, -52, 78, 6, 5]].map(hat),
    strays: [[-6, -90, 2, 4, 6]],
    side: [[-76, -40, -58, -54, -74, 44, -6], [76, -40, 58, -54, 76, 44, 6]],
    halo: [0, -8, 74, 58, Math.PI * 1.1, Math.PI * 1.9, 8, 9],
  },
  q: {
    back: [[-78, -30], [-92, 16], [-84, 42, 1], [-72, 34], [-62, 52, 1], [-18, 56], [36, 44], [56, 20], [56, -20], [-10, -60]],
    cap: [[-88, 4], [-94, -44], [-70, -88], [-24, -104], [24, -100], [58, -78], [66, -46], [60, -8], [46, -30], [0, -54], [-58, -34]],
    locks: [[-96, -50, -60, -72, -84, 10, -6], [-76, -76, -34, -88, -58, -4, -4], [-50, -88, -6, -94, -28, -10, 2], [-20, -94, 18, -94, 8, 8, 2], [4, -94, 42, -86, 26, -8, 4], [26, -86, 62, -70, 46, -2, 5], [46, -72, 70, -52, 60, 4, 5]].map(hat),
    strays: [[-20, -92, -10, 2, 5]],
    side: [[-78, -44, -58, -58, -80, 44, -8], [56, -40, 62, -30, 60, 34, 6]],
    halo: [-12, -10, 72, 58, Math.PI * 1.12, Math.PI * 1.85, 8, 8],
  },
  side: {
    back: [[-20, -60], [-66, -40], [-76, 4], [-62, 30], [-16, 42], [-12, 20], [0, -40]],
    neck: CO_TOC_NGAN.side, gay: [[-80, -4], [-76, 26], [-66, 46, 1], [-58, 34], [-50, 60, 1], [-40, 42], [-28, 54, 1], [-20, 34], [-12, 20], [-12, -10]],
    cap: [[-64, 18], [-74, -30], [-58, -78], [-18, -100], [30, -96], [64, -74], [76, -46], [64, -40], [30, -58], [-4, -40], [-12, 0], [-38, 28]],
    locks: [[10, -96, 40, -88, 64, -6, 5], [30, -90, 58, -76, 80, -2, 6], [42, -80, 76, -60, 88, -4, 8], [52, -66, 80, -46, 84, 6, 6]],
    strays: [[40, -86, 72, 6, 6]],
    side: [[2, -60, 22, -50, 14, 34, 8]],
    halo: [0, -10, 66, 58, Math.PI * 1.1, Math.PI * 1.82, 8, 8],
  },
};

// ——— biểu cảm riêng ———
export const bieucam = {
  suyluan: { open: .8, lid: .38, brow: [6, -4, 1], mouth: 'set', look: [.45, -.3] },
  phathien: { open: 1.1, lid: -.15, brow: [-7, -8, 4], mouth: 'talk', iris: .85 },
  tutin: { open: .78, lid: .32, brow: [3, -6, 1.5], mouth: 'smile', look: [.3, .05] },
};
export const bangmau_bieucam = [['SUY LUẬN', 'suyluan'], ['PHÁT HIỆN', 'phathien'], ['TỰ TIN', 'tutin'], ['NÓI', 'talk']];

function tai(g, P, x, y, s) {   // s = 1 tai bên phải màn hình, -1 bên trái
  const E = [[x, y - 16], [x + s * 10, y - 12], [x + s * 12, y + 2], [x + s * 6, y + 16], [x, y + 18]];
  cel(g, E, { f: P.skin.f, s: P.skin.s, sh: [[[x + s * 2, y - 8], [x + s * 7, y - 6], [x + s * 6, y + 8], [x + s * 2, y + 10]]], l: P.skin.l, lw: LS });
}

// ——— thân (khối chung than.js, dáng trẻ con): mũ trùm sau gáy → áo khoác dạ dài tới đùi → vạt áo len lộ giữa → khuy gỗ có quai dây ———
export const dang = 'tre';
export function than(g, P, { view, K, lx }) {
  const cw = (K.hw(140) + 8) / 76, c0 = K.cx(140);   // mũ trùm sau gáy: rộng theo thân ở góc đang nhìn
  cel(g, [[-78, 156], [-70, 112], [-30, 98], [30, 98], [66, 112], [74, 156]].map(([x, y]) => [c0 + x * cw, y]), { f: P.coat.s, s: mix(P.coat.s, '#000000', .25), so: [0, -8], l: P.coat.l, lw: LW });
  veThan(g, K, { f: P.coat.f, s: P.coat.s, so: [-26, -10], h: P.coat.h, ho: [8, 6], l: P.coat.l, lw: LW * 1.1 }, { lx });
  const len = matTruoc(K, [[-24, 140], [24, 140], [18, 900, 1], [-18, 900, 1]]);
  if (len) cel(g, len, { f: P.sweater.f, s: P.sweater.s, sh: [matTruoc(K, [[-24, 140], [-10, 140], [-6, 900], [-18, 900]])].filter(Boolean), l: P.sweater.l, lw: LS });
  for (const s of [-1, 1]) { const m = matTruoc(K, [[s * 24, 140], [s * 20, 900]]); if (m) line(g, m, P.coat.l, LW * .9); }
  for (const [u, y0] of [[-96, 640], [96, 640]]) { const t = matTruoc(K, [[u - 30, y0], [u + 30, y0], [u + 30, y0 + 90], [u - 30, y0 + 90]]); if (t) cel(g, t, { f: P.coat.f, s: P.coat.s, l: P.coat.l, lw: LS }); }   // túi áo
  for (const y of [228, 300, 372, 444, 516]) {   // khuy gỗ: thanh gỗ ngang + quai dây hai bên
    const [x, yy, k] = K.F(0, y); if (k < .1) continue;
    const q1 = matTruoc(K, [[-30, y - 6], [-14, y]]), q2 = matTruoc(K, [[30, y - 6], [14, y]]);
    line(g, q1, P.wood.l, 2.4); line(g, q2, P.wood.l, 2.4);
    const T = new Path2D(); T.ellipse(x, yy, 15 * k, 5, 0, 0, TAU);
    cel(g, T, { f: P.wood.f, s: P.wood.s, sh: [[[x - 16, yy + 1], [x + 16, yy + 1], [x + 16, yy + 6], [x - 16, yy + 6]]], l: P.wood.l, lw: LS });
  }
}
// tai + cổ lọ len (gân dọc)
export function co(g, P, { view }) {
  if (view === 'front') { tai(g, P, -66, 26, -1); tai(g, P, 66, 26, 1); }
  if (view === 'q') tai(g, P, -62, 26, -1);
  const dx = DX[view];
  const l = { front: -38, q: -42, side: -46 }[view], r = { front: 38, q: 44, side: 52 }[view];   // phải đủ rộng để che chân cổ ở mọi góc
  const C = [[l + dx, 112], [dx, 106], [r + dx, 112], [r + 3 + dx, 142], [dx, 148], [l - 3 + dx, 142]];
  cel(g, C, { f: P.sweater.f, s: P.sweater.s, so: [-4, -8], h: P.sweater.h, ho: [0, 3], l: P.sweater.l, lw: LW,
    clipFn: gg => { gg.strokeStyle = rgba(P.sweater.l, .45); gg.lineWidth = 2; for (let x = l; x <= r; x += 9) { gg.beginPath(); gg.moveTo(x + dx, 100); gg.lineTo(x + dx, 156); gg.stroke(); } } });
}
// góc nghiêng: tai nằm trên mặt
export function giua(g, P, { view }) {
  if (view === 'side') { const x = -2, y = 28; cel(g, [[x + 10, y - 18], [x - 4, y - 14], [x - 8, y + 2], [x - 2, y + 18], [x + 10, y + 16]], { f: P.skin.f, s: P.skin.s, sh: [[[x + 6, y - 10], [x - 2, y - 6], [x, y + 8], [x + 6, y + 10]]], l: P.skin.l, lw: LS }); }
}

export const bangmau_o = { wind: .2 };

// cánh tay (tay.js): màu tay áo, độ dài tay áo tính từ vai (530 = dài tới cổ tay)
export const tay = { ao: 'coat', dai: 530 };
// chân (chan.js): quần nhung, giày da; áo khoác dạ phủ tới đùi nên chân mọc ra dưới gấu áo (y 900)
export const chan = { quan: 'quan', giay: 'giay', tu: 900 };
