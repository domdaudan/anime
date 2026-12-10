// Thân người chung cho nv/*.js: một khối 3D (các lát elip xếp theo chiều cao, cổ → vai → ngực → eo → hông → đùi),
// xoay theo góc nhìn đúng như tay.js (front 0°, q 50°, side 90°). Sửa lỗi gốc rễ "thân hộp" (09/12/2026):
//   - trước đây mỗi nv/*.js tự vẽ một đa giác thân bề ngang ±175 ở MỌI góc, cắt phẳng ở y 470 (ngang ngực)
//     → góc nghiêng thân rộng như nhìn thẳng (như đeo ba lô), khung rộng hơn bán thân là lộ mép cắt,
//       tay chống hông / gom khí bên hông thì bàn tay nằm ở chỗ không có thân;
//   - nay thân có bề dày thật, hẹp lại ở góc nghiêng, kéo tới đùi (y 900), vai khớp với tay.js (vaiTay).
// Nhân vật chỉ chọn dáng (DANG hoặc tự viết lát) rồi mặc đồ lên khối thân bằng các hàm của khoiThan(): vien, cat, F, dai.
// Đơn vị cục bộ của nhanvat (mặt head80: đỉnh sọ -110 → cằm 130). Tỉ lệ theo người ~7 đầu: ngực 370, eo/rốn 600, hông 720, đáy chậu ~860.
import { cel, poly } from './cel.js';

export const YAW = { front: 0, q: .87, side: Math.PI / 2 };
export const DX = { front: 0, q: -14, side: -34 };      // tâm thân lệch so với đầu theo góc (đầu quay theo mặt, thân đứng)
export const DAY = 900;                                  // mép dưới của thân đã vẽ: dưới mức này là chân, không vẽ → khung không được lộ (xem canhKhung)

// dáng: các lát [y, nửa rộng a (nhìn thẳng), nửa dày b (nhìn nghiêng), lệch trước z (ngực nhô +, mông lùi −)]
export const DANG = {
  // người lớn vai rộng (võ sĩ, đàn ông): vai ±174, eo thắt
  rong: [[132, 58, 50, 4], [150, 136, 74, 0], [196, 174, 92, 0], [300, 172, 104, 12], [420, 156, 100, 12], [560, 132, 90, 4], [650, 136, 92, 0], [740, 146, 100, -8], [900, 140, 92, -4]],
  // người lớn gầy (vai head80 của demo)
  gay: [[134, 60, 48, 4], [154, 136, 68, 0], [204, 168, 84, 0], [300, 164, 92, 10], [420, 146, 88, 10], [560, 124, 80, 2], [650, 128, 82, 0], [740, 138, 90, -6], [900, 132, 84, -4]],
  // trẻ con: vai hẹp, thân ống
  tre: [[134, 52, 46, 2], [152, 116, 64, 0], [196, 146, 78, 0], [300, 142, 84, 6], [420, 136, 84, 6], [560, 126, 80, 2], [650, 128, 82, 0], [740, 134, 84, -4], [900, 128, 80, -2]],
};

// nội suy lát ở độ cao y
function lat(L, y) {
  if (y <= L[0][0]) return L[0];
  for (let i = 1; i < L.length; i++) if (y <= L[i][0]) { const A = L[i - 1], B = L[i], u = (y - A[0]) / (B[0] - A[0]); return A.map((v, j) => v + (B[j] - v) * u); }
  return L[L.length - 1];
}

// khối thân của nhân vật ở một góc. NV.dang: tên trong DANG hoặc mảng lát riêng. dy: nhún vai (E.shoulders) dời các lát vai.
export function khoiThan(NV, view, dy = 0) {
  const L0 = typeof NV.dang === 'string' ? DANG[NV.dang] : (NV.dang || DANG.gay);
  const L = L0.map(([y, a, b, z]) => [y < 260 ? y + dy * (y < 140 ? .5 : 1) : y, a, b, z]);
  const th = YAW[view], c = Math.cos(th), s = Math.sin(th), dx = DX[view];
  // nửa bề ngang và tâm trên màn hình của lát ở độ cao y
  const hw = y => { const [, a, b] = lat(L, y); return Math.hypot(a * c, b * s); };
  const cx = y => dx + lat(L, y)[3] * s;
  // điểm trên mặt trước của thân: u = toạ độ ngang khi nhìn thẳng (-a..a), y = độ cao. Trả [X, Y, k]: k = mức quay mặt về máy (0..1, < 0 là đã khuất)
  const F = (u, y) => {
    const [, a, b, z] = lat(L, y), r = Math.max(-1, Math.min(1, u / a)), zf = z + b * Math.sqrt(1 - r * r);
    const nx = r / a, nz = Math.sqrt(1 - r * r) / b, nl = Math.hypot(nx, nz) || 1;
    return [dx + u * c + zf * s, y, (-nx * s + nz * c) / nl];
  };
  // đường viền khối thân từ y0 tới y1 (mặc định cả thân): mép trái đi xuống, mép phải đi lên; đáy là đường cắt thẳng
  const vien = (y0 = L[0][0], y1 = K.chan ?? DAY, n = 22) => {
    const ys = []; for (let i = 0; i <= n; i++) ys.push(y0 + (y1 - y0) * i / n);
    for (const [y] of L) if (y > y0 && y < y1) ys.push(y);
    ys.sort((p, q) => p - q);
    const left = ys.map(y => [cx(y) - hw(y), y]), right = ys.map(y => [cx(y) + hw(y), y]).reverse();
    if (y0 > L[0][0]) { left[0][2] = 1; right[right.length - 1][2] = 1; }
    left[left.length - 1][2] = 1; right[0][2] = 1;
    return [...left, ...right];
  };
  // một dải ngang quanh thân (thắt lưng, gấu áo, đai): từ y0 tới y1, cong theo bề mặt (võng xuống ở giữa mặt trước)
  const dai = (y0, y1, vong = 6) => {
    const N = 10, top = [], bot = [];
    for (let i = 0; i <= N; i++) {
      const t = -1 + 2 * i / N;
      top.push([cx(y0) + t * hw(y0), y0 + vong * (1 - t * t)]);
      bot.push([cx(y1) + t * hw(y1), y1 + vong * (1 - t * t)]);
    }
    top[0][2] = top[N][2] = bot[0][2] = bot[N][2] = 1;
    return [...top, ...bot.reverse()];
  };
  // khớp vai cho tay.js: ở ~86% nửa rộng vai, độ cao 216
  const vai = ben => { const [, a] = lat(L, 200), x = (ben === 'P' ? -1 : 1) * a * .86; return [dx + x * c, 216 + dy * .8, -x * s]; };
  const K = { L, view, th, c, s, dx, hw, cx, F, vien, dai, vai, lat: y => lat(L, y), chan: undefined };   // chan: mép dưới thân khi có vẽ chân (nhanvat đặt, chan.js tuChan)
  return K;
}

// tô khối thân bằng một bộ màu (áo), có bóng bên khuất sáng theo hướng sáng của nhanvat
export function veThan(g, K, st, o = {}) {
  const y0 = o.y0 ?? K.L[0][0], y1 = o.y1 ?? K.chan ?? DAY;
  const pts = K.vien(y0, y1);
  // bóng: dải dọc phía xa máy (góc q/side là bên phải màn hình? không: bên trái là lưng ở góc nghiêng) → theo hướng sáng lx
  const lx = o.lx ?? -1, sh = [];
  if (o.bong !== false) {
    const ys = [y0 + 40, (y0 + y1) / 2, y1];
    const side = lx < 0 ? 1 : -1;   // sáng từ trái → bóng mép phải
    sh.push([...ys.map(y => [K.cx(y) + side * K.hw(y), y]), ...ys.slice().reverse().map(y => [K.cx(y) + side * K.hw(y) * .62, y])]);
  }
  cel(g, poly(pts), { ...st, sh: [...(st.sh || []), ...sh] });
  return pts;
}

// —— canh khung: mép dưới của thân (y = DAY) phải ra ngoài khung hình. Gọi trong nhanvat sau khi vẽ; cảnh báo một lần mỗi cảnh/nhân vật.
const daBao = new Set();
export function canhKhung(g, ten, view, day = DAY) {   // day: mép dưới của hình đã vẽ (thân DAY, có chân thì đế giày)
  const m = g.getTransform(), y = m.d * day + m.f, H = g.canvas?.height || 1080;
  if (day > DAY) return;   // có chân: đứng cả người, không có mép cắt
  if (y < H - 1) {
    const key = ten + '|' + view + '|' + Math.round(y / 40);
    if (!daBao.has(key)) { daBao.add(key); console.warn(`[than.js] lộ mép dưới thân của ${ten} (${view}) ở y≈${Math.round(y)} < ${H}: hạ nhân vật, phóng to, hoặc che bằng tiền cảnh`); }
    (globalThis.__LO_THAN ||= []).push({ ten, view, y: Math.round(y) });
  }
}

// đồ trên mặt trước của thân (đường khuy, cổ V, ve áo, túi, phù hiệu): viết MỘT lần như nhìn thẳng [u, y, góc?], tự quay theo góc nhìn.
// Trả null nếu cả mảng đã khuất hẳn sau thân (k < kMin ở mọi điểm).
export function matTruoc(K, pts, kMin = -.15) {
  let thay = false;
  const out = pts.map(([u, y, c]) => { const [X, Y, k] = K.F(u, y); if (k > kMin) thay = true; return c ? [X, Y, c] : [X, Y]; });
  return thay ? out : null;
}
