// Thám tử nhí (nhân vật riêng của "Vòng quay", thiết kế lại bằng nhanvat.js).
// Mặt, mắt, miệng giữ đúng head80 như nhân vật Tàu đêm; riêng: mi con trai, tóc, mũ, áo.
// Cậu bé ~10 tuổi: mũ thám tử kẻ ô nâu (hai vành, tai mũ buộc lên đỉnh), tóc nâu đen ngắn có mái nhọn, mắt nâu to,
// áo khoác dài màu be cổ dựng, khăn quàng vàng mù tạt (màu nhấn, nổi ở mọi bộ ánh sáng).
import { cel, poly, line, TAU, rgba, mix, LWK, path } from '../cel.js';
import { LW, LS, LH, LP, bangMau, CO_TOC_NGAN } from '../nhanvat.js';
import { veThan, matTruoc, DX } from '../than.js';

export const ten = 'Thám tử nhí';

// ——— màu chuẩn ban ngày → các bộ ánh sáng ———
const BASE = {
  skin: { f: '#ffd9c4', s: '#e2a395', h: '#fff1e8', l: '#5a2e2e' },
  blush: '#ff9a9a',
  hair: { f: '#4a3428', s: '#2c1d16', h: '#8a6650', l: '#22140e' },
  lash: '#2c1d16',
  eye: { f: '#5a3a24', s: '#2e1c10', h: '#b58a5e', l: '#1a0e06' },
  white_eye: '#fbf8ff',
  mouth: '#9a3b4a',
  deer: { f: '#8a5a3a', s: '#5e3a22', h: '#c08a62', l: '#2e1a0e' },
  check: '#5a3420',
  coat: { f: '#d8bf8e', s: '#a98a5e', h: '#f3e2bc', l: '#4e3a1e' },
  scarf: { f: '#e6a822', s: '#b07812', h: '#ffd970', l: '#5a3a06' },
  quan: { f: '#5a4a3a', s: '#3a2e24', h: '#7e6a56', l: '#18120c' },   // quần nâu
  giay: { f: '#3a2a22', s: '#22180f', h: '#6a5040', l: '#0a0604' },   // giày da sẫm
};
export const mau = bangMau(BASE, {
  night: { skin: { f: '#ecc8bc', s: '#9b82b4', h: '#fff2f2' }, blush: '#e0869a' },   // da ban đêm chỉ định tay (nhân màu làm mặt hồng)
});

// ——— mặt: giữ đúng head80 (như Tàu đêm); chỉ đổi kiểu mi sang mi con trai ———
export const mat = { mi: 'nam' };

// ——— tóc (phần lớn nằm dưới mũ: chỉ thấy mái nhọn dưới vành, tóc mai, tóc gáy) ———
export const toc = {
  front: {
    back: [[-74, -20], [-80, 14], [-74, 36, 1], [-66, 30], [-58, 44, 1], [58, 44, 1], [66, 30], [74, 36, 1], [80, 14], [74, -20], [0, -60]],
    cap: [[-76, 0], [-82, -40], [-62, -80], [-24, -96], [24, -96], [62, -80], [82, -40], [76, 0], [60, -30], [0, -48], [-60, -30]],
    locks: [[-66, -38, -36, -46, -54, 2, -3], [-42, -46, -10, -50, -26, 8, 2], [-14, -50, 18, -50, 2, 6, 1], [12, -50, 44, -46, 28, 8, 3], [38, -46, 68, -38, 56, 2, 4]],
    strays: [[-4, -50, -10, 12, 4]],
    side: [[-74, -26, -60, -34, -70, 22, -3], [74, -26, 60, -34, 70, 22, 3]],
    fringeShade: 66,
  },
  q: {
    back: [[-80, -30], [-88, 8], [-82, 34, 1], [-72, 28], [-64, 44, 1], [-20, 50], [30, 40], [50, 20], [50, -20], [-10, -60]],
    cap: [[-84, 0], [-90, -44], [-68, -84], [-24, -100], [22, -96], [54, -76], [62, -46], [56, -10], [44, -30], [0, -50], [-56, -32]],
    locks: [[-70, -34, -42, -44, -60, 4, -4], [-48, -44, -16, -50, -34, 9, 0], [-20, -50, 12, -50, -4, 7, 2], [8, -50, 38, -44, 24, 8, 4], [32, -44, 56, -32, 50, 2, 5]],
    strays: [[-14, -50, -22, 10, 4]],
    side: [[-80, -28, -62, -36, -76, 24, -4], [50, -26, 56, -16, 55, 16, 4]],
    fringeShade: 66,
  },
  side: {
    back: [[-30, -60], [-72, -36], [-78, 4], [-70, 30, 1], [-58, 24], [-50, 44, 1], [-38, 34], [-26, 50, 1], [-12, 30], [0, -40]],
    neck: CO_TOC_NGAN.side, gay: [[-80, -4], [-76, 26], [-66, 46, 1], [-58, 34], [-50, 60, 1], [-40, 42], [-28, 54, 1], [-20, 34], [-12, 20], [-12, -10]],
    cap: [[-64, 18], [-74, -30], [-58, -78], [-18, -100], [30, -96], [64, -74], [76, -46], [64, -40], [30, -58], [-4, -40], [-12, 0], [-38, 28]],
    locks: [[28, -46, 52, -40, 64, 4, 4], [44, -40, 68, -28, 78, 8, 5]],
    strays: [],
    side: [[6, -34, 22, -32, 18, 22, 4]],
    fringeShade: 64,
  },
};

// ——— biểu cảm riêng (thêm vào bộ chung EXPR) ———
export const bieucam = {
  quyettam: { open: 1, lid: .2, brow: [7, -3, 1], mouth: 'set', look: [.3, 0] },
  het: { open: 1.05, lid: .1, brow: [9, -4, 1], mouth: 'het' },
  hoang: { open: 1.15, lid: -.2, brow: [-8, -6, 4], mouth: 'oh', iris: .8, sweat: true },
  nuot: { open: .9, lid: .15, brow: [-8, -6, 4], mouth: 'nuot', sweat: true },
};
export const bangmau_bieucam = [['QUYẾT TÂM', 'quyettam'], ['HÉT', 'het'], ['CƯỜI', 'smileopen'], ['HOẢNG', 'hoang']];

// kiểu miệng riêng: hét (miệng mở to, răng trên, lưỡi), nuốt khan (đường lượn sóng)
export const mieng = {
  het(g, P, { view, V }) {
    if (view === 'side') {
      const MP = path([[69, 66, 1], [79, 64], [77, 84], [70, 79]]); g.fillStyle = '#5a1a2a'; g.fill(MP); g.strokeStyle = P.skin.l; g.lineWidth = LS * LWK.k; g.stroke(MP); return;
    }
    const mx = V.mouth.x, my = V.mouth.y - 2, k = V.mouth.fs;
    const MP = path([[mx - 14 * k, my - 4, 1], [mx, my - 6], [mx + 14 * k, my - 4, 1], [mx + 10 * k, my + 14], [mx, my + 18], [mx - 10 * k, my + 14]]);
    g.save(); g.clip(MP); g.fillStyle = '#5a1a2a'; g.fill(MP); g.fillStyle = '#e0707a'; g.beginPath(); g.ellipse(mx, my + 18, 9 * k, 6, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(mx - 20, my - 12, 40, 9); g.restore();
    g.strokeStyle = P.skin.l; g.lineWidth = LS * LWK.k; g.lineJoin = 'round'; g.stroke(MP);
  },
  nuot(g, P, { view, V }) {
    if (view === 'side') { line(g, [[69, 70], [73, 68], [77, 70]], P.skin.l, LS); return; }
    const mx = V.mouth.x, my = V.mouth.y;
    line(g, [[mx - 10, my + 2], [mx - 4, my - 2], [mx + 2, my + 2], [mx + 8, my - 2], [mx + 12, my + 2]], P.skin.l, LS);
  },
};

// ——— tai (mũ buộc tai lên nên thấy tai) ———
function tai(g, P, x, y, s) {   // s = 1 tai bên phải màn hình, -1 bên trái
  const E = [[x, y - 16], [x + s * 10, y - 12], [x + s * 12, y + 2], [x + s * 6, y + 16], [x, y + 18]];
  cel(g, E, { f: P.skin.f, s: P.skin.s, sh: [[[x + s * 2, y - 8], [x + s * 7, y - 6], [x + s * 6, y + 8], [x + s * 2, y + 10]]], l: P.skin.l, lw: LS });
}

// ——— thân (khối chung than.js, dáng trẻ con): áo khoác be dài tới đùi, hàng khuy, đai lưng ———
export const dang = 'tre';
export function than(g, P, { view, K, lx }) {
  veThan(g, K, { f: P.coat.f, s: P.coat.s, so: [-26, -10], h: P.coat.h, ho: [8, 6], l: P.coat.l, lw: LW * 1.1 }, { lx });
  const nep = matTruoc(K, [[-2, 170], [-8, 900]]); if (nep) line(g, nep, P.coat.l, LW * .8);
  cel(g, K.dai(580, 606, 4), { f: P.coat.s, s: mix(P.coat.s, '#000000', .2), l: P.coat.l, lw: LW });   // đai lưng cùng màu áo
  for (const y of [222, 290, 358, 426, 494, 660, 740]) { const [x, yy, k] = K.F(16, y); if (k > .1) { const b = new Path2D(); b.ellipse(x, yy, 5.5 * k, 5.5, 0, 0, TAU); cel(g, b, { f: P.coat.s, l: P.coat.l, lw: LS * .8 }); } }
}
// tai (sau cổ, trước mặt: mép mặt che một nửa tai) + khăn quàng vàng + cổ áo dựng
export function co(g, P, { view, SO, K }) {
  if (view === 'front') { tai(g, P, -66, 26, -1); tai(g, P, 66, 26, 1); }
  if (view === 'q') tai(g, P, -62, 26, -1);
  const dx = DX[view];
  cel(g, [[-50 + dx, 116], [0 + dx, 106], [46 + dx, 116], [50 + dx, 136], [0 + dx, 144], [-54 + dx, 136]], { f: P.scarf.f, s: P.scarf.s, so: [-4, -7], h: P.scarf.h, ho: [0, 3], l: P.scarf.l, lw: LW,
    sh: [[[-6 + dx, 106], [2 + dx, 144], [-6 + dx, 145], [-14 + dx, 106]]] });
  cel(g, [[8 + dx, 138], [30 + dx, 140], [36 + dx, 200], [24 + dx, 214], [14 + dx, 192]], { f: P.scarf.f, s: P.scarf.s, so: [-5, -4], l: P.scarf.l, lw: LW });
  for (const s of [-1, 1]) { const c = matTruoc(K, [[s * 40, 128, 1], [s * 72, 136], [s * 100, 150, 1], [s * 66, 176, 1], [s * 54, 214, 1], [s * 30, 150]]);   // cổ áo dựng, quay theo thân
    if (c) cel(g, c, { f: P.coat.f, s: P.coat.s, so: [s * 6, -5], h: P.coat.h, l: P.coat.l, lw: LW }); }
}
// góc nghiêng: tai nằm trên mặt (vẽ sau mũ tóc, trước tóc mai)
export function giua(g, P, { view }) {
  if (view === 'side') { const s = -1, x = -2, y = 28; cel(g, [[x + 10, y - 18], [x - 4, y - 14], [x - 8, y + 2], [x - 2, y + 18], [x + 10, y + 16]], { f: P.skin.f, s: P.skin.s, sh: [[[x + 6, y - 10], [x - 2, y - 6], [x, y + 8], [x + 6, y + 10]]], l: P.skin.l, lw: LS }); }
}

// ——— mũ thám tử: vòm + vành trước + vành sau + tai mũ gập lên buộc nơ trên đỉnh; vải kẻ ô cắt trong hình ———
const checks = P => gg => {
  gg.strokeStyle = rgba(P.check, .8); gg.lineWidth = 3 * LWK.k;
  for (let x = -140; x <= 140; x += 22) { gg.beginPath(); gg.moveTo(x, -140); gg.lineTo(x + 30, 20); gg.stroke(); }
  gg.strokeStyle = rgba(P.check, .55);
  for (let y = -140; y <= 20; y += 22) { gg.beginPath(); gg.moveTo(-140, y); gg.lineTo(140, y + 10); gg.stroke(); }
};
const HAT = {
  front: {
    back: null,
    dome: [[-80, -26], [-86, -64], [-58, -104], [0, -118], [58, -104], [86, -64], [80, -26], [0, -36]],
    visor: [[-60, -34], [0, -44], [60, -34], [68, -18, 1], [0, -12], [-68, -18, 1]],
    flaps: [[[-58, -52], [-84, -58], [-80, -88], [-54, -82]], [[58, -52], [84, -58], [80, -88], [54, -82]]],
    bow: [0, -116],
  },
  q: {
    back: [[-80, -32], [-106, -26], [-102, -12, 1], [-74, -22]],
    dome: [[-88, -30], [-94, -70], [-64, -108], [-10, -120], [40, -108], [64, -76], [62, -36], [12, -42]],
    visor: [[-30, -40], [22, -48], [62, -38], [80, -20, 1], [26, -14], [-34, -22, 1]],
    flaps: [[[-66, -54], [-92, -60], [-90, -90], [-62, -86]], [[46, -58], [60, -62], [58, -84], [44, -82]]],
    bow: [-12, -118],
  },
  side: {
    back: [[-76, -30], [-104, -20], [-102, -6, 1], [-70, -18]],
    dome: [[-80, -24], [-84, -64], [-54, -104], [0, -116], [50, -102], [72, -66], [72, -28], [0, -36]],
    visor: [[58, -36], [106, -28], [112, -12, 1], [60, -20]],
    flaps: [[[-24, -46], [12, -50], [10, -86], [-22, -82]]],
    bow: [-4, -114],
  },
};
export function truoc(g, P, { view, o, SO, hairSt }) {
  if (o.noHat) return;
  const H = HAT[view], st = { f: P.deer.f, s: P.deer.s, so: SO(8), h: P.deer.h, l: P.deer.l, lw: LP, rim: hairSt.rim, clipFn: checks(P) };
  if (H.back) cel(g, H.back, { ...st, so: SO(4) });
  cel(g, H.dome, st);
  for (const F of H.flaps) cel(g, F, { ...st, so: SO(4), sh: [[F[0], F[1], [F[1][0], F[1][1] + 8], [F[0][0], F[0][1] + 8]]] });
  cel(g, H.visor, { ...st, so: [0, -5] });
  const [bx, by] = H.bow;   // nơ buộc tai mũ
  for (const s of [-1, 1]) cel(g, [[bx, by], [bx + s * 20, by - 12], [bx + s * 22, by + 4, 1]], { f: P.deer.s, l: P.deer.l, lw: LS });
  cel(g, [[bx - 4, by - 4], [bx + 4, by - 4], [bx + 4, by + 4], [bx - 4, by + 4]], { f: P.deer.s, l: P.deer.l, lw: LS });
}
export const bangmau_o = { wind: .1 };

// cánh tay (tay.js): màu tay áo, độ dài tay áo tính từ vai (530 = dài tới cổ tay)
export const tay = { ao: 'coat', dai: 530 };
// chân (chan.js): áo khoác phủ tới đùi nên chân mọc ra dưới gấu áo (y 900)
export const chan = { quan: 'quan', giay: 'giay', tu: 900 };
