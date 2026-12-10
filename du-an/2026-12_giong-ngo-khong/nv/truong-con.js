// Trường Con (nhân vật của "Vòng quay", thiết kế lại bằng nhanvat.js).
// Mặt, mắt, mũi, miệng giữ đúng head80 như nhân vật Tàu đêm. Riêng: mi con trai, mũ lưỡi trai trắng (mặt dưới lưỡi trai xanh rêu),
// kính đen (trễ được), ria rậm rủ hai khoé miệng, chòm râu dưới cằm, tóc mai, sơ mi trắng cộc tay phanh cổ, dây chuyền vàng (màu nhấn).
import { cel, poly, line, TAU, rgba, mix } from '../cel.js';
import { LS, LP, LW, bangMau, CO_TOC_NGAN } from '../nhanvat.js';
import { veThan, matTruoc } from '../than.js';

export const ten = 'Trường Con';

const BASE = {
  skin: { f: '#f6caa6', s: '#d39274', h: '#ffe6d2', l: '#5a2e2e' },
  blush: '#e8907a',
  hair: { f: '#2a2230', s: '#17121c', h: '#5e5070', l: '#0e0a12' },
  lash: '#2a2230',
  eye: { f: '#3a2a20', s: '#1e140e', h: '#8a6a50', l: '#100a06' },
  white_eye: '#f6f2ee',
  mouth: '#9a3b4a',
  cap: { f: '#f4f6fb', s: '#aeb8d2', h: '#ffffff', l: '#3c4668' },
  capUnder: { f: '#4f7a6a', s: '#33554a', l: '#1c3028' },
  shades: { f: '#191428', s: '#0c0a16', h: '#6a78b8', l: '#06050c' },
  frame: { f: '#3a3a48', l: '#14141c' },
  shirt: { f: '#f2f5fb', s: '#a9b4d0', h: '#ffffff', l: '#3a4568' },
  gold: { f: '#f0bd3c', s: '#a87418', h: '#fff2a8', l: '#5a3a08' },
  quan: { f: '#3a3c4e', s: '#24252f', h: '#5c5f78', l: '#0e0e16' },   // quần âu sẫm
  that: { f: '#3a2418', s: '#22140c', h: '#6a4630', l: '#0c0604' },   // thắt lưng da
};
export const mau = bangMau(BASE, {
  night: { skin: { f: '#e2bca6', s: '#957aa8', h: '#fbe8e2' } },
});

export const mat = { mi: 'nam' };

// ——— tóc: nằm dưới mũ; chỉ thấy tóc gáy ngắn (tóc mai vẽ ở móc giua). Không mái, không vầng sáng ———
export const toc = {
  front: { back: [[-74, -20], [-80, 14], [-72, 40], [72, 40], [80, 14], [74, -20], [0, -60]], cap: [[-76, -6], [-82, -44], [0, -104], [82, -44], [76, -6], [0, -24]], fringeShade: 112 },
  q: { back: [[-80, -24], [-88, 10], [-80, 40], [-40, 44], [-30, 0]], cap: [[-80, -6], [-86, -46], [0, -104], [62, -50], [56, -8], [0, -24]], fringeShade: 112 },
  side: { back: [[-30, -50], [-72, -30], [-76, 6], [-64, 34, 1], [-52, 24], [-40, 38, 1], [-24, 22], [-10, 10], [0, -40]], cap: [[-64, 10], [-72, -40], [0, -104], [66, -64], [70, -20]], fringeShade: 110, neck: CO_TOC_NGAN.side, gay: [[-78, -4], [-74, 26], [-64, 48, 1], [-56, 34], [-50, 62, 1], [-40, 40], [-30, 52, 1], [-20, 32], [-12, 18], [-12, -10]] },
};

// ——— biểu cảm: mắt sau kính nên cảm xúc nằm ở lông mày, miệng, vai; E.kinh = 0..1 kính trễ xuống mũi ———
export const bieucam = {
  ngau: { open: .8, lid: .4, brow: [3, -2, 1.5], mouth: 'set', look: [.2, .1] },
  noi: { open: .8, lid: .35, brow: [0, -1, 2], mouth: 'talk', look: [.2, .1] },
  nhech: { open: .7, lid: .45, brow: [4, -5, 1], mouth: 'smile', look: [.3, .1] },
  kinhtre: { open: .85, lid: .3, brow: [-3, -6, 3], mouth: 'smile', look: [.1, .25], kinh: 1 },
  ngac: { open: 1.1, lid: -.2, brow: [-9, -7, 4.5], mouth: 'oh', kinh: .6 },
};
export const bangmau_bieucam = [['NGẦU', 'ngau'], ['NÓI', 'noi'], ['NHẾCH MÉP', 'nhech'], ['KÍNH TRỄ', 'kinhtre']];

function tai(g, P, x, y, s) {
  const E = new Path2D(); E.ellipse(x, y, 9, 20, 0, 0, TAU); cel(g, E, { f: P.skin.f, s: P.skin.s, so: [s * 3, 0], l: P.skin.l, lw: LS });
}
// thân (khối chung than.js, dáng gầy): sơ mi trắng cộc tay sơ vin, nếp vải bóng cứng → thắt lưng da khoá vàng → quần âu sẫm.
// Đồ trên mặt trước viết như nhìn thẳng (u, y), tự quay theo góc.
export const dang = 'gay';
export function than(g, P, { view, K, lx }) {
  veThan(g, K, { f: P.quan.f, s: P.quan.s, so: [-24, -10], h: P.quan.h, l: P.quan.l, lw: LW * 1.1 }, { y0: 600, lx });
  veThan(g, K, { f: P.shirt.f, s: P.shirt.s, so: [-30, -10], h: P.shirt.h, ho: [8, 6], l: P.shirt.l, lw: LW * 1.1 }, { y1: 616, lx });
  for (const [u0, y0, u1, y1] of [[70, 232, 60, 330], [-100, 330, -92, 420], [-60, 520, -30, 600], [70, 520, 40, 600]]) { const p = matTruoc(K, [[u0, y0], [u1, y1]]); if (p) line(g, p, P.shirt.l, LW * .6); }
  if (!K.chan) for (const [u0, u1] of [[-60, -66], [56, 62]]) { const p = matTruoc(K, [[u0, 660], [u1, 900]]); if (p) line(g, p, P.quan.l, LW * .7); }   // ly quần
  const nep = matTruoc(K, [[4, 236], [8, 606]]); if (nep) line(g, nep, P.shirt.l, LW * .8);
  for (const y of [270, 340, 410, 480, 550]) { const [x, yy, k] = K.F(16, y); if (k > .1) { const b = new Path2D(); b.ellipse(x, yy, 4.5 * k, 4.5, 0, 0, TAU); cel(g, b, { f: P.shirt.f, l: P.shirt.l, lw: LS * .8 }); } }
  cel(g, K.dai(606, 634, 4), { f: P.that.f, s: P.that.s, so: [-8, -4], h: P.that.h, l: P.that.l, lw: LW });
  const khoa = matTruoc(K, [[-14, 606], [14, 606], [14, 636], [-14, 636]]); if (khoa) cel(g, khoa, { f: P.gold.f, s: P.gold.s, h: P.gold.h, l: P.gold.l, lw: LS });
  // cổ áo đứng phía sau gáy: rộng theo thân ở góc đang nhìn, cổ người cắm vào đây, không lơ lửng
  const cw = (K.hw(140) + 4) / 62, c0 = K.cx(140), dy = 0;
  cel(g, [[-62, 146], [-42, 116], [40, 116], [60, 146], [40, 156], [-40, 156]].map(([x, y]) => [c0 + x * cw, y + dy]), { f: P.shirt.f, s: P.shirt.s, so: [-8, -8], l: P.shirt.l, lw: LW });
}
// tai (sau mặt), cổ phanh (da ngực chữ V), dây chuyền vàng, cổ áo
export function co(g, P, { view, K }) {
  if (view === 'front') { tai(g, P, -66, 30, -1); tai(g, P, 66, 30, 1); }
  if (view === 'q') tai(g, P, -62, 30, -1);
  const V = matTruoc(K, [[-28, 130], [28, 130], [6, 236, 1]]); if (V) cel(g, V, { f: P.skin.f, l: P.skin.l, lw: LS });
  const dc = matTruoc(K, [[-26, 146], [-16, 180], [4, 200], [22, 180], [28, 146]]); if (dc) daychuyen(g, P, dc);
  for (const s of [-1, 1]) { const c = matTruoc(K, [[s * 24, 128, 1], [s * 66, 140], [s * 90, 160, 1], [s * 50, 184, 1], [s * 10, 232, 1], [s * 28, 168]]);
    if (c) cel(g, c, { f: P.shirt.f, s: P.shirt.s, so: [s * 6, -5], h: P.shirt.h, l: P.shirt.l, lw: LW }); }
}
function daychuyen(g, P, pts, size = 6.5) {
  const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  const n = 16;
  for (let k = 0; k <= n; k++) {
    let s = k / n * tot, i = 0; while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
    const u = s / seg[i], a = pts[i], b = pts[i + 1], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const Lk = new Path2D(); Lk.ellipse(x, y, size, size * (k % 2 ? .45 : .7), ang, 0, TAU);
    cel(g, Lk, { f: P.gold.f, s: P.gold.s, so: [2, 2], h: P.gold.h, ho: [-1.5, -1.5], l: P.gold.l, lw: LS * .9 });
  }
}
// tóc mai (và tai ở góc nghiêng): sau mũ tóc
export function giua(g, P, { view }) {
  const H = P.hair;
  if (view === 'side') {
    const E = new Path2D(); E.ellipse(-4, 30, 11, 20, .1, 0, TAU); cel(g, E, { f: P.skin.f, s: P.skin.s, so: [3, 0], l: P.skin.l, lw: LS });
    cel(g, [[10, -20, 1], [26, -18], [22, 26, 1], [12, 18]], { f: H.f, l: H.l, lw: LS });
  } else for (const s of view === 'front' ? [-1, 1] : [-1]) cel(g, [[s * 60, -20, 1], [s * 70, -14], [s * 68, 30, 1], [s * 62, 22]], { f: H.f, l: H.l, lw: LS });
}

// ——— ria, chòm râu, kính đen, mũ lưỡi trai (toạ độ trên mặt head80: mắt y 22, chân mũi 54, miệng 74, cằm 114) ———
const RIA = [[-4, 62], [0, 61, 1], [4, 62], [14, 63], [21, 68], [23, 82, 1], [19, 80], [16, 72], [8, 69], [0, 68, 1], [-8, 69], [-16, 72], [-19, 80], [-23, 82, 1], [-21, 68], [-14, 63]];
const RAU = [[-4, 106], [4, 106], [0, 118, 1]];
// góc 3/4: nửa gần (x<0) và nửa xa (x>0) co khác nhau, trục giữa mặt dời sang +cx
const Q = (cx, near, far) => ([x, y, s]) => s ? [cx + x * (x < 0 ? near : far), y, s] : [cx + x * (x < 0 ? near : far), y];
const KINH = {
  front: [[[-16, 6, 1], [-62, 6, 1], [-60, 24], [-50, 40], [-26, 42], [-17, 30]], [[16, 6, 1], [62, 6, 1], [60, 24], [50, 40], [26, 42], [17, 30]]],
  q: [[[2, 6, 1], [-46, 6, 1], [-44, 24], [-36, 40], [-14, 42], [-2, 30]], [[24, 4, 1], [48, 4, 1], [47, 20], [43, 34], [30, 36], [24, 26]]],
  side: [[[46, 4, 1], [70, 6, 1], [68, 24], [60, 34], [48, 26]]],
};
const MU = {   // mũ: đỉnh, đường may, nút, mặt dưới lưỡi trai, lưỡi trai
  front: {
    crown: [[-78, -10], [-84, -56], [-62, -96], [-22, -112], [22, -112], [62, -96], [84, -56], [78, -10], [44, -20], [0, -24], [-44, -20]],
    seams: [[[0, -111], [0, -25]], [[-40, -103], [-56, -16]], [[40, -103], [56, -16]]], button: [0, -111],
    under: [[-90, -4], [-44, 4], [0, 6], [44, 4], [90, -4], [84, 4], [0, 14], [-84, 4]],
    brim: [[-88, -14, 1], [-46, -26], [0, -30], [46, -26], [88, -14, 1], [92, -4, 1], [44, 4], [0, 6], [-44, 4], [-92, -4, 1]],
  },
  q: {
    crown: [[-84, -10], [-88, -56], [-64, -98], [-16, -112], [28, -108], [60, -88], [70, -50], [64, -12], [32, -20], [-10, -24], [-50, -20]],
    seams: [[[10, -110], [18, -26]], [[-34, -104], [-44, -18]], [[46, -96], [50, -18]]], button: [10, -110],
    under: [[-48, 0], [0, 4], [44, 4], [88, 0], [112, 8], [76, 16], [22, 16], [-32, 8]],
    brim: [[-52, -14, 1], [-10, -24], [40, -26], [86, -16], [114, -2, 1], [88, 2], [44, 6], [0, 6], [-52, -2, 1]],
  },
  side: {
    crown: [[-66, -6], [-76, -54], [-52, -98], [0, -112], [48, -100], [72, -66], [76, -20], [20, -18], [-30, -12]],
    seams: [[[-4, -111], [10, -18]], [[-42, -100], [-56, -10]]], button: [-2, -111],
    under: [[64, -26], [122, -22], [142, -12, 1], [124, -4], [68, -8]],
    brim: [[62, -28], [124, -26], [144, -16, 1], [126, -10], [66, -12]],
  },
};
export function truoc(g, P, { view, E, o, SO, hairSt }) {
  const rim = hairSt.rim, H = P.hair;
  // ria + chòm râu (vẽ đè lên miệng head80: ria che môi trên)
  if (view === 'side') {
    cel(g, [[66, 60], [78, 60, 1], [80, 65], [77, 74, 1], [73, 68], [66, 66]], { f: H.f, s: H.s, so: [-2, -2], l: H.l, lw: LS });
    cel(g, [[68, 98], [75, 97], [73, 108, 1]], { f: H.f, l: H.l, lw: LS * .7 });
  } else {
    const T = view === 'q' ? Q(24, .8, .5) : p => p;
    cel(g, RIA.map(T), { f: H.f, s: H.s, so: SO(3), h: H.h, hi: [[[-13, 64], [-4, 63], [-12, 66]].map(T)], l: H.l, lw: LS });
    cel(g, RAU.map(T), { f: H.f, l: H.l, lw: LS * .7 });
  }
  // kính đen (E.kinh: trễ xuống mũi, lộ mắt head80 phía trên)
  const low = (E.kinh || 0) * 24;
  g.save(); g.translate(0, low);
  for (const pts of KINH[view]) {
    const x0 = Math.min(...pts.map(p => p[0])), x1 = Math.max(...pts.map(p => p[0])), w = x1 - x0;
    cel(g, pts, { f: P.shades.f, s: P.shades.s, sh: [[[x0, 26], [x1, 20], [x1, 50], [x0, 50]]], l: P.shades.l, lw: LP * 1.2,
      clipFn: gg => {   // dải sáng cạnh cứng trên tròng kính + phản chiếu neon (o.reflect)
        gg.fillStyle = rgba(P.shades.h, .9); gg.fill(poly([[x0 + w * .2, 2], [x0 + w * .42, 2], [x0 + w * .16, 46], [x0 - w * .06, 46]]));
        gg.fillStyle = rgba(P.shades.h, .5); gg.fill(poly([[x0 + w * .55, 2], [x0 + w * .64, 2], [x0 + w * .4, 46], [x0 + w * .31, 46]]));
        if (o.reflect) { gg.fillStyle = rgba(o.reflect, .7); gg.fillRect(x0 + w * .55, 28, w * .3, 4); }
      } });
  }
  if (view === 'front') { line(g, [[-17, 12], [0, 9], [17, 12]], P.frame.f, 2.6); line(g, [[-64, 7], [64, 7]], P.frame.f, 2.2); }
  if (view === 'q') { line(g, [[-2, 12], [11, 9], [24, 10]], P.frame.f, 2.6); line(g, [[-46, 7], [-64, 14 - low * .6]], P.frame.f, 2.2); }
  if (view === 'side') line(g, [[46, 8], [0, 12 - low * .6], [-8, 22 - low]], P.frame.f, 3);
  g.restore();
  // mũ lưỡi trai
  const M = MU[view], st = { f: P.cap.f, s: P.cap.s, h: P.cap.h, l: P.cap.l, lw: LP, rim };
  cel(g, M.crown, { ...st, so: SO(9) });
  cel(g, M.under, { f: P.capUnder.f, l: P.capUnder.l, lw: LS });
  for (const sm of M.seams) line(g, sm, mix(P.cap.l, P.cap.s, .5), LS * .8);
  const B = new Path2D(); B.ellipse(M.button[0], M.button[1], 7, 4, 0, 0, TAU); cel(g, B, { f: P.cap.f, l: P.cap.l, lw: LS });
  cel(g, M.brim, { ...st, so: [0, -5] });
}
export const bangmau_o = { wind: 0 };

// cánh tay (tay.js): màu tay áo, độ dài tay áo tính từ vai (530 = dài tới cổ tay)
export const tay = { ao: 'shirt', dai: 530 };
// chân (chan.js): quần âu sẫm, giày da cùng màu thắt lưng
export const chan = { quan: 'quan', giay: 'that', tu: 632 };   // thân dừng ở mép dưới thắt lưng (606–634)
// cách đánh (vo.js): thế chung (người thường), màu khí lục lam
export const vo = { mau: '#6ad0ff' };
