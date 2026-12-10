// Cháu (Gióng lúc còn bé): cậu bé quê ba tuổi không nói, không cười, theo truyền thuyết làng Phù Đổng, thiết kế riêng của xưởng.
// Cùng mặt head80, cùng màu da, mắt, tóc với nv/thanh-giong.js (một người, hai hình). Nhận ra nhờ: đầu để chỏm (túm tóc buộc dây đỏ
// trên đỉnh), áo cánh nâu cài khuy giữa, dây lưng vải, quần nâu sẫm, chân đất.
import { cel, line, TAU, mix, ribbon } from '../cel.js';
import { LW, LS, bangMau } from '../nhanvat.js';
import { veThan, matTruoc, DX } from '../than.js';
import * as TG from './thanh-giong.js';

export const ten = 'Cháu';

const BASE = {
  skin: { f: '#ffd6b8', s: '#e0a088', h: '#fff0e4', l: '#5a2e26' },
  blush: '#ff9a8a',
  hair: { f: '#22202a', s: '#100e16', h: '#4e4a62', l: '#05040a' },
  lash: '#0a0a12',
  eye: { f: '#3a2418', s: '#1c100a', h: '#7a5238', l: '#0a0604' },
  white_eye: '#fbf8ff',
  mouth: '#9a3b4a',
  ao: { f: '#9a6a3e', s: '#6a4224', h: '#c8986a', l: '#2a160a' },     // áo cánh nâu
  quan: { f: '#4a3428', s: '#2e1e16', h: '#6e5444', l: '#0e0804' },
  that: { f: '#d8c8a0', s: '#a8946c', h: '#f4ead0', l: '#3e321a' },   // dây lưng vải mộc
  do: { f: '#d42a28', s: '#961416', h: '#ff7a68', l: '#4a0608' },
  giay: { f: '#ffd6b8', s: '#e0a088', h: '#fff0e4', l: '#5a2e26' },   // chân đất: "giày" màu da
};
export const mau = bangMau(BASE, {
  night: { skin: { f: '#ecc8bc', s: '#9b82b4', h: '#fff2f2' }, giay: { f: '#ecc8bc', s: '#9b82b4', h: '#fff2f2' }, blush: '#e0869a' },
});

export const mat = { mi: 'nam' };
export const toc = TG.toc;   // tóc ngắn sát đầu như lúc đội nón (cùng một người)

export const bieucam = {
  im: { open: 1.02, lid: .12, brow: [0, 0, 2], mouth: 'closed', look: [.25, 0] },                    // lặng im, mắt to
  so: { open: 1.12, lid: -.2, brow: [-8, -6, 4], mouth: 'closed', iris: .78, sweat: true },           // sợ
  quyettam: { open: 1, lid: .28, brow: [8, -3, 1], mouth: 'set', look: [.3, 0] },
  cuoi: { open: .78, lid: .1, brow: [-4, -2, 3], mouth: 'smileopen', smileEyes: true },
};
export const bangmau_bieucam = [['LẶNG IM', 'im'], ['SỢ', 'so'], ['QUYẾT TÂM', 'quyettam'], ['CƯỜI', 'cuoi']];

export const dang = 'tre';
export function than(g, P, { view, K, lx }) {
  veThan(g, K, { f: P.ao.f, s: P.ao.s, so: [-24, -10], h: P.ao.h, ho: [8, 6], l: P.ao.l, lw: LW * 1.1 }, { lx });
  const co = matTruoc(K, [[-40, 134], [-20, 150], [0, 154], [20, 150], [40, 134]]); if (co) line(g, co, P.ao.l, LW);   // cổ tròn
  const khuy = matTruoc(K, [[0, 154], [2, 600]]); if (khuy) line(g, khuy, P.ao.l, LW * .8);
  for (const y of [200, 300, 400, 500]) { const [x, yy, k] = K.F(8, y); if (k > .2) { const C = new Path2D(); C.ellipse(x, yy, 6 * k, 6, 0, 0, TAU); cel(g, C, { f: P.ao.s, l: P.ao.l, lw: LS * .8 }); } }
  for (const [u0, u1] of [[-96, -84], [90, 80]]) { const p = matTruoc(K, [[u0, 440], [u1, 560]]); if (p) line(g, p, P.ao.l, LW * .6); }
  cel(g, K.dai(600, 632, 4), { f: P.that.f, s: P.that.s, so: [-8, -4], h: P.that.h, l: P.that.l, lw: LW });
  const nut = matTruoc(K, [[30, 604], [50, 606], [52, 630], [32, 632]]);
  if (nut) { const d = matTruoc(K, [[34, 628, 1], [48, 628, 1], [52, 700, 1], [36, 694, 1]]); if (d) cel(g, d, { f: P.that.f, s: P.that.s, l: P.that.l, lw: LW * .8 }); cel(g, nut, { f: P.that.s, l: P.that.l, lw: LW }); }
}
function tai(g, P, x, y, s) {
  const E = [[x, y - 16], [x + s * 10, y - 12], [x + s * 12, y + 2], [x + s * 6, y + 16], [x, y + 18]];
  cel(g, E, { f: P.skin.f, s: P.skin.s, sh: [[[x + s * 2, y - 8], [x + s * 7, y - 6], [x + s * 6, y + 8], [x + s * 2, y + 10]]], l: P.skin.l, lw: LS });
}
export function co(g, P, { view }) {
  if (view === 'front') { tai(g, P, -66, 26, -1); tai(g, P, 66, 26, 1); }
  if (view === 'q') tai(g, P, -62, 26, -1);
}
export const giua = TG.giua;
// chỏm tóc: túm tóc trên đỉnh, buộc dây đỏ, đuôi tóc ngả về sau
const CHOM = { front: [0, -98], q: [-12, -102], side: [-6, -100] };
export function truoc(g, P, { view, hairSt, ph = 0, wind = 0, SO }) {
  const [x, y] = CHOM[view], b = Math.sin(ph * TAU) * 5 * (.4 + wind);
  cel(g, ribbon([[x, y], [x - 10, y - 34], [x - 40 + b, y - 46], [x - 64 + b * 1.5, y - 30]], u => 26 - 18 * u), { ...hairSt, f: P.hair.f, so: SO(4) });
  const C = new Path2D(); C.ellipse(x - 4, y - 16, 12, 7, -.4, 0, TAU); cel(g, C, { f: P.do.f, s: P.do.s, l: P.do.l, lw: LS });
}
export const bangmau_o = { wind: .3 };

export const tay = { ao: 'ao', dai: 470 };
export const chan = { quan: 'quan', giay: 'giay', rong: .9, tu: 632 };
export const vo = { kieu: 'vo-thuat', mau: '#ff6a3a' };

// tư thế riêng của phim "Đêm Bến Thành"
export const tuthe = {
  'dang-tay': {   // dang hai tay che người sau lưng
    P: { co: [-360, 170, 60], ban: 'xoe', huong: [-1, .2, .1], pole: [0, 1, -.3] },
    T: { co: [360, 170, 60], ban: 'xoe', huong: [1, .2, .1], ngua: true, pole: [0, 1, -.3] },
  },
  'cam-gay': {    // nắm đòn gánh dựng đứng trước người
    P: { co: [40, 330, 220], ban: 'nam', huong: [0, -1, .1], pole: [-.5, .8, -.2] },
    T: { co: [20, 430, 40], ban: 'xoe', huong: [0, 1, .1], ngua: true },
  },
  'vuon-vai': {   // vươn vai: hai nắm tay giơ cao qua đầu
    P: { co: [-160, -360, 40], ban: 'nam', huong: [-.2, -1, 0], pole: [-1, 0, 0] },
    T: { co: [160, -360, 40], ban: 'nam', huong: [.2, -1, 0], pole: [1, 0, 0] },
  },
  om: {           // ôm người trước mặt
    P: { co: [160, 190, 330], ban: 'xoe', huong: [1, 0, .2], pole: [-.6, .6, 0] },
    T: { co: [-80, 170, 340], ban: 'xoe', huong: [1, 0, .2], ngua: true, pole: [.6, .6, 0] },
  },
};
