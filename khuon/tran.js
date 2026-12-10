// Trận đánh hai người: phần VẼ dùng chung cho mọi cảnh đánh nhau, sân khấu phẳng (test.js ?test=danh) cũng như bối cảnh 3D (phim Goku bản 3).
// Thêm 09/12/2026: trước đây bảng thử tự vẽ trận trên sân khấu phẳng, phim 3D phải viết lại cả bóng đổ, ảnh dư, khung tác động, vệt nhoè.
// Cách dùng:
//   const TR = lapTran({ NA, NB, A: [mốc A], B: [mốc B], don: [{ t, ai: 'A' | 'B', cho: 'nam-P' | 'chan-P' …, muc: 1 | 2 }], t0, giang });
//   mỗi khung: const st = trangTran(TR, t);   → st.sx, st.sy (rung), st.bien (biên độ rung, để rung cả máy 3D), st.a / st.b (dien của vo.js)
//              vẽ nền (máy theo tamTran(TR, st.td)), rồi veTran(g, e, TR, st, dat, o)
//   tiếng: tiengTran(TR) → sự kiện âm thanh (vút, bụp) cho events() của main.js
//   dat(ai, NV, the, x, y) → { X, Y, s, lat, gx, gy }: chỗ đặt nhanvat (như datSan / datNV) + điểm mặt đất dưới chân trên màn hình (bóng đổ).
//   o: { pal: { A, B } bộ màu, rim: { A, B } viền sáng, tia: màu tia tốc độ, them: (ai, st) => tham số nhanvat thêm }
//   Hai người khác tỉ lệ (trẻ con với người lớn, người khổng lồ) trên sân khấu phẳng: x của mốc tính bằng px, đặt bằng datPx; khoảng chạm bằng chamPx / caoChamPx (cuối file).
import { W, H, rgba } from './cel.js';
import { nhanvat } from './nhanvat.js';
import { celLayer } from './layer.js';
import { speedLines } from './fx.js';
import { mauVo, dien, tDung, r12, diemVo, raManHinh, oVo, donViVo, theVo } from './vo.js';
import { dayChan } from './chan.js';
import { DX } from './than.js';
import { vaCham, vongSong, bongDon, vetNhoe, khungTacDong, rung } from './danh-fx.js';

const DANH = ['lao', 'dam-thu', 'dam', 'da-thu', 'da', 'nhay', 'song-phi'];   // thế của người đang tấn công (vẽ đè lên người kia)

// mốc viết theo thời gian diễn (chưa kể dừng hình), lùi t0; mốc và đòn tự làm tròn lưới 12 hình/giây.
// Mỗi đòn: d = giây dừng hình (nhẹ 3 khung, nặng 6 khung), tr = giây thật lúc trúng. giang: sau đòn cuối hai bên giằng co (tia lửa nổ lại, máy rung nhẹ)
export function lapTran({ NA, NB, A, B, don, t0 = 0, giang = false }) {
  // mốc phải tăng dần: dien() đọc mốc theo thứ tự, mốc lùi giờ làm cả chuỗi sau trễ đi (đòn trúng vào khoảng không) → báo lỗi ngay khi dựng
  for (const [ten, moc] of [['A', A], ['B', B], ['don', don]]) moc.forEach((m, i) => { if (i && m.t <= moc[i - 1].t) throw new Error(`lapTran: mốc ${ten}[${i}] (${m.the || m.cho} t=${m.t.toFixed(3)}) không sau mốc trước (t=${moc[i - 1].t.toFixed(3)})`); });
  for (const m of [...A, ...B, ...don]) m.t = r12(m.t + t0);
  let lui = 0; for (const h of don) { h.d = h.muc > 1 ? 6 / 24 : 3 / 24; h.tr = h.t + lui; lui += h.d; }
  return { NA, NB, A, B, don, dung: don.map(h => [h.tr, h.d]), giang, MAU: { A: mauVo(NA, '#ffb040'), B: mauVo(NB, '#6ad0ff') } };
}
// giây diễn để một đòn rơi đúng giây thật `thuc` (vd. đúng phách nhạc): trừ đi các lần dừng hình của những đòn trước nó (mức của chúng)
export const dienTu = (thuc, mucTruoc = []) => thuc - mucTruoc.reduce((s, m) => s + (m > 1 ? 6 / 24 : 3 / 24), 0);

// Tiếng động của trận (thêm 10/12/2026, từ phim Goku bản 3): trả về các sự kiện cho events() của main.js, đúng GIÂY THẬT (đã cộng dừng hình),
// nên tiếng bụp rơi đúng khung trúng. Dùng: for (const x of tiengTran(TR)) ev.push(x);   rồi thêm tiếng riêng của cảnh (đá vụn, trượt…).
// lao / nhảy → vút · đòn trúng → bụp (nhẹ .55, nặng 1) và một tiếng vút ngắn trước đòn nếu không có cú lao ngay trước · tiếp đất → bụp nhỏ · bay → vút dài
export function tiengTran(TR) {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  const thuc = t => t + TR.don.filter(h => h.t < t - 1e-6).reduce((s, h) => s + h.d, 0);   // giây diễn → giây thật
  const vut = [];
  for (const M of [TR.A, TR.B]) M.forEach((m, i) => {
    if (!i || M[i - 1].the === m.the) return;
    const t = thuc(m.t);
    if (m.the === 'lao') { add('whoosh', t, { v: .45, d: .25 }); vut.push(t); }
    else if (m.the === 'nhay') { add('whoosh', t, { v: .6, d: .4 }); vut.push(t); }
    else if (m.the === 'tiep-dat') add('impact', t, { v: .35 });
    else if (m.the === 'bay') add('whoosh', t, { v: .8, d: 1.1 });
  });
  for (const h of TR.don) {
    if (!vut.some(t => t < h.tr && h.tr - t < .5)) add('whoosh', h.tr - .14, { v: .35, d: .15 });
    add('impact', h.tr, { v: h.muc > 1 ? 1 : .55 });
  }
  return ev;
}

export function trangTran(TR, t) {
  const td = tDung(t, TR.dung), a = dien(TR.NA, TR.A, td), b = dien(TR.NB, TR.B, td);
  const h = TR.don.find(h => t >= h.tr && t < h.tr + .7), kh = h ? t - h.tr : 9;
  const cuoi = TR.don[TR.don.length - 1], giang = TR.giang && cuoi && t > cuoi.tr + .7;
  const bien = h ? (h.muc > 1 ? 26 : 12) * Math.max(0, 1 - kh / (h.d + .35)) : giang ? 5 : 0;
  const [sx, sy] = bien ? rung(t, bien) : [0, 0];
  return { t, td, a, b, h, kh, sx, sy, bien, giang };
}
// tâm hai người theo x của mốc (m), trễ ~0,4 s (trung bình 8 lần lấy mẫu): cho máy đi theo trận, không giật theo từng cú cắt
export function tamTran(TR, td) {
  let cx = 0; for (let k = 0; k < 8; k++) { const tk = Math.max(0, td - k * .05); cx += (dien(TR.NA, TR.A, tk).x + dien(TR.NB, TR.B, tk).x) / 2; }
  return cx / 8;
}

// vẽ trận lên g (cel) + e (phát sáng). Trả 'khung' khi đang ở khung tác động hai hình (nền đã bị phủ: cảnh không vẽ gì thêm)
export function veTran(g, e, TR, st, dat, o = {}) {
  const { NA, NB, A, B, don, MAU } = TR, { t, td, a, b, h, kh, sx, sy } = st, fr = Math.floor(t * 12);
  const NVs = { A: NA, B: NB }, MOC = { A, B }, ST = { A: a, B: b }, LAT = { A: false, B: true };
  const pal = o.pal || { A: NA.mau.night, B: NB.mau.night }, rim = o.rim || { A: { c: '#ff6ad0', d: [1.6, 1.2] }, B: { c: '#6ad0ff', d: [1.6, 1.2] } };
  const datCua = (ai, s) => dat(ai, NVs[ai], s.the, s.x, s.y);
  const ve = (c, ai, s) => {
    const d = datCua(ai, s); if (!d) return null;
    c.save(); c.translate(d.X + sx, d.Y + sy); c.scale(d.lat ? -d.s : d.s, d.s);
    nhanvat(c, NVs[ai], pal[ai], oVo(s.the, { ph: (fr % 4) / 4, wind: .3, mouth: s.M.mouth, rim: rim[ai], ...(o.them ? o.them(ai, s) : {}) }));
    c.restore(); return d;
  };
  const diem = (ai, s, cho) => { const d = datCua(ai, s); return d && raManHinh(d, diemVo(NVs[ai], 'side', s.the, cho)); };
  // tia tốc độ khi có người lao
  if (a.M.the === 'lao' || b.M.the === 'lao') speedLines(g, fr, { type: 'h', n: 40, col: o.tia || '#bfb0ff', a: .35, hmax: 4, seed: 11 });
  // bóng đổ dưới chân, nhỏ và nhạt dần khi bay lên
  for (const ai of ['A', 'B']) {
    const s = ST[ai], d = datCua(ai, s); if (!d || d.gx == null) continue;
    const cao = (s.the.bay || 0) / donViVo(NVs[ai]) + (s.y || 0), k = Math.max(.3, 1 - cao * 1.2);   // m trên mặt đất
    g.fillStyle = rgba('#05030c', .55 * k); g.beginPath(); g.ellipse(d.gx + sx, d.gy + sy, 440 * d.s * k, 65 * d.s * k, 0, 0, 7); g.fill();
  }
  // ảnh dư khi lao: hai bóng đơn sắc ở vị trí 1 và 2 hình trước
  for (const ai of ['A', 'B']) {
    if (ST[ai].M.the !== 'lao') continue;
    for (const [k, al] of [[2, .22], [1, .4]]) bongDon(g, c => ve(c, ai, dien(NVs[ai], MOC[ai], Math.max(0, td - k / 12))), MAU[ai], al);
  }
  // khung tác động hai hình lúc trúng đòn nặng
  if (h && h.muc > 1 && kh < 2 / 24) {
    const p = diem(h.ai, ST[h.ai], h.cho) || [W / 2, H / 2];
    khungTacDong(g, e, kh < 1 / 24 ? 0 : 1, p[0], p[1], [c => ve(c, 'B', b), c => ve(c, 'A', a)], MAU[h.ai]);
    return 'khung';
  }
  // người đang tấn công vẽ trên
  const bTren = DANH.includes(b.M.the) && !DANH.includes(a.M.the);
  celLayer({ g, e }, c => { for (const ai of bTren ? ['A', 'B'] : ['B', 'A']) ve(c, ai, ST[ai]); });
  // vệt nhoè ở hình đầu sau cú cắt sang thế đánh
  for (const ai of ['A', 'B']) {
    const s = ST[ai]; if (!s.nhoe || !s.M.don || s.i < 1) continue;
    const truoc = dien(NVs[ai], MOC[ai], MOC[ai][s.i - 1].t), p0 = diem(ai, truoc, s.M.don), p1 = diem(ai, s, s.M.don);
    if (p0 && p1) vetNhoe(g, [p0[0] + sx, p0[1] + sy], [p1[0] + sx, p1[1] + sy], 70, MAU[ai], t);
  }
  // giằng co sau đòn cuối: tia lửa nhỏ nổ lại mỗi 4 hình ở điểm chạm
  const cuoi = don[don.length - 1];
  if (st.giang) {
    const p = diem(cuoi.ai, ST[cuoi.ai], cuoi.cho), kk = ((t - cuoi.tr) * 12 % 4) / 4;
    if (p) vaCham(g, e, p[0] + sx, p[1] + sy, 90, t, kk, { col: MAU[cuoi.ai], ang: -Math.PI / 2, seed: Math.floor((t - cuoi.tr) * 3), n: 8, tia: 6 });
  }
  // chớp va chạm + vòng sóng tại điểm chạm (cỡ theo tỉ lệ nhân vật trên hình)
  if (h) {
    const p = diem(h.ai, ST[h.ai], h.cho), d = datCua(h.ai, ST[h.ai]);
    if (p) {
      const k = d ? d.s / .34 : 1, col = MAU[h.ai], ang = h.ai === 'B' ? Math.PI : 0;
      vaCham(g, e, p[0] + sx, p[1] + sy, (h.muc > 1 ? 200 : 120) * k, t, kh / (h.d + .3), { col, ang, seed: h.t * 10 });
      vongSong(g, e, p[0] + sx, p[1] + sy, (h.muc > 1 ? 520 : 200) * k, kh / .55, { col: '#ffffff' });
      if (h.muc > 1 && kh < .5) speedLines(g, fr, { type: 'radial', cx: p[0], cy: p[1], n: 40, col: '#ffffff', a: .35 * (1 - kh / .5), r0: 300 * k, seed: 23 });
    }
  }
  return null;
}

// —— Sân khấu phẳng, mỗi người MỘT TỈ LỆ, x của mốc tính bằng px (thêm 10/12/2026, từ phim Đêm Bến Thành: cháu .25 đấu Ngộ Không .34, Gióng .44) ——
// datSan của vo.js dùng chung một tỉ lệ và x theo mét, nên đòn của người nhỏ không chạm người lớn. Ở đây:
// chamPx: khoảng cách hai chỗ đứng (px, máy k = 1) để điểm `cA` của A (quay phải, tỉ lệ sA) chạm điểm `cB` của B (quay trái, tỉ lệ sB). Dùng: xB = xA + chamPx(…)
export const chamPx = (NA, tA, cA, sA, NB, tB, cB, sB) => (diemVo(NA, 'side', tA, cA)[0] - DX.side) * sA + (diemVo(NB, 'side', tB, cB)[0] - DX.side) * sB;
// caoChamPx: độ nhấc y của mốc B (đơn vị 100 px) để điểm `cB` của B (đang trên không, vd. song-phi) ngang điểm `cA` của A
export function caoChamPx(NA, tA, cA, sA, NB, tB, cB, sB) {
  const y = (NV, ten, cho, s) => { const T0 = theVo(NV, ten); return (-dayChan(NV, T0.chan) - (T0.bay || 0) + diemVo(NV, 'side', ten, cho)[1]) * s; };
  return Math.max(0, (y(NB, tB, cB, sB) - y(NA, tA, cA, sA)) / 100);
}
// datPx(F, td): hàm đặt chỗ cho veTran. F = { s: { A, B } tỉ lệ, k: phóng máy, cam: x (px) nằm giữa khung, gy: y màn hình của mặt đất,
//   lat: (ai, td) => true khi người đó quay sang trái (đổi phía khi nhảy qua đầu nhau) }. Mỗi khung: veTran(g, e, TR, st, datPx(F, st.td), o)
export function datPx(F, td = 0) {
  return (ai, NV, the, x, y) => {
    const T0 = typeof the === 'string' ? theVo(NV, the) : the, s = F.s[ai] * (F.k || 1), lat = F.lat ? F.lat(ai, td) : ai === 'B';
    const gx = W / 2 + (x - (F.cam || 0)) * (F.k || 1);
    return { X: gx - DX.side * s * (lat ? -1 : 1), Y: F.gy - (dayChan(NV, T0.chan) + (T0.bay || 0)) * s - (y || 0) * 100 * (F.k || 1), s, lat, view: 'side', gx, gy: F.gy };
  };
}
