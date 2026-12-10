// Máy quay cho nhân vật cel đứng trong bối cảnh 3D (the-gioi.js). Thêm 09/12/2026 (phim Goku: cảnh vận chiêu đổi sang chính diện
// nhưng máy 3D vẫn ở bên hông → nền chạy ngang, nhân vật quay lưng với đối thủ, chân đặt bằng mắt). Nguyên tắc:
//   1. Nhân vật có chỗ đứng và hướng mặt THẬT trong thế giới: { chan: [x,y,z] giữa hai bàn chân trên mặt đứng, nhin: điểm nhìn tới (hoặc huong: [fx,fz]), cao: m }.
//   2. Đạo diễn chọn GÓC NHÂN VẬT (front / q / side, lat = quay sang trái màn hình) và CỠ CẢNH (toan / trung / can);
//      mayNV() đặt máy 3D đúng phía đó của nhân vật → nền phía sau là đúng thứ nằm sau lưng nhân vật theo hướng ấy.
//   3. Sau khi đặt máy (kể cả rung), datNV() chiếu chỗ đứng ra màn hình → X, Y, s cho nhanvat: chân chạm đúng mặt đứng, cỡ người đúng px/m.
// Máy đặt ngang ngực (mặc định 0,72 chiều cao), gần như nhìn ngang: khớp với phối cảnh vẽ sẵn trong thân / tay / chân (máy ngang vai).
// Không tự chọn X, Y, s, view bằng mắt cho nhân vật đứng trong thế giới 3D.
// Máy CHỈ đứng đúng ba góc nhân vật được vẽ: chính diện (front), chéo (q, 50°), ngang (side), hai phía (lat). Không xoay lệch giữa các góc:
// mặt, tóc, thân vẽ chuẩn ở đúng ba góc đó, lệch đi là nhân vật lệch nền. Vật 3D che hay mọc sau đầu thì dời chỗ đứng / dọn bối cảnh, không xoay máy.
// Chọn góc nào: góc làm nhân vật đẹp nhất cho khoảnh khắc đó. Thử cả ba bằng ?goc=front|q|side|q-lat|side-lat (gocThu) rồi chọn.
import { YAW, DX } from './than.js';
import { dayChan } from './chan.js';

const DINH_DAU = -120;   // đỉnh sọ (y cục bộ, không kể tóc dựng)
const nor = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const huongMat = nw => { const f = nw.huong ? [nw.huong[0], 0, nw.huong[1]] : [nw.nhin[0] - nw.chan[0], 0, nw.nhin[2] - nw.chan[2]]; return nor(f); };
const donVi = (nw, NV, chan) => (dayChan(NV, null) - DINH_DAU) / (nw.cao || 1.75);   // đơn vị cục bộ trên 1 m (theo dáng đứng thẳng)

// hướng từ nhân vật tới máy để thấy nhân vật đúng góc `view` (side: thấy mặt phải, nhân vật quay sang phải màn hình; lat: ngược lại)
export function huongMay(nw, view = 'front', lat = false) {
  const f = huongMat(nw), R = [-f[2], 0, f[0]], th = YAW[view] * (lat ? -1 : 1);
  return [f[0] * Math.cos(th) + R[0] * Math.sin(th), 0, f[2] * Math.cos(th) + R[2] * Math.sin(th)];
}

// đặt máy: trả { pos, look, fov } cho W3.may / nen().
// o: view, lat, co: 'toan' | 'trung' | 'can', khung (m thấy theo chiều dọc ở chỗ nhân vật, ghi đè co),
//    mayCao (m trên mặt đứng), lech (−1..1: nhân vật lệch sang phải màn hình bao nhiêu nửa khung), fov, NV + chan (tư thế chân, để tính chiều cao khi đứng tấn)
export function mayNV(nw, o = {}) {
  const cao = nw.cao || 1.75, fov = o.fov || 40, co = o.co || 'toan';
  const hinh = o.NV && o.chan ? (dayChan(o.NV, o.chan) - DINH_DAU) / donVi(nw, o.NV) : cao;   // cao thật lúc đó (đứng tấn thấp hơn)
  const C = { toan: [hinh * 1.22, hinh * .5], trung: [hinh * .62, hinh * .72], can: [hinh * .3, hinh * .9] }[co];
  const V = o.khung || C[0], tam = [nw.chan[0], nw.chan[1] + (o.tam ?? C[1]), nw.chan[2]];
  const d = V / (2 * Math.tan(fov * Math.PI / 360)), c = huongMay(nw, o.view, o.lat);
  const pos = [nw.chan[0] + c[0] * d, nw.chan[1] + (o.mayCao ?? hinh * .72), nw.chan[2] + c[2] * d];
  const ph = [c[2], 0, -c[0]];   // bên phải màn hình (máy nhìn theo −c)
  const lx = (o.lech || 0) * V * 16 / 9 / 2;
  return { pos, look: [tam[0] - ph[0] * lx, tam[1], tam[2] - ph[2] * lx], fov };
}

// sau khi máy đã đặt: chỗ đứng → { X, Y, s } cho nhanvat (gốc toạ độ cục bộ), cùng view / lat để vẽ. o: view, lat, NV, chan
export function datNV(W3, nw, o = {}) {
  const NV = o.NV, day = dayChan(NV, o.chan), u = donVi(nw, NV);
  const hong = W3.chieu([nw.chan[0], nw.chan[1] + (day - 740) / u, nw.chan[2]]), g = W3.chieu(nw.chan);
  if (!hong || !g) return null;
  const s = hong[3] / u, dx = (DX[o.view || 'front'] || 0) * s * (o.lat ? -1 : 1);
  return { X: g[0] - dx, Y: g[1] - day * s, s, view: o.view || 'front', lat: !!o.lat, kc: g[2] };
}

// góc thử: ?goc=front | q | side | q-lat | side-lat ghi đè góc của cảnh (để chụp cùng khoảnh khắc ở mọi góc rồi chọn góc đẹp nhất)
export function gocThu(view = 'front', lat = false) {
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('goc') : null;
  if (!q) return { view, lat };
  const [v, l] = q.split('-'); return { view: v, lat: l === 'lat' };
}

// —— hai nhân vật đánh nhau: máy đứng VUÔNG GÓC với đường nối hai người (luật 180°: suốt trận máy ở cùng một phía, phia = 1 | −1).
// Ở phia 1, A ở trái màn hình quay phải (side), B ở phải quay trái (side-lat); đổi phía là vượt trục, khán giả lẫn ai đánh ai.
// a, b: chỗ đứng { chan, cao } (hướng mặt tự lấy là nhìn nhau). o: phia, khung (m dọc), le (m chừa hai bên), tam, mayCao, fov, lech
// Ống kính mặc định dài hơn cảnh một người (fov 30): máy lùi xa, hai người lệch khỏi góc ngang ít (~15° ở khoảng cách đấm) → vẽ side vẫn khớp nền.
export function may2NV(a, b, o = {}) {
  const phia = o.phia ?? 1, fov = o.fov || 30;
  const A = { ...a, nhin: b.chan }, B = { ...b, nhin: a.chan };
  const c0 = huongMay(A, 'side', phia < 0), dist = Math.hypot(b.chan[0] - a.chan[0], b.chan[2] - a.chan[2]);
  const cao = Math.max(a.cao || 1.75, b.cao || 1.75);
  const V = o.khung || Math.max(cao * 1.3, (dist + 2 * (o.le ?? 1.2)) * 9 / 16);
  const d = V / (2 * Math.tan(fov * Math.PI / 360)), m = [(a.chan[0] + b.chan[0]) / 2, (a.chan[1] + b.chan[1]) / 2, (a.chan[2] + b.chan[2]) / 2];
  const pos = [m[0] + c0[0] * d, m[1] + (o.mayCao ?? cao * .6), m[2] + c0[2] * d];
  const ph = [c0[2], 0, -c0[0]], lx = (o.lech || 0) * V * 16 / 9 / 2;
  return { pos, look: [m[0] - ph[0] * lx, m[1] + (o.tam ?? cao * .5), m[2] - ph[2] * lx], fov, A: { ...A, view: 'side', lat: phia < 0 }, B: { ...B, view: 'side', lat: phia > 0 } };
}

// —— máy đã có sẵn (cảnh nhiều người, máy tự do): góc vẽ gần nhất cho một nhân vật. Không có góc lưng: trả lung: true để đạo diễn dời máy ——
export function gocNhin(nw, may) {
  const f = huongMat(nw), c = nor([may[0] - nw.chan[0], 0, may[2] - nw.chan[2]]);
  const cos = f[0] * c[0] + f[2] * c[2], sin = f[0] * c[2] - f[2] * c[0];   // sin > 0: máy ở bên phải nhân vật (thấy mặt phải → side, không lat)
  const a = Math.atan2(Math.abs(sin), cos);
  const ds = Object.entries(YAW).map(([v, y]) => [v, Math.abs(a - y)]).sort((p, q) => p[1] - q[1]);
  return { view: ds[0][0], lat: sin < 0 && ds[0][0] !== 'front', lech: ds[0][1], lung: a > YAW.side + .5 };
}
