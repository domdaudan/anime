// Thánh Gióng (truyền thuyết Việt Nam, làng Phù Đổng): thiết kế riêng của xưởng theo hình dung dân gian.
// Mặt, mắt, mũi, miệng, cổ giữ đúng head80 (luật xưởng). Nhận ra Gióng nhờ: nón sắt có chỏm nhọn + tua đỏ, giáp sắt vảy cá viền đồng,
// hộ tâm kính đồng tròn giữa ngực, khăn đỏ quàng cổ bay theo gió, đai đỏ, vạt giáp che đùi. Màu chủ: sắt xám xanh + đồng + đỏ son.
import { cel, path, line, TAU, rgba, mix, LWK, ribbon } from '../cel.js';
import { LW, LS, LP, bangMau, CO_TOC_NGAN } from '../nhanvat.js';
import { veThan, matTruoc, DX } from '../than.js';

export const ten = 'Thánh Gióng';

const BASE = {
  skin: { f: '#ffd6b8', s: '#e0a088', h: '#fff0e4', l: '#5a2e26' },
  blush: '#ff9a8a',
  hair: { f: '#22202a', s: '#100e16', h: '#4e4a62', l: '#05040a' },
  lash: '#0a0a12',
  eye: { f: '#3a2418', s: '#1c100a', h: '#7a5238', l: '#0a0604' },
  white_eye: '#fbf8ff',
  mouth: '#9a3b4a',
  sat: { f: '#5c6476', s: '#363c4c', h: '#a4aec4', l: '#12141c' },    // sắt
  dong: { f: '#dca23e', s: '#9c6a1c', h: '#ffe28a', l: '#4a2e06' },   // đồng
  do: { f: '#d42a28', s: '#961416', h: '#ff7a68', l: '#4a0608' },     // đỏ son: khăn, đai, tua
  quan: { f: '#2e2a38', s: '#1a1822', h: '#54506a', l: '#08070c' },
  giay: { f: '#4a3020', s: '#2a1a10', h: '#7a5a40', l: '#0e0804' },
};
export const mau = bangMau(BASE, {
  night: { skin: { f: '#ecc8bc', s: '#9b82b4', h: '#fff2f2' }, blush: '#e0869a' },
});

export const mat = { mi: 'nam' };

// ——— tóc: phần lớn trong nón; chỉ thấy mái đen dưới vành, tóc mai, tóc gáy ———
export const toc = {
  front: {
    back: [[-74, -20], [-80, 14], [-74, 36, 1], [-66, 30], [-58, 44, 1], [58, 44, 1], [66, 30], [74, 36, 1], [80, 14], [74, -20], [0, -60]],
    cap: [[-76, 0], [-82, -40], [-62, -80], [-24, -96], [24, -96], [62, -80], [82, -40], [76, 0], [60, -30], [0, -48], [-60, -30]],
    locks: [[-66, -34, -36, -42, -54, 4, -3], [-42, -42, -10, -46, -26, 10, 2], [-14, -46, 18, -46, 2, 8, 1], [12, -46, 44, -42, 28, 10, 3], [38, -42, 68, -34, 56, 4, 4]],
    strays: [], side: [[-74, -26, -60, -34, -70, 24, -3], [74, -26, 60, -34, 70, 24, 3]], fringeShade: 66,
  },
  q: {
    back: [[-80, -30], [-88, 8], [-82, 34, 1], [-72, 28], [-64, 44, 1], [-20, 50], [30, 40], [50, 20], [50, -20], [-10, -60]],
    cap: [[-84, 0], [-90, -44], [-68, -84], [-24, -100], [22, -96], [54, -76], [62, -46], [56, -10], [44, -30], [0, -50], [-56, -32]],
    locks: [[-70, -32, -42, -40, -60, 6, -4], [-48, -40, -16, -46, -34, 11, 0], [-20, -46, 12, -46, -4, 9, 2], [8, -46, 38, -40, 24, 10, 4], [32, -40, 56, -30, 50, 4, 5]],
    strays: [], side: [[-80, -28, -62, -36, -76, 26, -4], [50, -26, 56, -16, 55, 18, 4]], fringeShade: 66,
  },
  side: {
    back: [[-30, -60], [-72, -36], [-78, 4], [-70, 30, 1], [-58, 24], [-50, 44, 1], [-38, 34], [-26, 50, 1], [-12, 30], [0, -40]],
    neck: CO_TOC_NGAN.side, gay: [[-80, -4], [-76, 26], [-66, 46, 1], [-58, 34], [-50, 60, 1], [-40, 42], [-28, 54, 1], [-20, 34], [-12, 20], [-12, -10]],
    cap: [[-64, 18], [-74, -30], [-58, -78], [-18, -100], [30, -96], [64, -74], [76, -46], [64, -40], [30, -58], [-4, -40], [-12, 0], [-38, 28]],
    locks: [[28, -42, 52, -36, 64, 6, 4], [44, -36, 68, -24, 78, 10, 5]],
    strays: [], side: [[6, -34, 22, -32, 18, 24, 4]], fringeShade: 64,
  },
};

export const bieucam = {
  quyettam: { open: .95, lid: .3, brow: [9, -4, 1], mouth: 'set', look: [.3, 0] },
  het: { open: 1.05, lid: .2, brow: [11, -5, 1], mouth: 'pant', iris: .85, shoulders: -8 },
  cuoi: { open: .8, lid: .1, brow: [-3, -2, 2], mouth: 'smileopen', smileEyes: true },
  lanh: { open: .8, lid: .45, brow: [6, -2, 1], mouth: 'set', look: [.2, .05] },   // điềm tĩnh, mắt hơi khép
};
export const bangmau_bieucam = [['QUYẾT TÂM', 'quyettam'], ['HÉT', 'het'], ['CƯỜI', 'cuoi'], ['ĐIỀM TĨNH', 'lanh']];

function tai(g, P, x, y, s) {
  const E = [[x, y - 16], [x + s * 10, y - 12], [x + s * 12, y + 2], [x + s * 6, y + 16], [x, y + 18]];
  cel(g, E, { f: P.skin.f, s: P.skin.s, sh: [[[x + s * 2, y - 8], [x + s * 7, y - 6], [x + s * 6, y + 8], [x + s * 2, y + 10]]], l: P.skin.l, lw: LS });
}

// ——— thân: giáp sắt vảy cá (hàng vảy cong xuống), viền đồng ở cổ và nách, hộ tâm kính đồng giữa ngực, đai đỏ, vạt giáp che đùi ———
export const dang = 'rong';
export function than(g, P, { view, K, lx }) {
  const cw = (K.hw(140) + 6) / 64, c0 = K.cx(140);
  cel(g, [[-66, 160], [-56, 106], [-22, 96], [22, 96], [56, 106], [66, 160]].map(([x, y]) => [c0 + x * cw, y]), { f: P.dong.s, s: mix(P.dong.s, '#000000', .3), so: [0, -8], l: P.dong.l, lw: LW });   // cổ giáp đồng sau gáy
  const sat = { f: P.sat.f, s: P.sat.s, so: [-28, -10], h: P.sat.h, ho: [8, 6], l: P.sat.l, lw: LW * 1.1 };
  veThan(g, K, sat, { lx });
  // vảy giáp: mỗi hàng là chuỗi vòm nhỏ (đường cong xuống), so le
  for (let r = 0; r < 8; r++) {
    const y = 250 + r * 44, lech = r % 2 ? 18 : 0;
    for (let u = -150 + lech; u < 150; u += 36) {
      const p = matTruoc(K, [[u, y], [u + 9, y + 14], [u + 18, y + 17], [u + 27, y + 14], [u + 36, y]], .05);
      if (p) line(g, p, rgba(P.sat.l, .75), LW * .55);
    }
  }
  // viền đồng: cổ giáp trước (chữ U) + vạt dọc giữa
  const coU = matTruoc(K, [[-58, 136, 1], [-30, 196], [0, 210], [30, 196], [58, 136, 1], [44, 134, 1], [24, 180], [0, 192], [-24, 180], [-44, 134, 1]]);
  if (coU) cel(g, coU, { f: P.dong.f, s: P.dong.s, h: P.dong.h, l: P.dong.l, lw: LS });
  // đai đỏ + nút buộc, hai đuôi đai rủ
  cel(g, K.dai(572, 626, 5), { f: P.do.f, s: P.do.s, so: [-10, -6], h: P.do.h, l: P.do.l, lw: LW });
  const nut = matTruoc(K, [[42, 584], [70, 586], [72, 616], [44, 618]]);
  if (nut) {
    for (const [du, dl] of [[50, 130], [66, 116]]) { const d = matTruoc(K, [[du - 12, 612, 1], [du + 12, 612, 1], [du + 20, 612 + dl, 1], [du - 6, 612 + dl - 8, 1]]); if (d) cel(g, d, { f: P.do.f, s: P.do.s, so: [-6, -4], l: P.do.l, lw: LW * .9 }); }
    cel(g, nut, { f: P.do.s, s: mix(P.do.s, '#000000', .3), l: P.do.l, lw: LW });
  }
  // vạt giáp dưới đai: các tấm dọc viền đồng (chân mọc ra dưới vạt)
  for (const u of [-110, -40, 30, 100]) { const p = matTruoc(K, [[u, 630], [u - 4, 770]], .05); if (p) line(g, p, P.dong.s, LW * .9); }
  if (!K.chan) { const p = matTruoc(K, [[-150, 770], [150, 770]]); if (p) line(g, p, P.dong.f, LW * 1.4); }
  // hộ tâm kính: đĩa đồng tròn giữa ngực, có vòng trong và ánh loé, co theo độ quay
  const [cx, cy, kv] = K.F(0, 330);
  if (kv > .12) {
    const C = new Path2D(); C.ellipse(cx, cy, 52 * kv, 52, 0, 0, TAU);
    cel(g, C, { f: P.dong.f, s: P.dong.s, so: [-10 * kv, -8], h: P.dong.h, ho: [6 * kv, 5], l: P.dong.l, lw: LW });
    const C2 = new Path2D(); C2.ellipse(cx, cy, 32 * kv, 32, 0, 0, TAU); line(g, C2, P.dong.s, LS);
    cel(g, [[cx - 14 * kv, cy - 22], [cx - 4 * kv, cy - 26], [cx - 20 * kv, cy - 6]], { f: '#fff6d8' });
  }
}
// tai + khăn đỏ quàng cổ (thắt nút trước cổ, hai đuôi bay theo gió)
export function co(g, P, { view, K, ph = 0, wind = 0 }) {
  if (view === 'front') { tai(g, P, -66, 26, -1); tai(g, P, 66, 26, 1); }
  if (view === 'q') tai(g, P, -62, 26, -1);
  const dx = DX[view];
  cel(g, [[-52 + dx, 114], [0 + dx, 104], [48 + dx, 114], [52 + dx, 136], [0 + dx, 146], [-56 + dx, 136]], { f: P.do.f, s: P.do.s, so: [-4, -7], h: P.do.h, ho: [0, 3], l: P.do.l, lw: LW });
  const w = Math.sin(ph * TAU) * 10 * (.4 + wind);
  const duoi = (x0, y0, x1, y1) => cel(g, ribbon([[x0, y0], [(x0 + x1) / 2 + w, (y0 + y1) / 2], [x1 + w * 1.6, y1]], u => 30 - 12 * u), { f: P.do.f, s: P.do.s, so: [-5, -4], l: P.do.l, lw: LW });
  duoi(dx - 6, 140, dx - 60 - 40 * wind, 250 - 40 * wind);
  duoi(dx + 8, 140, dx - 20 - 60 * wind, 290 - 60 * wind);
}
export function giua(g, P, { view }) {
  if (view === 'side') { const x = -2, y = 28; cel(g, [[x + 10, y - 18], [x - 4, y - 14], [x - 8, y + 2], [x - 2, y + 18], [x + 10, y + 16]], { f: P.skin.f, s: P.skin.s, sh: [[[x + 6, y - 10], [x - 2, y - 6], [x, y + 8], [x + 6, y + 10]]], l: P.skin.l, lw: LS }); }
}

// ——— nón sắt: vòm sắt + vành đồng + chỏm nhọn đồng + chùm tua đỏ bay ra sau; góc nghiêng / chéo có tấm che gáy ———
const NON = {
  front: { dome: [[-82, -28], [-88, -66], [-60, -106], [0, -120], [60, -106], [88, -66], [82, -28], [0, -38]],
           vanh: [[-86, -34], [0, -46], [86, -34], [90, -16, 1], [0, -28], [-90, -16, 1]], chop: [0, -118], gay: null, huong: -1 },
  q: { dome: [[-90, -30], [-96, -70], [-66, -110], [-10, -122], [40, -110], [66, -78], [64, -36], [12, -42]],
       vanh: [[-94, -34], [-30, -44], [22, -50], [66, -40], [72, -22, 1], [24, -30], [-30, -26], [-98, -16, 1]], chop: [-12, -120],
       gay: [[-92, -24], [-112, 10], [-100, 40, 1], [-70, 18], [-74, -20]], huong: -1 },
  side: { dome: [[-82, -24], [-86, -66], [-56, -106], [0, -118], [50, -104], [74, -68], [74, -30], [0, -36]],
          vanh: [[-86, -30], [0, -42], [74, -36], [82, -20, 1], [0, -24], [-90, -12, 1]], chop: [-4, -116],
          gay: [[-84, -20], [-104, 20], [-94, 52, 1], [-60, 30], [-62, -12]], huong: -1 },
};
export function truoc(g, P, { view, o, SO, hairSt, ph = 0, wind = 0 }) {
  if (o.noHat) return;
  const N = NON[view], sat = { f: P.sat.f, s: P.sat.s, so: SO(8), h: P.sat.h, ho: [6, 5], l: P.sat.l, lw: LP, rim: hairSt.rim };
  if (N.gay) cel(g, N.gay, { ...sat, so: SO(5) });
  // tua đỏ từ chỏm bay ra sau (về phía lưng), chuyển theo gió
  const [tx, ty] = N.chop, bay = Math.sin(ph * TAU) * 8;
  for (let i = 0; i < 5; i++) {
    const a = -.2 + i * .14, L = 90 + i * 10 + 30 * wind;
    cel(g, ribbon([[tx, ty - 22], [tx - L * .5, ty - 24 + i * 9 + bay], [tx - L, ty - 8 + i * 16 + bay * 1.6 + L * a * .3]], u => 14 - 10 * u), { f: i % 2 ? P.do.f : P.do.s, l: P.do.l, lw: LS * .8 });
  }
  cel(g, N.dome, sat);
  // gân vòm: ba đường đồng từ chỏm xuống vành
  for (const k of [-.55, 0, .55]) { const xb = N.vanh[0][0] + (N.vanh[2][0] - N.vanh[0][0]) * (.5 + k * .5); line(g, [[tx, ty + 4], [(tx + xb) / 2 + k * 18, (ty - 36) / 2 - 20], [xb, -40]], P.dong.s, LS); }
  cel(g, N.vanh, { f: P.dong.f, s: P.dong.s, so: [0, -5], h: P.dong.h, l: P.dong.l, lw: LP });
  cel(g, [[tx - 14, ty + 6], [tx - 7, ty - 26], [tx, ty - 58, 1], [tx + 7, ty - 26], [tx + 14, ty + 6]], { f: P.dong.f, s: P.dong.s, so: [-4, 0], h: P.dong.h, l: P.dong.l, lw: LS });   // chỏm nhọn
  const B = new Path2D(); B.ellipse(tx, ty - 20, 9, 7, 0, 0, TAU); cel(g, B, { f: P.dong.h, l: P.dong.l, lw: LS * .8 });
}
export const bangmau_o = { wind: .4 };

// tay: ống tay giáp sắt dài tới cổ tay, băng cổ tay đồng
export const tay = { ao: 'sat', dai: 530, bang: 'dong' };
// chân: quần tối nhét trong ủng da; thân (giáp) dừng ở mép dưới vạt giáp
export const chan = { quan: 'quan', giay: 'giay', boc: true, rong: 1.1, tu: 770 };
// cách đánh: võ sĩ anime tay không, khí đỏ lửa (ngựa sắt phun lửa)
export const vo = { kieu: 'vo-thuat', mau: '#ff6a3a' };

// tư thế riêng của phim "Đêm Bến Thành"
export const tuthe = {
  'vuon-vai': {
    P: { co: [-160, -360, 40], ban: 'nam', huong: [-.2, -1, 0], pole: [-1, 0, 0] },
    T: { co: [160, -360, 40], ban: 'nam', huong: [.2, -1, 0], pole: [1, 0, 0] },
  },
  'cam-tre': {    // hai nắm tay trước ngực nắm cây tre (gốc tre đặt ở giữa hai nắm tay)
    P: { co: [70, 250, 300], ban: 'nam', huong: [1, 0, 0], pole: [-.5, 1, 0] },
    T: { co: [-60, 260, 300], ban: 'nam', huong: [1, 0, 0], pole: [.5, 1, 0] },
  },
  'chia-tay': {   // chìa bàn tay ngửa ra trước: "trả đây"
    P: { co: [50, 150, 460], ban: 'mo', huong: [0, 0, 1], ngua: true, pole: [-.4, 1, 0] },
    T: { co: [20, 430, 40], ban: 'xoe', huong: [0, 1, .1], ngua: true },
  },
  om: {
    P: { co: [160, 190, 330], ban: 'xoe', huong: [1, 0, .2], pole: [-.6, .6, 0] },
    T: { co: [-80, 170, 340], ban: 'xoe', huong: [1, 0, .2], ngua: true, pole: [.6, .6, 0] },
  },
};
