// Bảng mẫu nhân vật (theo test.js của demo gốc, bỏ phần xe máy). Vẽ mọi nhân vật trong nv/:
//   index.html?test=model&nv=<tên>   3 góc + 4 biểu cảm      ?test=close&nv=<tên>   cận 3/4
//   index.html?test=light&nv=<tên>   4 bộ màu theo ánh sáng (ngày, đêm, bình minh, ngược sáng có viền)
//   index.html?test=pose&nv=<tên>    mọi tư thế tay (tu-the.js + NV.tuthe) × 3 góc, cả người   &tu=<tư thế>: một tư thế, 3 góc cỡ lớn   &chan=<tư thế chân>   &xuong=1: hiện khung xương vai–khuỷu–cổ tay
//   index.html?test=vo&nv=<tên>      mọi thế võ của nhân vật (chung → kiểu võ → riêng, mỗi ô ghi tầng), &goc=side|q|front, &the=<thế> một thế 3 góc, chấm = điểm chạm (nắm tay, mũi giày, đầu, bụng)
//   index.html?test=danh&a=<tên>&b=<tên>   hai nhân vật đánh nhau ~7 s trên nền phố đêm (chuyển động: dựng video với --q 'test=danh&a=..&b=..')
//   &cu=1: vẽ bằng head80.js của gốc (để so: nv=mau phải ra giống từng điểm ảnh)
import { W, H, LWK } from './cel.js';
import { PAL } from './pal.js';
import { head80 } from './head80.js';
import { nhanvat } from './nhanvat.js';
import { TU_THE } from './tu-the.js';
import { xuong } from './tay.js';
import { THE_VO, theVo, nguonVo, tenTheVo, datSan, diemVo, khoangCham, oVo, donViVo } from './vo.js';
import { lapTran, trangTran, tamTran, veTran } from './tran.js';
import { streetPlate, skylinePlate, reflectPlate, drawLoop } from './bg.js';
import { speedLines } from './fx.js';
import { celLayer } from './layer.js';
import { vgrad, rgba } from './cel.js';

const qs = new URLSearchParams(location.search), TEN = qs.get('nv') || 'mau';
const NV = await import(`./nv/${TEN}.js`);
const draw = (g, P, o) => qs.get('cu') ? head80(g, P, o) : nhanvat(g, NV, P, o);
const pal = k => qs.get('cu') ? PAL[k] : NV.mau[k];
const BC = NV.bangmau_bieucam || [['DETERMINED', 'determined'], ['PANTING', 'panting'], ['SMILE', 'smileopen'], ['SURPRISED', 'surprised']];

function cell(g, x, y, w, h, label, fn, bg = '#e4e0e8') {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = bg; g.fillRect(x, y, w, h);
  fn(); g.restore();
  g.strokeStyle = '#8a8494'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2);
  g.fillStyle = parseInt(bg.slice(1, 3), 16) < 96 ? '#e8e4f0' : '#3a3448'; g.font = '600 26px "Barlow SC"'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(label, x + 16, y + 12);
}
function title(g, sub) {
  g.fillStyle = '#2a2436'; g.font = 'italic 800 40px Kanit'; g.textAlign = 'left'; g.textBaseline = 'top';
  g.fillText((NV.ten || TEN).toUpperCase() + ' — BẢNG MẪU v' + (qs.get('v') || '1'), 24, 14);
  g.font = '500 22px "Barlow SC"'; g.fillText(sub, 640, 30);
}
// thời lượng của bảng có chuyển động (main.js dùng thay DUR của phim khi ?test=…)
export const DUR = { danh: 7.8 };
export function test(g, glow, t, name) {
  if (name === 'danh') return danh(g, glow, t);
  g.fillStyle = '#cfcad6'; g.fillRect(0, 0, W, H);
  const base = { wind: .15, ...(NV.bangmau_o || {}) };
  if (name === 'model') {
    title(g, '80s cel anime · ánh sáng trung tính · ' + (qs.get('cu') ? 'head80 của gốc' : 'nhanvat.js + nv/' + TEN + '.js'));
    const top = [['3/4  (determined)', 'q', BC[0][1]], ['PROFILE', 'side', BC[0][1]], ['FRONT', 'front', BC[0][1]]];
    top.forEach(([lab, view, expr], i) => cell(g, i * 640, 70, 640, 560, lab, () => { g.translate(i * 640 + 330, 70 + 270); g.scale(1.5, 1.5); draw(g, pal('day'), { ...base, view, expr }); }));
    BC.forEach(([lab, expr], i) => cell(g, i * 480, 630, 480, 450, lab, () => { g.translate(i * 480 + 250, 630 + 225); g.scale(1.35, 1.35); draw(g, pal('day'), { ...base, view: 'q', expr }); }));
  }
  if (name === 'close') {
    [['3/4  ' + BC[0][0], BC[0][1]], ['3/4  ' + BC[2][0], BC[2][1]]].forEach(([lab, expr], i) => cell(g, i * 960, 0, 960, 1080, lab, () => { g.translate(i * 960 + 500, 520); g.scale(3.9, 3.9); LWK.k = .7; draw(g, pal('day'), { ...base, view: 'q', expr, detail: true }); LWK.k = 1; }));
  }
  if (name === 'pose') {
    const ds = qs.get('tu') ? [qs.get('tu')] : [...new Set([...Object.keys(TU_THE), ...Object.keys(NV.tuthe || {})])];
    const views = [['3/4', 'q'], ['PROFILE', 'side'], ['FRONT', 'front']], one = ds.length === 1;
    title(g, 'tư thế tay (tu-the.js' + (NV.tuthe ? ' + nv/' + TEN + '.js' : '') + ') · một tư thế viết một lần, đúng ở cả ba góc');
    // cả người từ đỉnh tóc (-170) tới đế giày (chan.js, ~1600): thấy tay có nằm trên thân không, chân có mọc đúng hông không
    // &chan=<tư thế chân> (chan.js TU_THE_CHAN: dung | tan | buoc-toi), mặc định dung
    const CH = qs.get('chan') || 'dung';
    const cw = one ? 640 : W / ds.length, ch = one ? 1010 : 1010 / 3, sc = Math.min(cw / 700, (ch - 40) / 1800);
    ds.forEach((tu, i) => views.forEach(([lab, view], j) => {
      const x = one ? j * 640 : i * cw, y = one ? 70 : 70 + j * ch;
      cell(g, x, y, cw, ch, (one || j === 0 ? tu.toUpperCase() + ' · ' : '') + lab, () => {
        g.translate(x + cw * (view === 'front' ? .5 : .46), y + 30 + 180 * sc); g.scale(sc, sc);
        const o = { ...base, view, expr: BC[0][1], tay: tu, chan: CH, canhKhung: false };
        draw(g, pal('day'), o);
        if (qs.get('xuong')) xuong(g, NV, view, o);
      });
    }));
  }
  if (name === 'vo') {   // &goc=side (mặc định) | q | front: góc vẽ của cả bảng
    if (qs.get('the')) {   // &the=<tên>: một thế, ba góc cỡ lớn (soi tay, chân), &xuong=1 hiện khung xương tay
      const T = theVo(NV, qs.get('the'));
      title(g, 'thế ' + qs.get('the') + ' (' + nguonVo(NV, qs.get('the')) + ') · ba góc');
      [['NGANG', 'side'], ['CHÉO', 'q'], ['CHÍNH DIỆN', 'front']].forEach(([lab, view], j) => cell(g, j * 640, 70, 640, 1010, lab, () => {
        const sc = .5; g.translate(j * 640 + 280, 70 + 505 - 740 * sc); g.scale(sc, sc);
        const o = oVo(T, { ...base, view }); draw(g, pal('day'), o);
        if (qs.get('xuong')) { g.save(); const a = (T.nghieng || 0) * Math.PI / 180; g.translate(0, 740); g.rotate(a); g.translate(0, -740); xuong(g, NV, view, o); g.restore(); }
      }));
      return;
    }
    const ds = tenTheVo(NV), view = qs.get('goc') || 'side', kieu = [].concat(NV.vo?.kieu || []);
    title(g, 'thế võ · kiểu: ' + (kieu.join(' + ') || 'chung') + ' · góc ' + view + ' · đỏ / xanh = điểm chạm bên P / T');
    const cot = Math.ceil(ds.length / 2), cw = W / cot, ch = 505, sc = Math.min(cw / 1100, (ch - 60) / 1850);
    ds.forEach((ten, i) => {
      const x = (i % cot) * cw, y = 70 + Math.floor(i / cot) * ch, T = theVo(NV, ten);
      cell(g, x, y, cw, ch, ten.toUpperCase() + ' · ' + nguonVo(NV, ten), () => {
        g.translate(x + cw * .4, y + ch * .56 - 740 * sc); g.scale(sc, sc);   // khớp hông giữa ô
        draw(g, pal('day'), oVo(T, { ...base, view }));
        for (const cho of ['nam-P', 'nam-T', 'chan-P', 'chan-T', 'dau', 'bung']) {
          const p = diemVo(NV, view, T, cho); if (!p) continue;
          g.fillStyle = cho.endsWith('T') ? '#3a7aff' : '#ff2050'; g.beginPath(); g.arc(p[0], p[1], 16, 0, 7); g.fill();
        }
      });
    });
  }
  if (name === 'light') {
    title(g, 'bộ màu theo ánh sáng (色指定) · cùng một bản vẽ');
    const L = [['NGÀY', 'day', '#e4e0e8', {}], ['ĐÊM · viền neon', 'night', '#2a2250', { rim: { c: '#ff6ad0', d: [1.6, 1.2] } }], ['BÌNH MINH', 'dawn', '#f0c8a8', {}], ['NGƯỢC SÁNG · viền ấm', 'backlit', '#ffb86a', { rim: { c: '#ffae5c', d: [-1.6, -1.2] }, skinRim: '#ffae5c' }]];
    L.forEach(([lab, k, bg, o], i) => cell(g, i * 480, 70, 480, 1010, lab, () => { g.translate(i * 480 + 250, 70 + 420); g.scale(1.6, 1.6); draw(g, pal(k), { ...base, view: 'q', expr: BC[0][1], ...o }); }, bg));
  }
}

// ——— ?test=danh: hai nhân vật đánh nhau trên sân khấu phẳng, dùng đủ bộ máy vo.js + danh-fx.js ———
// Kịch bản: A lao tới đấm, B đỡ (dừng hình nhẹ) → A lấy đà nhảy song phi, hai chân trúng ngực B trên không (khung tác động 2 hình, B bị hất bay), A tiếp đất → B lao lại đấm, A đỡ
// → cả hai cùng lao, hai nắm đấm chạm nhau giữa sân (khung tác động, sóng xung kích, giữ hình rung). Khoảng cách chạm tính bằng khoangCham.
let DANH = null;
async function napDanh() {
  const ta = qs.get('a') || TEN, tb = qs.get('b') || (ta === 'khoa' ? 'mau' : 'khoa');
  const NA = ta === TEN ? NV : await import(`./nv/${ta}.js`), NB = await import(`./nv/${tb}.js`);
  const d1 = khoangCham(NA, 'dam', 'nam-P', NB, 'do', 'nam-T').m;     // A đấm vào tay đỡ của B
  const k2 = khoangCham(NA, 'song-phi', 'chan-P', NB, 'trung', 'nguc'), d2 = k2.m, y2 = Math.max(0, k2.lechDoc);   // A song phi vào ngực B: khoảng cách + độ cao trên không (m)
  const d3 = khoangCham(NB, 'dam', 'nam-P', NA, 'do', 'nam-T').m;     // B đấm vào tay đỡ của A
  const d4 = khoangCham(NA, 'dam', 'nam-P', NB, 'dam', 'nam-P').m;    // hai nắm đấm chạm nhau
  const xa1 = 1.7 - d1, xa2 = 2.0 - d2, xb3 = xa2 - .25 + d3, c = (xa2 - .45 + xb3 + .3) / 2;
  const A = [
    { t: 0, the: 'thu', x: -1.9 }, { t: .5, the: 'thu', x: -1.9, vao: 'giu' },
    { t: .58, the: 'lao', x: -1.6, vao: 'cat' },
    { t: .88, the: 'dam-thu', x: xa1 - .15, vao: 'cat' },
    { t: 1.0, the: 'dam', x: xa1, vao: 'cat', don: 'nam-P', mouth: 'pant' },
    { t: 1.45, the: 'thu', x: xa1 - .25, vao: 'em' },
    { t: 1.78, the: 'nhay', x: xa2 - .75, vao: 'cat' },                     // khuỵu lấy đà (giữ 2 hình)
    { t: 1.95, the: 'song-phi', x: xa2 - .4, y: y2 * .8, vao: 'cat' },      // bật lên
    { t: 2.12, the: 'song-phi', x: xa2, y: y2, vao: 'cat', don: 'chan-P' }, // trúng ngực trên không
    { t: 2.3, the: 'song-phi', x: xa2 + .1, y: y2 * .7, vao: 'giu' },       // bật nhẹ lại sau cú chạm, bắt đầu rơi
    { t: 2.45, the: 'tiep-dat', x: xa2 + .1, y: 0, vao: 'cat' },            // tiếp đất
    { t: 2.75, the: 'thu', x: xa2 - .1, vao: 'em' },
    { t: 3.45, the: 'do', x: xa2 - .25, vao: 'cat' },
    { t: 3.72, the: 'do', x: xa2 - .25, vao: 'giu' },
    { t: 3.86, the: 'do', x: xa2 - .45, vao: 'giu' },
    { t: 4.35, the: 'thu', x: xa2 - .45, vao: 'em' },
    { t: 4.75, the: 'lao', x: xa2 - .55, vao: 'cat' },
    { t: 5.05, the: 'dam-thu', x: c - d4 / 2 - .12, vao: 'cat' },
    { t: 5.15, the: 'dam', x: c - d4 / 2, vao: 'cat', don: 'nam-P', mouth: 'pant' },
    { t: 7, the: 'dam', x: c - d4 / 2 - .04, vao: 'giu', mouth: 'pant' },
  ];
  const B = [
    { t: 0, the: 'thu', x: 1.9 },
    { t: .75, the: 'do', x: 1.7, vao: 'cat' },
    { t: 1.0, the: 'do', x: 1.7, vao: 'giu' },
    { t: 1.12, the: 'do', x: 2.0, vao: 'giu' },
    { t: 1.5, the: 'thu', x: 2.0, vao: 'em' },
    { t: 2.12, the: 'trung', x: 2.0, vao: 'cat' },
    { t: 2.22, the: 'bay', x: 2.5, y: .25, vao: 'cat' },
    { t: 2.7, the: 'bay', x: 3.2, y: 0, vao: 'giu' },
    { t: 2.78, the: 'do', x: 3.3, vao: 'cat', expr: 'panting' },
    { t: 3.1, the: 'thu', x: 3.3, vao: 'em' },
    { t: 3.3, the: 'lao', x: 3.1, vao: 'cat' },
    { t: 3.62, the: 'dam-thu', x: xb3 + .15, vao: 'cat' },
    { t: 3.72, the: 'dam', x: xb3, vao: 'cat', don: 'nam-P', mouth: 'pant' },
    { t: 4.35, the: 'thu', x: xb3 + .3, vao: 'em' },
    { t: 4.75, the: 'lao', x: xb3 + .4, vao: 'cat' },
    { t: 5.05, the: 'dam-thu', x: c + d4 / 2 + .12, vao: 'cat' },
    { t: 5.15, the: 'dam', x: c + d4 / 2, vao: 'cat', don: 'nam-P', mouth: 'pant' },
    { t: 7, the: 'dam', x: c + d4 / 2 + .04, vao: 'giu', mouth: 'pant' },
  ];
  // đòn trúng (thời gian diễn): ai đánh, điểm chạm, mức (1 nhẹ: dừng 3 hình · 2 nặng: khung tác động + dừng 6 hình)
  const don = [{ t: 1.0, ai: 'A', cho: 'nam-P', muc: 1 }, { t: 2.12, ai: 'A', cho: 'chan-P', muc: 2 }, { t: 3.72, ai: 'B', cho: 'nam-P', muc: 1 }, { t: 5.15, ai: 'A', cho: 'nam-P', muc: 2 }];
  // cả kịch bản lùi T0 (chờ tivi bật xong); phần vẽ trận dùng chung: tran.js
  DANH = { nen: null, TR: lapTran({ NA, NB, A, B, don, t0: .5, giang: true }) };
}
const SAN = { dat: 1000, s: .34, cao: 1.75 };
function danh(g, e, t) {
  if (!DANH) return;
  if (!DANH.nen) { const st = streetPlate(4800, 700, 3, 'night'); DANH.nen = { st, refl: reflectPlate(st, 340, .8), sky: skylinePlate(3840, 560, 9, 'night') }; }   // vẽ nền lúc khung đầu (sau khi main.js đã đặt chữ biển hiệu)
  const { nen, TR } = DANH, st = trangTran(TR, t), u = donViVo(TR.NA, SAN.cao) * SAN.s;   // px / m
  const cx = tamTran(TR, st.td), san = { ...SAN, x0: W / 2 - cx * u };   // máy theo trung điểm hai người, trễ ~0,4 s
  // nền: trời + phố trôi chậm hơn sân (thị sai), nền ướt
  const px = -cx * u * .5;
  vgrad(g, 0, 0, W, 720, [[0, '#0a0924'], [.55, '#261452'], [1, '#6b2a70']]);
  drawLoop(g, nen.sky.c, nen.sky.w, px * .3, 700 - nen.sky.h); drawLoop(e, nen.sky.e, nen.sky.w, px * .3, 700 - nen.sky.h);
  drawLoop(g, nen.st.c, nen.st.w, px, 700 - nen.st.h); drawLoop(e, nen.st.e, nen.st.w, px, 700 - nen.st.h);
  vgrad(g, 0, 700, W, 40, [[0, '#2a2240'], [1, '#1a1430']]); g.fillStyle = '#4a3d66'; g.fillRect(0, 738, W, 5);
  vgrad(g, 0, 743, W, H - 743, [[0, '#140d24'], [1, '#0b0716']]);
  drawLoop(g, nen.refl.c, nen.refl.w, px, 743); drawLoop(e, nen.refl.e, nen.refl.w, px, 743);
  // sân khấu phẳng: chỗ đặt = datSan, mặt đất dưới chân = (x0 + x·u, dat)
  veTran(g, e, TR, st, (ai, NV, the, x, y) => ({ ...datSan(san, NV, the, x, y, ai === 'B'), gx: san.x0 + x * u, gy: SAN.dat }));
}

if (qs.get('test') === 'danh') await napDanh();
