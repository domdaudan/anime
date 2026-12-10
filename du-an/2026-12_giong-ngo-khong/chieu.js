// Hiệu ứng chiêu thức kiểu cel 80s: lớp màu phẳng cạnh cứng trên hình (g) + ánh sáng xuyên qua trên lớp phát sáng (e).
// Mọi hình đổi theo "drawing" (số hình 12 hình/giây) để rung kiểu vẽ tay, không mượt kiểu số.
// Cầu khí và tia Kamehameha (xanh), lửa rồng (cam), tia điện, vụ nổ, khói, đá bay, đầu rồng Cầu Rồng, Thái Dương Quyền (chớp loá trắng).
// Từ phim Goku vs Trường Con (09–10/12/2026); cách dùng từng hàm xem scenes.js của du-an/2026-12_goku-cau-rong-danh.
import { cel, path, poly, line, rgba, mix, TAU, rng, W, H, LWK, airbrush } from './cel.js';
import { speedLines, flare } from './fx.js';

export const KAME = { out: '#2a58ff', mid: '#5ad2ff', core: '#ffffff', glow: '#48b4ff', line: '#14246a' };
export const LUA = { out: '#ff4412', mid: '#ffb21e', core: '#fff6c8', glow: '#ff8a2a', line: '#6a1404' };

// đường viền răng cưa quanh tâm: bán kính r, n điểm, độ gồ ghề j (đổi theo drawing)
function blob(cx, cy, rx, ry, n, j, R, rot = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = rot + i * TAU / n, k = 1 + (R() - .5) * 2 * j; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  return pts;
}

// —— cầu khí: ba lớp cel (xanh đậm → xanh lơ → lõi trắng), quầng phát sáng, hạt tụ vào tâm ——
export function cauKhi(g, e, x, y, r, drawing, o = {}) {
  const C = o.pal || KAME, R = rng(500 + drawing * 7);
  const gr = e.createRadialGradient(x, y, 0, x, y, r * 4.2);
  gr.addColorStop(0, rgba('#ffffff', .95)); gr.addColorStop(.16, rgba(C.glow, .8)); gr.addColorStop(.5, rgba(C.glow, .25)); gr.addColorStop(1, rgba(C.glow, 0));
  e.fillStyle = gr; e.beginPath(); e.arc(x, y, r * 4.2, 0, TAU); e.fill();
  cel(g, blob(x, y, r * 1.12, r * 1.12, 16, .1, R, drawing), { f: C.out, l: C.line, lw: 3 });
  cel(g, blob(x, y, r * .8, r * .8, 14, .08, R, -drawing), { f: C.mid });
  cel(g, blob(x - r * .08, y - r * .08, r * .48, r * .48, 12, .06, R), { f: C.core });
  // hạt khí bay vào tâm (vệt ngắn hướng tâm)
  const n = o.hat ?? 26;
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, d = r * (1.6 + R() * 2.6), L = r * (.25 + R() * .4);
    const x0 = x + Math.cos(a) * d, y0 = y + Math.sin(a) * d, x1 = x + Math.cos(a) * (d - L), y1 = y + Math.sin(a) * (d - L);
    for (const [c, w, col] of [[e, 6, rgba(C.glow, .7)], [g, 2.5, C.mid]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
  }
}

// —— tia điện: đường gãy khúc trắng viền xanh ——
export function tiaDien(g, e, x, y, r0, r1, n, drawing, col = KAME.mid) {
  const R = rng(900 + drawing * 13);
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, len = r0 + R() * (r1 - r0), seg = 6, pts = [];
    for (let k = 0; k <= seg; k++) { const d = r0 * .6 + (len - r0 * .6) * k / seg, aa = a + (R() - .5) * .5; pts.push([x + Math.cos(aa) * d, y + Math.sin(aa) * d]); }
    for (const [c, w, cc] of [[e, 10, rgba(col, .6)], [g, 5, col], [g, 2, '#ffffff']]) { c.strokeStyle = cc; c.lineWidth = w; c.lineJoin = 'miter'; c.lineCap = 'round'; c.beginPath(); pts.forEach((p, j) => c[j ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke(); }
  }
}

// —— tia chưởng: từ (x0,y0) theo góc ang, dài L, nửa bề ngang w; mép sóng răng cưa đổi theo drawing; đầu tia là khối cầu ——
export function tiaChuong(g, e, x0, y0, ang, L, w, drawing, o = {}) {
  const C = o.pal || KAME, R = rng(700 + drawing * 11), n = Math.max(8, Math.floor(L / 60));
  const band = (k, j) => {   // dải bề ngang w*k, mép gồ ghề j
    const top = [], bot = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = u * L, taper = .55 + .45 * Math.min(1, u * 4), wob = 1 + (R() - .5) * j + .06 * Math.sin(u * 22 + drawing * 1.7);
      top.push([x, -w * k * taper * wob]); bot.push([x, w * k * taper * (1 + (R() - .5) * j)]);
    }
    return top.concat(bot.reverse());
  };
  for (const c of [g, e]) { c.save(); c.translate(x0, y0); c.rotate(ang); }
  // phát sáng: dải rộng mềm
  const gl = e.createLinearGradient(0, -w * 3, 0, w * 3);
  gl.addColorStop(0, rgba(C.glow, 0)); gl.addColorStop(.35, rgba(C.glow, .55)); gl.addColorStop(.5, rgba('#ffffff', .95)); gl.addColorStop(.65, rgba(C.glow, .55)); gl.addColorStop(1, rgba(C.glow, 0));
  e.fillStyle = gl; e.beginPath(); e.roundRect(-w * 1.5, -w * 3, L + w * 1.5, w * 6, w * 3); e.fill();
  cel(g, band(1, .22), { f: C.out, l: C.line, lw: 3 });
  cel(g, band(.66, .18), { f: C.mid });
  cel(g, band(.32, .12), { f: C.core });
  // vệt xoắn dọc tia (tốc độ)
  for (let i = 0; i < 14; i++) {
    const x = R() * L, l = 80 + R() * 260, yy = (R() - .5) * w * 1.3;
    g.fillStyle = rgba(i % 2 ? '#ffffff' : C.mid, .8); g.fillRect(x, yy, l, 3 + R() * 4);
  }
  if (o.dau !== false) {   // đầu tia
    const hr = w * 1.35;
    cel(g, blob(L, 0, hr * 1.1, hr, 14, .14, R, drawing), { f: C.out, l: C.line, lw: 3 });
    cel(g, blob(L, 0, hr * .8, hr * .72, 12, .1, R), { f: C.mid });
    cel(g, blob(L - hr * .1, 0, hr * .5, hr * .44, 10, .08, R), { f: C.core });
    const hg = e.createRadialGradient(L, 0, 0, L, 0, hr * 3); hg.addColorStop(0, rgba('#ffffff', 1)); hg.addColorStop(.3, rgba(C.glow, .6)); hg.addColorStop(1, rgba(C.glow, 0));
    e.fillStyle = hg; e.beginPath(); e.arc(L, 0, hr * 3, 0, TAU); e.fill();
  }
  if (o.goc !== false) {   // vòng sáng ở gốc
    cel(g, blob(0, 0, w * 1.15, w * 1.15, 12, .1, R), { f: C.mid, l: C.line, lw: 3 });
    cel(g, blob(0, 0, w * .7, w * .7, 10, .08, R), { f: C.core });
  }
  for (const c of [g, e]) c.restore();
}

// —— lửa phun: như tia nhưng mép thành lưỡi lửa lớn, bề ngang loe dần, có cụm lửa tách ra ——
export function luaPhun(g, e, x0, y0, ang, L, w, drawing, o = {}) {
  const C = o.pal || LUA, R = rng(1300 + drawing * 17), n = Math.max(10, Math.floor(L / 45));
  const band = (k) => {
    const top = [], bot = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = u * L, wid = w * k * (.25 + .75 * Math.pow(u, .6));
      const lick = i % 2 ? 1.28 : .82;   // lưỡi lửa: so le phồng / thắt
      top.push([x, -wid * lick * (1 + (R() - .5) * .3), i % 2]); bot.push([x, wid * (i % 2 ? .82 : 1.28) * (1 + (R() - .5) * .3), (i + 1) % 2]);
    }
    return top.concat(bot.reverse());
  };
  for (const c of [g, e]) { c.save(); c.translate(x0, y0); c.rotate(ang); }
  const gl = e.createLinearGradient(0, -w * 2.6, 0, w * 2.6);
  gl.addColorStop(0, rgba(C.glow, 0)); gl.addColorStop(.5, rgba('#ffd890', .9)); gl.addColorStop(1, rgba(C.glow, 0));
  e.fillStyle = gl; e.beginPath(); e.moveTo(0, -w * .4); e.lineTo(L, -w * 2.6); e.lineTo(L, w * 2.6); e.lineTo(0, w * .4); e.fill();
  cel(g, band(1), { f: C.out, l: C.line, lw: 3 });
  cel(g, band(.68), { f: C.mid });
  cel(g, band(.36), { f: C.core });
  for (let i = 0; i < 9; i++) {   // cụm lửa tách ra ở mép
    const u = .35 + R() * .65, x = u * L, s = (R() < .5 ? -1 : 1), yy = s * w * (.7 + .6 * u) * (1 + R() * .5), r = w * (.12 + R() * .2);
    cel(g, blob(x, yy, r * 1.2, r, 7, .3, R, R() * 6), { f: R() < .5 ? C.out : C.mid, l: C.line, lw: 2 });
  }
  for (const c of [g, e]) c.restore();
}

// —— vụ nổ: các lớp mây lửa răng cưa nở ra theo k (0..1), vòng sóng xung kích, đổi drawing ——
export function vuNo(g, e, x, y, R0, k, drawing) {
  const R = rng(1700 + drawing * 19), r = R0 * (.25 + .75 * Math.pow(k, .5));
  const gr = e.createRadialGradient(x, y, 0, x, y, r * 2.4); gr.addColorStop(0, rgba('#ffffff', 1)); gr.addColorStop(.3, rgba('#ffb050', .8 * (1 - k * .5))); gr.addColorStop(1, rgba('#ff5020', 0));
  e.fillStyle = gr; e.beginPath(); e.arc(x, y, r * 2.4, 0, TAU); e.fill();
  if (k < .6) { g.strokeStyle = rgba('#ffffff', .8 * (1 - k / .6)); g.lineWidth = 10; g.beginPath(); g.ellipse(x, y, r * 1.9 * (k + .4), r * 1.2 * (k + .4), 0, 0, TAU); g.stroke(); }
  const cols = [['#6a2a48', '#3a1028'], ['#ff5a1e', '#b8300c'], ['#ffb424', '#e07a10'], ['#fff4c8', '#ffe08a']];
  cols.forEach(([f, s], i) => {
    const rr = r * (1 - i * .22) * (i === 0 ? 1 + k * .15 : 1);
    cel(g, poly(blob(x, y - i * r * .04, rr * 1.15, rr, 13 - i, .28, R, drawing * .3 + i)), { f, s, so: [-rr * .12, -rr * .1], l: i ? null : '#2a0a18', lw: 3 });
  });
}

// —— khói: cụm mây cel xám tím, bóng cạnh cứng, bay lên (t liên tục, vẽ theo 12 hình/giây) ——
export function khoi(g, x, y, n, t, seed, o = {}) {
  const R = rng(seed), f = o.f || '#8a8098', s = o.s || '#5a5068', l = o.l || '#2e2838', h = o.h || '#b8b0c4';
  for (let i = 0; i < n; i++) {
    const ph = R(), life = (t * (o.v ?? .5) + ph) % 1, ox = (R() - .5) * (o.rx ?? 80), rise = life * (o.up ?? 260), r = (o.r ?? 26) * (.6 + life * 1.1) * (.7 + R() * .6);
    const cx = x + ox + Math.sin(life * 5 + ph * 9) * 14, cy = y - rise, Rp = rng(seed + i * 31 + Math.floor(t * 12));
    if ((o.a ?? 1) * (1 - life) < .15) continue;
    g.save(); g.globalAlpha = Math.min(1, (o.a ?? 1) * (1 - life) * 1.6);
    const P = new Path2D(), V = new Path2D(), lw = 2.5;   // một cụm khói = 4 vòng tròn chồng nhau; viền chung vẽ trước (vòng to hơn lw), lòng tô sau
    for (let k = 0; k < 4; k++) {
      const a = k * 1.9 + ph * 6, d = k ? r * .55 : 0, rr = r * (k ? .62 + Rp() * .2 : .8), px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d * .7;
      P.moveTo(px + rr, py); P.arc(px, py, rr, 0, TAU); V.moveTo(px + rr + lw, py); V.arc(px, py, rr + lw, 0, TAU);
    }
    g.fillStyle = l; g.fill(V);
    cel(g, P, { f, s, so: [-r * .22, -r * .28], h, ho: [r * .25, r * .25] });
    g.restore();
  }
}

// —— đá vụn bay lên (lúc gồng khí) ——
export function daBay(g, t, n, seed, y0, o = {}) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = R() * W, ph = R(), sp = .4 + R() * .6, life = (t * sp + ph) % 1, y = y0 - life * (o.up ?? 700), s = 6 + R() * 16, rot = life * 6 + R() * 6;
    g.save(); g.translate(x + Math.sin(life * 4 + i) * 10, y); g.rotate(rot);
    cel(g, poly([[-s, -s * .4], [-s * .2, -s], [s, -s * .3], [s * .6, s * .8], [-s * .7, s * .6]]), { f: o.f || '#6a5a78', s: o.s || '#3a2e4a', sh: [[[-s, 0], [s, 0], [s * .6, s * .8], [-s * .7, s * .6]]], l: '#1e1428', lw: 2 });
    g.restore();
  }
}

// —— đầu rồng Cầu Rồng: thép vàng, sừng, bờm gai, râu, hàm dưới há theo mo (0..1). Toạ độ: gáy (0,0), mõm hướng phải ——
export const RONG = { f: '#f2b62a', s: '#b0700e', h: '#ffe48a', l: '#5a3004', sung: '#f6e8b8', sungS: '#c8b070', mieng: '#5a0a14', luoi: '#d04050', rang: '#fffaf0', mat: '#ffe23a' };
export function dauRong(g, mo, o = {}) {
  const C = { ...RONG, ...(o.pal || {}) }, rim = o.rim, st = { f: C.f, s: C.s, h: C.h, l: C.l, lw: 3, rim };
  const a = mo * .5;   // góc há hàm
  // cổ: ống thân rồng đi về sau, có vảy gai
  cel(g, [[-20, -40], [40, -20], [30, 60], [-60, 150], [-180, 230], [-260, 250, 1], [-250, 160], [-150, 100], [-70, 30]], { ...st, so: [-14, -10], ho: [6, 6] });
  for (let i = 0; i < 6; i++) { const x = -30 - i * 40, y = -30 + i * 44; cel(g, [[x, y], [x - 30, y - 46, 1], [x - 26, y + 14]], { f: C.f, s: C.s, sh: [[[x - 30, y - 46], [x - 26, y + 14], [x - 14, y + 4]]], l: C.l, lw: 2.5 }); }
  // sừng (2 nhánh)
  for (const [dx, dy, k] of [[10, -40, 1], [-10, -30, .85]]) {
    cel(g, [[dx, dy], [dx - 90 * k, dy - 110 * k], [dx - 150 * k, dy - 150 * k, 1], [dx - 110 * k, dy - 96 * k], [dx - 60 * k, dy - 40 * k], [dx + 24, dy + 8]], { f: C.sung, s: C.sungS, so: [-6, -6], l: C.l, lw: 2.5 });
    cel(g, [[dx - 70 * k, dy - 80 * k], [dx - 70 * k, dy - 150 * k, 1], [dx - 50 * k, dy - 76 * k]], { f: C.sung, l: C.l, lw: 2 });
  }
  // hàm dưới (xoay quanh khớp)
  g.save(); g.translate(40, 20); g.rotate(a);
  cel(g, [[-10, 0], [100, 6], [230, 14], [270, 22, 1], [220, 46], [90, 50], [0, 36]], { ...st, so: [-8, -8] });
  for (let i = 0; i < 7; i++) { const x = 60 + i * 28; cel(g, [[x, 8], [x + 10, -14, 1], [x + 20, 9]], { f: C.rang, l: C.l, lw: 1.5 }); }
  g.restore();
  // lòng miệng (sau hàm trên)
  if (mo > .02) { cel(g, [[40, 10], [270, 0], [40 + Math.cos(a) * 260, 20 + Math.sin(a) * 260]], { f: C.mieng }); cel(g, [[70, 30], [200, 20 + 60 * mo], [80, 40 + 30 * mo]], { f: C.luoi }); }
  // hàm trên + mõm
  cel(g, [[-20, -40], [60, -78], [170, -74], [250, -56], [300, -34, 1], [306, -8], [282, 6, 1], [160, 8], [40, 14], [-10, 10]], { ...st, so: [-10, -10], ho: [5, 6] });
  for (let i = 0; i < 8; i++) { const x = 70 + i * 26; cel(g, [[x, 6], [x + 10, 26, 1], [x + 20, 6]], { f: C.rang, l: C.l, lw: 1.5 }); }
  cel(g, [[288, -30], [300, -24], [290, -18]], { f: C.l });   // lỗ mũi
  // mắt + gờ mày
  cel(g, [[120, -52], [150, -64], [178, -56, 1], [150, -44]], { f: C.mat, l: C.l, lw: 2.5 });
  cel(g, [[146, -60], [156, -60], [152, -46]], { f: '#c01010' });
  cel(g, [[90, -70], [150, -84], [196, -70, 1], [150, -72]], { f: C.f, s: C.s, so: [0, -4], l: C.l, lw: 2.5 });
  // râu rồng: hai dải dài từ mõm
  for (const [k, yy] of [[1, -16], [-.6, 0]]) {
    const ph = (o.ph || 0) * TAU, pts = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([290 - u * 40 + u * u * 60, yy + u * 160 * k + Math.sin(ph + u * 5) * 18 * u]); }
    line(g, pts, C.l, 9); line(g, pts, C.h, 5);
  }
  // bờm gai sau đầu
  for (let i = 0; i < 4; i++) { const y = -50 + i * 26; cel(g, [[-6, y], [-70 - i * 6, y - 20, 1], [-10, y + 18]], { f: C.f, s: C.s, sh: [[[-70 - i * 6, y - 20], [-10, y + 18], [-4, y + 6]]], l: C.l, lw: 2.5 }); }
}

// —— thân rồng của cầu (vẽ vào ảnh nền): ống thép vàng uốn lượn quanh mặt cầu y0, biên độ A, bước sóng lam ——
export const thanY = (x, y0, A, lam) => y0 - 30 + A * Math.sin(TAU * x / lam);
export function thanRong(g, e, x0, x1, y0, A, lam, s = 1) {
  const pts = []; for (let x = x0; x <= x1; x += 12) pts.push([x, thanY(x, y0, A, lam)]);
  const st = (c, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke(); };
  st(g, 30 * s, RONG.l); st(g, 24 * s, RONG.f);
  g.save(); g.translate(0, 6 * s); st(g, 10 * s, RONG.s); g.restore();
  g.save(); g.translate(0, -6 * s); st(g, 5 * s, RONG.h); g.restore();
  for (let x = x0; x <= x1; x += 26 * s) {   // gai lưng
    const y = thanY(x, y0, A, lam), d = (thanY(x + 1, y0, A, lam) - y), n = Math.atan(d);
    g.save(); g.translate(x, y); g.rotate(n);
    g.fillStyle = RONG.f; g.strokeStyle = RONG.l; g.lineWidth = 2; g.beginPath(); g.moveTo(-8 * s, -10 * s); g.lineTo(0, -26 * s); g.lineTo(8 * s, -10 * s); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }
  st(e, 46 * s, rgba('#ffb428', .45)); st(e, 18 * s, rgba('#ffe08a', .7));
}

// —— Thái Dương Quyền (chớp loá): tụ sáng ở (x, y) (giữa hai bàn tay trên trán, không đè mắt) rồi loá trắng cả khung ——
// thaiDuongTu: k 0→1 từ lúc giơ tay tới lúc loá. thaiDuongLoa: kl 0→1 trong 0,25 s đầu của cú loá; trả về tham số post (phơi sáng, bloom).
// Sau cú cắt, cảnh kế vẫn còn trắng: trangLoa(g, trang) với trang 1→0 trong ~0,9 s. Nhạc chừa chỗ cho tiếng hô; tiếng động: glint to + impact nhẹ.
export function thaiDuongTu(e, x, y, k) {
  if (k <= 0) return;
  airbrush(e, x, y, 60 + 150 * k, 50 + 110 * k, '#fff6c0', .35 + .35 * k);
  flare(e, x, y, .2 + .35 * k, '#ffffff', { streak: 500 + 1000 * k });
}
export function thaiDuongLoa(g, e, x, y, kl, drawing) {
  g.fillStyle = rgba('#fffef4', .92 - .2 * kl); g.fillRect(0, 0, W, H);
  speedLines(g, drawing, { type: 'radial', cx: x, cy: y, n: 90, col: '#ffe8a0', a: .5, r0: 200, seed: 137 });
  airbrush(e, x, y, 2400, 2400, '#ffffff', 1);
  return { expo: 1.6, bloom: .6 };
}
export function trangLoa(g, trang) { if (trang > 0) { g.fillStyle = rgba('#fffef4', .85 * trang); g.fillRect(0, 0, W, H); } }
