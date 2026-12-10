// Nhân vật demo của gốc viết lại thành file thiết kế (để kiểm nhanvat.js: phải vẽ ra giống head80 từng điểm ảnh).
// Dùng được trong phim; cũng là điểm xuất phát khi thiết kế nhân vật mới (chép file này).
import { cel, poly, ribbon, flutter, line, TAU, mix, LWK } from '../cel.js';
import { LW, LS, LP } from '../nhanvat.js';
import { veThan, matTruoc } from '../than.js';
import { PAL } from '../pal.js';

export const mau = PAL;   // bảng màu theo ánh sáng: nhân vật mới dùng bangMau(BASE, rieng) của nhanvat.js
export const mat = { mi: 'nu' };
// hình khối tóc theo góc: back (tóc sau), cap (mũ tóc), locks (lọn mái [gốc x0,y0,x1,y1, ngọn x,y, cong]), strays (sợi lẻ), side (tóc hai bên), halo (vầng sáng)
export const toc = {
  front: {
    back: [[-80, -20], [-84, 30], [-74, 70], [-40, 84], [40, 84], [74, 70], [84, 30], [80, -20], [0, -60]],
    cap: [[-84, 8], [-90, -40], [-68, -84], [-26, -102], [26, -102], [68, -84], [90, -40], [84, 8], [66, -26], [0, -54], [-66, -26]],
    locks: [[-52, -82, -20, -90, -38, -10, 0], [20, -90, 52, -82, 40, -8, 0], [-90, -52, -52, -72, -76, 6, -5], [-70, -74, -26, -86, -52, -2, -3], [-44, -86, -2, -92, -24, -12, 3], [-16, -92, 20, -90, 0, 14, 0], [4, -90, 44, -86, 22, -14, -3], [28, -82, 70, -70, 50, -2, 3], [52, -70, 90, -52, 78, 6, 5]],
    strays: [[-6, -90, -16, 6, 6], [30, -84, 36, 0, -5]],
    side: [[-76, -40, -58, -54, -70, 104, -8], [76, -40, 58, -54, 70, 104, 8]],
    halo: [0, -8, 74, 58, Math.PI * 1.1, Math.PI * 1.9, 8, 9],
    goggles: [[-22, -96, 20], [22, -96, 20]],
  },
  q: {
    back: [[-78, -30], [-92, 20], [-86, 70], [-56, 88], [-18, 80], [36, 62], [56, 20], [56, -20], [-10, -60]],
    cap: [[-88, 4], [-94, -44], [-70, -88], [-24, -104], [24, -100], [58, -78], [66, -46], [60, -8], [46, -30], [0, -54], [-58, -34]],
    locks: [[-56, -86, -24, -94, -40, -8, 0], [0, -96, 28, -90, 18, -10, 0], [-96, -50, -60, -72, -84, 10, -6], [-76, -76, -34, -88, -58, -4, -4], [-50, -88, -6, -94, -28, -14, 2], [-20, -94, 18, -94, 8, 12, 2], [4, -94, 42, -86, 26, -12, 4], [26, -86, 62, -70, 46, -2, 5], [46, -72, 70, -52, 60, 4, 5]],
    strays: [[-20, -92, -34, 4, 5], [20, -92, 30, -2, -4]],
    side: [[-78, -44, -58, -58, -76, 106, -10], [56, -40, 62, -30, 58, 72, 8]],
    halo: [-12, -10, 72, 58, Math.PI * 1.12, Math.PI * 1.85, 8, 8],
    goggles: [[-12, -100, 20], [30, -96, 13]],
  },
  side: {
    back: [[-20, -60], [-60, -40], [-62, 10], [-46, 36], [-16, 42], [-12, 20], [0, -40]],
    cap: [[-64, 18], [-74, -30], [-58, -78], [-18, -100], [30, -96], [64, -74], [76, -46], [64, -40], [30, -58], [-4, -40], [-12, 0], [-38, 28]],
    locks: [[10, -96, 40, -88, 60, -4, 4], [30, -90, 58, -76, 78, 0, 6], [42, -80, 76, -60, 86, -6, 8], [52, -66, 80, -46, 82, 6, 6]],
    strays: [[40, -86, 70, 10, 6]],
    side: [[2, -60, 22, -50, 16, 64, 10]],
    halo: [0, -10, 66, 58, Math.PI * 1.1, Math.PI * 1.82, 8, 8],
    goggles: [[56, -84, 12]],
  },
};

// đuôi tóc (vẽ sau cùng phía sau)
export function sau(g, P, { view, o, ph, wind, hairSt, SO }) {
  if (o.ponytail === false) return;
  const px = view === 'front' ? 0 : view === 'q' ? -54 : -50, py = view === 'front' ? -40 : -80;
  for (let k = 0; k < 4; k++) {
    let ang;
    if (view === 'front') ang = Math.PI / 2 + (k < 2 ? 1 : -1) * (.28 + (k % 2) * .16) - Math.sin(ph * TAU + k) * .05 * wind;
    else ang = (Math.PI + .25 - k * .12) * wind + (Math.PI / 2 + .45 - k * .1) * (1 - wind);
    const len = view === 'front' ? 200 - (k % 2) * 30 : 300 - k * 40;
    const sp = flutter(px + (view === 'front' ? (k < 2 ? -44 : 44) : (k - 1.5) * 6), py + k * 5, ang, len, 14, (10 + k * 5) * wind + 3, 1, ph * TAU + k * 1.9, (view === 'front' ? 0 : -(10 + k * 20)) * wind);
    cel(g, ribbon(sp, u => Math.pow(1 - u, .85) * (view === 'front' ? 46 : 60 - k * 8) + 1), { ...hairSt, f: k === 2 || k === 1 ? P.hair.s : P.hair.f, so: SO(8) });
  }
}
// thân (khối chung than.js, dáng gầy như vai head80): áo khoác có sọc trên vai, dài tới đùi + cổ áo đứng.
// Khác head80 của gốc ở phần thân: head80 là tượng bán thân cắt ở y 330; đầu, mặt, tóc vẫn giống từng điểm ảnh.
export const dang = 'gay';
export function than(g, P, { view, K, lx }) {
  const dx = K.dx;
  const soc = [-1, 1].map(s => matTruoc(K, [[s * 172, 214], [s * 156, 190], [s * 138, 900], [s * 160, 900]])).filter(Boolean);   // sọc dọc hai bên
  veThan(g, K, { f: P.jacket.f, s: P.jacket.s, so: [-30, -10], h: P.jacket.h, ho: [8, 6], l: P.jacket.l, lw: LW * 1.1,
    clipFn: gg => { gg.fillStyle = P.stripe.f; for (const p of soc) gg.fill(poly(p)); } }, { lx });
  const cw = (K.hw(140) + 4) / 62, c0 = K.cx(140);
  cel(g, [[-64, 146], [-40, 120], [40, 120], [62, 146], [40, 160], [-40, 160]].map(([x, y]) => [c0 + x * cw, y]), { f: P.jacket.f, s: P.jacket.s, so: [-8, -8], l: P.jacket.l, lw: LW });
  const kh = matTruoc(K, [[2, 158], [6, 900]]); if (kh) line(g, kh, P.jacket.l, LW);
}
// khăn quàng (vẽ sau cổ)
export function co(g, P, { view, E }) {
  const dx = view === 'front' ? 0 : view === 'q' ? -14 : -34, dy = (E.shoulders || 0) * .5;
  cel(g, [[-44 + dx, 126 + dy], [-20 + dx, 121 + dy], [30 + dx, 123 + dy], [50 + dx, 127 + dy], [51 + dx, 134 + dy], [26 + dx, 137 + dy], [-20 + dx, 135 + dy], [-45 + dx, 133 + dy]], { f: P.scarf.f, s: P.scarf.s, so: [-4, -8], h: P.scarf.h, ho: [0, 3], l: P.scarf.l, lw: LW,
    sh: [[[-4 + dx, 120 + dy], [4 + dx, 137 + dy], [-4 + dx, 138 + dy], [-12 + dx, 120 + dy]], [[30 + dx, 122 + dy], [36 + dx, 137 + dy], [30 + dx, 138 + dy], [24 + dx, 122 + dy]]] });
  cel(g, [[12 + dx, 133 + dy], [32 + dx, 135 + dy], [38 + dx, 196], [26 + dx, 210], [16 + dx, 190]], { f: P.scarf.f, s: P.scarf.s, so: [-5, -4], l: P.scarf.l, lw: LW });
  line(g, [[18 + dx, 152 + dy], [24 + dx, 192]], P.scarf.l, LW * .6);
}
// sau mũ tóc, trước tóc hai bên: dây buộc tóc, quai tai nghe
export function giua(g, P, { view, o, tai, SO }) {
  if (view !== 'front' && o.ponytail !== false) { const px = view === 'q' ? -54 : -50; cel(g, [[px - 14, -92], [px + 6, -96], [px + 12, -72], [px - 8, -66]], { f: P.magenta.f, s: P.magenta.s, so: SO(3), l: P.magenta.l, lw: LS }); }
  if (o.headset !== false) { const [cx, cy] = tai; line(g, [[cx + 2, cy - 12], [cx + 8, -64], [cx + 34, -100]], P.phone.f, 5); }
}
// đồ trên đầu: kính bảo hộ, tai nghe, micro
export function truoc(g, P, { view, T: Hh, o, lx, ly, SO, tai }) {
  for (const [x, y, rw] of Hh.goggles) {
    const L = new Path2D(); L.ellipse(x, y, rw, rw * .66, 0, 0, TAU);
    cel(g, L, { f: P.lens.f, s: P.lens.s, sh: [[[x - rw, y], [x + rw, y - 4], [x + rw, y + rw], [x - rw, y + rw]]], l: '#141420', lw: LP, h: P.lens.h, hi: [[[x - rw * .6, y - rw * .35], [x - rw * .1, y - rw * .5], [x - rw * .4, y]]] });
    g.strokeStyle = P.chrome.s; g.lineWidth = 2.6 * LWK.k; g.beginPath(); g.ellipse(x, y, rw + 2.5, rw * .66 + 2.5, 0, 0, TAU); g.stroke();
  }
  if (Hh.goggles.length === 2) { const [a, b] = Hh.goggles; cel(g, poly([[a[0] + a[2], a[1] - 4], [b[0] - b[2], b[1] - 4], [b[0] - b[2], b[1] + 4], [a[0] + a[2], a[1] + 4]]), { f: P.strap.f, l: '#141420', lw: LW }); }
  if (o.headset !== false) {
    const [cx, cy] = tai;
    const cup = new Path2D(); cup.ellipse(cx, cy, 14, 20, 0, 0, TAU);
    cel(g, cup, { f: P.phone.f, s: P.phone.s, so: SO(3), h: P.phone.h, ho: [-lx * 2, -ly * 2], l: '#08080c', lw: LP });
    const mx = view === 'side' ? 70 : view === 'q' ? 8 : -10, my = view === 'side' ? 80 : 86;
    line(g, [[cx + 6, cy + 14], [(cx + mx) / 2, my + 2], [mx, my]], P.phone.f, 3);
    const mic = new Path2D(); mic.ellipse(mx, my, 6, 4.5, 0, 0, TAU); cel(g, mic, { f: P.phone.h, l: '#08080c', lw: LW * .8 });
    g.fillStyle = '#ff9a3c'; g.beginPath(); g.arc(cx, cy, 3, 0, TAU); g.fill();
  }
}

// cánh tay (tay.js): màu tay áo, độ dài tay áo tính từ vai (530 = dài tới cổ tay)
export const tay = { ao: 'jacket', dai: 530 };
// chân (chan.js): bảng màu PAL của gốc không có quần, dùng màu quần mặc định của chan.js; áo khoác dài tới đùi
export const chan = { tu: 900 };
