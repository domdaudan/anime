// Hiệu ứng đánh nhau kiểu cel 80s (vẽ tay, không mờ mềm kiểu kỹ thuật số). Thêm 09/12/2026, dùng cùng vo.js.
// fx.js của gốc giữ nguyên (mưa, tia tốc độ, flare); ở đây chỉ thêm thứ của cảnh đánh:
//   vaCham  chớp va chạm: ngôi sao răng cưa trắng + viền màu + tia lửa, đổi hình mỗi 2 khung (12 hình/giây)
//   vongSong  vòng sóng xung kích quanh trục cú đánh (ở góc ngang là elip đứng)
//   bongDon  bóng đơn sắc của nhân vật (ảnh dư khi lao, bóng trong khung tác động)
//   vetNhoe  vệt nhoè sau tay / chân vừa vung (hình đầu sau cú cắt thế)
//   khungTacDong  khung tác động hai hình (trắng–đen) lúc trúng đòn nặng
//   rung  rung máy theo hình (12 hình/giây)
import { canvas, rng, rgba, mix, TAU, W, H, hash } from './cel.js';
import { speedLines } from './fx.js';

const hinh = t => Math.floor(t * 12 + 1e-6);   // số thứ tự hình vẽ trên hai

export function rung(t, a, seed = 0) {
  if (a <= 0) return [0, 0];
  const R = rng(9000 + hinh(t) * 7 + seed);
  return [(R() * 2 - 1) * a, (R() * 2 - 1) * a * .7];
}

// chớp va chạm. k: 0 → 1 (tuổi của chớp, 0 = vừa trúng). ang: hướng cú đánh (rad, chớp toé về phía trước)
export function vaCham(g, e, x, y, r, t, k, o = {}) {
  if (k >= 1) return;
  const R = rng(7000 + hinh(t) * 13 + (o.seed || 0)), col = o.col || '#ffd24a', ang = o.ang ?? 0;
  const rr = r * (k < .15 ? .7 + 2 * k : 1 - .5 * (k - .15));
  const n = o.n || 11, P = [];
  for (let i = 0; i < 2 * n; i++) {
    const a = i / (2 * n) * TAU + R() * .2, dai = i % 2 ? .34 + R() * .12 : .8 + R() * .5;
    const kd = 1 + .6 * Math.max(0, Math.cos(a - ang));   // dài hơn về hướng cú đánh
    P.push([x + Math.cos(a) * rr * dai * kd, y + Math.sin(a) * rr * dai * kd * .9]);
  }
  const ve = (c, f, l, lw) => { c.beginPath(); P.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.closePath(); if (l) { c.strokeStyle = l; c.lineWidth = lw; c.lineJoin = 'miter'; c.stroke(); } c.fillStyle = f; c.fill(); };
  g.save(); g.globalAlpha = k > .6 ? 1 - (k - .6) / .4 : 1;
  ve(g, col, mix(col, '#000000', .55), 6);
  g.translate(x, y); g.scale(.55, .55); g.translate(-x, -y); ve(g, '#ffffff');
  g.restore();
  // tia lửa: nét thẳng ngắn bắn ra
  g.save(); g.strokeStyle = '#ffffff'; g.lineCap = 'round';
  for (let i = 0; i < (o.tia ?? 10); i++) {
    const a = ang + (R() - .5) * 2.6, d0 = rr * (.6 + R() * .5) + k * r * 1.4, d1 = d0 + r * (.2 + R() * .5) * (1 - k);
    g.lineWidth = 3 + R() * 4; g.beginPath(); g.moveTo(x + Math.cos(a) * d0, y + Math.sin(a) * d0); g.lineTo(x + Math.cos(a) * d1, y + Math.sin(a) * d1); g.stroke();
  }
  g.restore();
  if (e) { const gr = e.createRadialGradient(x, y, 0, x, y, rr * 2.2); gr.addColorStop(0, rgba('#ffffff', .95 * (1 - k))); gr.addColorStop(.35, rgba(col, .7 * (1 - k))); gr.addColorStop(1, rgba(col, 0)); e.fillStyle = gr; e.fillRect(x - rr * 2.2, y - rr * 2.2, rr * 4.4, rr * 4.4); }
}

// vòng sóng: elip đứng (trục cú đánh nằm ngang trên màn hình), nở ra và mỏng dần
export function vongSong(g, e, x, y, r, k, o = {}) {
  if (k >= 1) return;
  const col = o.col || '#ffffff', R = r * (.25 + 1.1 * Math.sqrt(k)), lw = 26 * (1 - k) + 2, dep = o.dep ?? .32;
  for (const [c, a, w] of [[g, .85, lw], [e, .6, lw * 2.2]]) {
    if (!c) continue;
    c.save(); c.strokeStyle = rgba(col, a * (1 - k)); c.lineWidth = w;
    c.beginPath(); c.ellipse(x, y, R * dep, R, o.nghieng || 0, 0, TAU); c.stroke(); c.restore();
  }
}

// bóng đơn sắc: ve(c) vẽ nhân vật lên một canvas tạm; bóng = hình đó tô một màu, dán với độ mờ a
const [BC, BG] = canvas(W, H);
export function bongDon(c, ve, col, a = 1) {
  BG.setTransform(1, 0, 0, 1, 0, 0); BG.globalCompositeOperation = 'source-over'; BG.globalAlpha = 1; BG.clearRect(0, 0, W, H);
  ve(BG);
  BG.setTransform(1, 0, 0, 1, 0, 0); BG.globalCompositeOperation = 'source-in'; BG.fillStyle = col; BG.fillRect(0, 0, W, H); BG.globalCompositeOperation = 'source-over';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(BC, 0, 0); c.restore();
}

// vệt nhoè: từ điểm cũ p0 tới điểm mới p1 (màn hình), dải nét mảnh thuôn nhọn phía sau, rộng w
export function vetNhoe(g, p0, p1, w, col = '#ffffff', t = 0) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy);
  if (L < 8) return;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux, R = rng(8000 + hinh(t));
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const o = (i / 8 - .5) * w, dai = L * (.55 + R() * .45), ax = p1[0] + nx * o, ay = p1[1] + ny * o;
    g.strokeStyle = rgba(col, .5 + R() * .4); g.lineWidth = 2 + R() * 5 * (1 - Math.abs(o) / w);
    g.beginPath(); g.moveTo(ax - ux * w * .3, ay - uy * w * .3); g.lineTo(ax - ux * dai, ay - uy * dai); g.stroke();
  }
  g.restore();
}

// khung tác động hai hình: k = 0 (nền trắng, bóng đen, tia đen) | 1 (nền đen, bóng trắng, tia màu). ves: các hàm vẽ nhân vật (c) => …
export function khungTacDong(g, e, k, cx, cy, ves, col = '#ffd24a') {
  const sang = k === 0;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = sang ? '#f4f0ff' : '#06030e'; g.fillRect(0, 0, W, H);
  speedLines(g, sang ? 2 : 1, { type: 'radial', cx, cy, n: sang ? 70 : 90, col: sang ? '#0a0612' : col, a: .9, r0: sang ? 380 : 120, seed: 60 + k });
  g.restore();
  for (const ve of ves) bongDon(g, ve, sang ? '#0a0612' : '#ffffff', 1);
  if (e) { e.save(); e.setTransform(1, 0, 0, 1, 0, 0); e.fillStyle = '#000'; e.fillRect(0, 0, W, H); e.restore(); }   // tắt ánh sáng nền: khung tác động là hình phẳng hai màu, không nhoè sáng
}
