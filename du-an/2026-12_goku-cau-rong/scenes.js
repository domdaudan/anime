// Goku đối đầu Trường Con ở Cầu Rồng: các cảnh (TREATMENT.md §3). Mỗi cảnh (S) => over (thông số chỉnh màu cho post.js).
// Bốn lớp của phong cách: nền vẽ sẵn (A, vẽ một lần lúc tải) · cel nhân vật (celLayer, 12 hình/giây) · ánh sáng xuyên qua (e) · băng CRT (post.js).
import { W, H, TAU, LWK, rgba, mix, vgrad, airbrush, hash, rng, cel, poly, line } from './cel.js';
import { NEON } from './bg.js';
import { speedLines, flare, lamp, trail } from './fx.js';
import { celLayer } from './layer.js';
import { nhanvat } from './nhanvat.js';
import { limb } from './limb.js';
import * as GK from './nv/goku.js';
import * as TC from './nv/truong-con.js';
import { T, BAR, BEAT, q8 } from './story.js';
import { cauKhi, tiaDien, tiaChuong, luaPhun, vuNo, khoi, daBay, dauRong, thanY, KAME, LUA } from './chieu.js';
import { CAU } from './cau.js';

const f12 = t => Math.floor(t * 12 + 1e-6);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (x, a, b) => clamp((x - a) / (b - a));
const ss = x => x * x * (3 - 2 * x);
// rung máy: bước 24 hình/giây, biên độ a
const rung = (t, a) => [(hash(Math.floor(t * 24) * 1.7) - .5) * 2 * a, (hash(Math.floor(t * 24) * 2.9 + 3) - .5) * 2 * a];
const nhep = (S, who, base) => (S.vo && S.vo.who === who) ? ['talk', 'oh', 'talk', 'closed'][Math.floor(q8(S.t) * 8) % 4] : base;
const chop = (lt, at) => Math.abs(lt - at) < 1 / 16;
const KHOI = { f: '#c4bcd2', s: '#948aa8', h: '#ece8f4', l: '#6a6080' };   // khói xám tím sáng   // chớp mắt: đúng 1 hình 8 hình/giây

// vẽ một nhân vật vào lớp cel: x, y, tỉ lệ s; lat = quay sang trái (lật ngang)
function nv(c, NV, x, y, s, o, lat = false) {
  c.save(); c.translate(x, y); c.scale(lat ? -s : s, s);
  nhanvat(c, NV, NV.mau[o.mau || 'night'], { view: 'q', ...o });
  c.restore();
}
// dải sáng màu quét qua cel đang giữ yên (source-atop)
function quetSang(c, lt, cols, a = .2, v = 1300) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop';
  cols.forEach((col, k) => {
    const x = W + 300 - ((lt * v + k * 800) % 2800);
    const gr = c.createLinearGradient(x - 160, 0, x + 160, 0); gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(.5, rgba(col, a)); gr.addColorStop(1, rgba(col, 0));
    c.fillStyle = gr; c.beginPath(); c.moveTo(x - 160, 0); c.lineTo(x + 160, 0); c.lineTo(x + 40, H); c.lineTo(x - 280, H); c.fill();
  });
  c.globalCompositeOperation = 'source-over';
}
// bóng đơn sắc của một nhân vật (khung tác động)
function bong(S, NV, x, y, s, o, lat, fill) {
  celLayer(S, c => {
    LWK.k = .75; nv(c, NV, x, y, s, o, lat); LWK.k = 1;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = fill; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
  });
}
// hai hình tác động: (1) nền sáng, tia tối, bóng tối (2) âm bản. Trả về true khi đang ở hai hình này
function tacDong(S, NV, x, y, s, o, lat, cx, cy, mau) {
  const { g, lt } = S;
  if (lt >= 2 / 24) return false;
  const k = lt < 1 / 24;
  g.fillStyle = k ? '#f4f0ff' : '#06030e'; g.fillRect(0, 0, W, H);
  speedLines(g, k ? 2 : 1, { type: 'radial', cx, cy, n: k ? 70 : 90, col: k ? '#0a0612' : mau, a: .9, r0: k ? 380 : 120, seed: 60 + (k ? 2 : 1) });
  bong(S, NV, x, y, s, o, lat, k ? '#0a0612' : '#ffffff');
  return true;
}
// mắt kính gần (q, đã lật) ra toạ độ màn hình
const kinhAt = (x, y, s, low = 0) => [x + 20 * s, y + (26 + low) * s];

// —— 0–1. Cầu Rồng đêm: lia ngang tấm nền sông Hàn; Cân Đẩu Vân vụt qua trời ——
export function cau(S) {
  const { g, e, A, t, lt } = S, P = A.cau;
  const px = -(P.w - W) + (2 * BAR - lt) * 110;
  g.drawImage(P.c, px, 0); e.drawImage(P.e, px, 0);
  // đèn đổi màu chạy dọc thân rồng (24 hình/giây: ánh sáng đi trên mỗi hình)
  for (let k = 0; k < 7; k++) {
    const bx = ((lt * 420 + k * 520) % (CAU.x1 - 200)) + 100, col = NEON[k % NEON.length];
    lamp(null, e, bx + px, thanY(bx, CAU.y0, CAU.A, CAU.lam), 22, col, .8);
  }
  // lấp lánh trên mặt sông (đổi 12 hình/giây)
  const R = rng(40 + f12(t) % 3);
  for (let i = 0; i < 60; i++) { const x = R() * W, y = 700 + R() * 360, w = 6 + R() * 26; g.fillStyle = rgba(R() < .5 ? '#ffe08a' : '#b8c8ff', .35 + R() * .4); g.fillRect(x, y, w, 2); }
  // Cân Đẩu Vân: mây vàng chở một chấm cam, vệt sáng phía sau
  const u = seg(t, T.may, T.may + 1.4);
  if (u > 0 && u < 1) {
    const at = v => [-200 + v * (W * .78), 150 + 300 * v * v];
    const pts = []; for (let k = 0; k < 14; k++) pts.push(at(Math.max(0, u - k * .025)));
    trail(g, e, pts, '#ffd84a', 16);
    const [cx, cy] = at(u), Rc = rng(77 + f12(t) % 2);
    for (let k = 0; k < 5; k++) cel(g, [[cx - 40 + k * 18, cy], [cx - 30 + k * 18, cy - 22 - Rc() * 8], [cx - 10 + k * 18, cy - 18], [cx + 2 + k * 18, cy + 8]], { f: '#ffe04a', s: '#e09a18', so: [-4, -4], l: '#7a4a08', lw: 2 });
    cel(g, poly([[cx + 6, cy - 16], [cx + 18, cy - 44], [cx + 30, cy - 16]]), { f: '#ff8a1e', l: '#5a2006', lw: 2 });
    cel(g, poly([[cx + 8, cy - 44], [cx + 14, cy - 62], [cx + 20, cy - 50], [cx + 28, cy - 64], [cx + 30, cy - 44]]), { f: '#1a1a26', l: '#05060c', lw: 2 });
    lamp(null, e, cx, cy, 40, '#ffd84a', .9);
  }
  if (t >= T.tt) { g.fillStyle = rgba('#05031a', .45); g.fillRect(0, 0, W, H); chuTua(g, e, t - T.tt); }
  return {};
}

// —— tựa mạ crôm (giữ nguyên cách làm của khuôn) ——
export function chromeTitle(g, e, text, x, y, size, lt, o = {}) {
  const k = Math.floor(lt * 12), flick = o.static ? 1 : k < 1 ? 0 : k === 2 ? .3 : k === 4 ? .6 : 1;
  if (lt < 0) return;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.font = `italic 900 ${size}px Kanit`;
  const gr = g.createLinearGradient(0, y - size * .82, 0, y + size * .04);
  gr.addColorStop(0, '#e8f6ff'); gr.addColorStop(.46, '#7fc8ff'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.54, '#3a2a7a'); gr.addColorStop(.8, '#ff6aa0'); gr.addColorStop(1, '#ffd08a');
  g.strokeStyle = '#120830'; g.lineWidth = size * .113; g.strokeText(text, x, y);
  g.strokeStyle = o.neon || '#ff3fa4'; g.lineWidth = size * .043; g.strokeText(text, x, y);
  g.fillStyle = gr; g.fillText(text, x, y); g.restore();
  e.save(); e.textAlign = 'center'; e.textBaseline = 'alphabetic'; e.lineJoin = 'round'; e.font = `italic 900 ${size}px Kanit`;
  e.strokeStyle = rgba(o.neon || '#ff3fa4', .9 * flick); e.lineWidth = size * .07; e.strokeText(text, x, y);
  e.fillStyle = rgba('#9fd8ff', .35 * flick); e.fillText(text, x, y); e.restore();
  if (o.static) return;
  const tw = size * text.length * .62, su = seg(lt, .15, 1.2), sx = x - tw / 2 - 200 + su * (tw + 400);
  if (su > 0 && su < 1) {
  e.save(); e.globalCompositeOperation = 'lighter';
  const sg = e.createLinearGradient(sx - 120, 0, sx + 120, 0); sg.addColorStop(0, rgba('#ffffff', 0)); sg.addColorStop(.5, rgba('#ffffff', .75)); sg.addColorStop(1, rgba('#ffffff', 0));
  e.fillStyle = sg; e.fillRect(sx - 120, y - size * .9, 240, size); e.restore();
  }
  const ga = Math.sin(seg(lt, 1.1, 1.6) * Math.PI);
  if (ga > 0) flare(e, x - tw * .42, y - size * .72, .6 * ga, '#bfe6ff', { ghosts: false, streak: 700 });
  if (lt < 2 / 24) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); }
}

// —— 2. tựa phim ——
export function tua(S) {
  const { g, e, t, lt } = S;
  vgrad(g, 0, 0, W, H, [[0, '#03021a'], [.55, '#0d0a36'], [1, '#2a0d3a']]);
  const R = rng(91); for (let i = 0; i < 180; i++) { g.fillStyle = rgba('#ffffff', .2 + R() * .5); g.fillRect(R() * W, R() * H, 2, 2); }
  speedLines(g, f12(t), { type: 'h', n: 30, col: '#6a8aff', a: .35, hmax: 4, seed: 4 });
  vgrad(g, 0, 720, W, 360, [[0, rgba('#ffb428', 0)], [1, rgba('#ffb428', .3)]]);
  S.A.thanTua(g, e);
  chuTua(g, e, t - T.tt);
  return {};
}
// chữ tựa: đập vào từ hai nhịp cuối cảnh cầu, giữ nguyên chỗ qua cú cắt sang thẻ tựa
function chuTua(g, e, lt) {
  chromeTitle(g, e, 'GOKU', W / 2, 400, 230, lt);
  g.save(); g.textAlign = 'center'; g.font = '86px "Dela Gothic One"'; g.lineJoin = 'round';
  g.strokeStyle = '#120830'; g.lineWidth = 14; g.strokeText('VS', W / 2, 520); g.fillStyle = '#ff3fa4'; g.fillText('VS', W / 2, 520); g.restore();
  chromeTitle(g, e, 'TRƯỜNG CON', W / 2, 720, 180, lt - .25, { neon: '#35e7ff' });
  g.save(); g.textAlign = 'center'; g.font = '600 38px "Barlow SC"'; g.lineJoin = 'round'; g.letterSpacing = '12px';
  g.strokeStyle = rgba('#120830', .8); g.lineWidth = 8; g.strokeText('TRẬN CHIẾN CẦU RỒNG · ĐÀ NẴNG', W / 2, 830);
  g.fillStyle = rgba('#ffe8b0', .95); g.fillText('TRẬN CHIẾN CẦU RỒNG · ĐÀ NẴNG', W / 2, 830); g.letterSpacing = '0px'; g.restore();
}

// —— 3. Goku trên lưng rồng: bán thân 3/4 nhìn phải, gió, dải sáng vàng ——
export function goku(S) {
  const { g, e, A, t, lt } = S;
  g.drawImage(A.moG.c, -40 - lt * 24, 0); e.drawImage(A.moG.e, -40 - lt * 24, 0);
  speedLines(g, f12(t), { type: 'h', n: 26, col: '#ffe8b0', a: .18, hmax: 3, seed: 21 });
  const fr = f12(t), [sx, sy] = rung(t, 1.2);
  celLayer(S, c => {
    LWK.k = .75;
    nv(c, GK, 780 + sx, 610 + sy, 2.5, { expr: chop(lt, 1.7) ? 'closed' : 'sansang', mouth: chop(lt, 1.7) ? 'closed' : nhep(S, 'G', 'set'), ph: (fr % 4) / 4, wind: .6, rim: { c: '#ffc04a', d: [1.6, 1.2] } });
    LWK.k = 1; quetSang(c, lt, ['#ffb428', '#35e7ff', '#ffd23f'], .18);
  });
  return {};
}

// —— 4. Trường Con trước đầu rồng: nhìn trái, kính loé ——
export function truongcon(S) {
  const { g, e, A, t, lt } = S, X = 1180, Y = 610, s = 2.5;
  g.drawImage(A.moT.c, -lt * 20, 0); e.drawImage(A.moT.e, -lt * 20, 0);
  const fr = f12(t);
  celLayer(S, c => {
    LWK.k = .75;
    nv(c, TC, X, Y, s, { expr: S.vo && S.vo.who === 'C' ? 'noi' : 'ngau', mouth: nhep(S, 'C', 'set'), ph: (fr % 4) / 4, reflect: '#ffd040', rim: { c: '#ff6ad0', d: [1.6, 1.2] } }, true);
    LWK.k = 1; quetSang(c, lt, ['#ff3fa4', '#ffd23f'], .14, 900);
  });
  const ga = Math.sin(seg(t, T.glint, T.glint + .45) * Math.PI);
  if (ga > 0) { const [kx, ky] = kinhAt(X, Y, s); flare(e, kx, ky, .9 * ga, '#fff4c0', { streak: 1200 }); }
  return {};
}

// —— 5. tụ khí: cận hai bàn tay khum, cầu khí lớn dần, tia điện, đá bay ngược lên ——
function tayKhum(g, P, x, y, ang, lat, rim) {   // cổ tay ở (x,y), bàn tay chĩa theo ang, ngón khum về phía cầu khí (lat = khum lên)
  const sk = { f: P.skin.f, s: P.skin.s, h: P.skin.h, l: P.skin.l, lw: 3, rim };
  g.save(); g.translate(x, y); g.rotate(ang); if (lat) g.scale(1, -1);
  cel(g, limb([-700, 40], [0, 0], 150, 120), { ...sk, so: [0, -26], ho: [0, 8] });                         // cẳng tay
  cel(g, poly([[-150, -66], [-40, -62], [-40, 64], [-150, 70]]), { f: '#2c4cb0', s: '#1a2c76', so: [0, -18], l: '#0a1238', lw: 3 });   // băng cổ tay xanh
  cel(g, [[-10, -56], [120, -64], [170, -40], [176, 30], [120, 58], [0, 56]], { ...sk, so: [0, -22], ho: [0, 8] });   // lòng bàn tay
  for (let i = 0; i < 4; i++) {   // 4 ngón khum về phía cầu
    const y0 = -44 + i * 30, len = 92 - Math.abs(i - 1.3) * 12;
    cel(g, limb([160, y0], [160 + len * .6, y0 + 12], 30, 27), { ...sk, so: [0, -8] });
    cel(g, limb([160 + len * .6, y0 + 12], [160 + len * .8, y0 + 52], 27, 23), { ...sk, so: [-4, -6] });
  }
  cel(g, limb([40, 50], [130, 96], 40, 32), { ...sk, so: [0, -8] });   // ngón cái
  g.restore();
}
export function tuKhi(S) {
  const { g, e, t, lt } = S, fr = f12(t), k = ss(seg(lt, 0, BAR * .95)), [sx, sy] = rung(t, 2 + 6 * k);
  const ox = 1010 + sx, oy = 560 + sy, r = 40 + 120 * k;
  vgrad(g, 0, 0, W, H, [[0, '#03061a'], [1, '#0c1c52']]);
  speedLines(g, fr, { type: 'radial', cx: ox, cy: oy, n: 70, col: '#7fd0ff', a: .35 + .3 * k, r0: 260, seed: 31 });
  daBay(g, t, 26, 5, 1150, { up: 900 });
  const P = GK.mau.day, rim = { c: '#8fe8ff', d: [3, 0] };
  celLayer(S, c => {
    tayKhum(c, P, 640 + sx, 430 + sy, .32, false, rim);
    tayKhum(c, P, 640 + sx, 690 + sy, -.32, true, rim);
    // ánh xanh từ cầu khí hắt lên tay
    c.globalCompositeOperation = 'source-atop';
    const gr = c.createRadialGradient(ox, oy, 0, ox, oy, 520); gr.addColorStop(0, rgba('#8fe8ff', .45 * (.4 + k))); gr.addColorStop(1, rgba('#8fe8ff', 0));
    c.fillStyle = gr; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
  });
  cauKhi(g, e, ox, oy, r, fr, { hat: 18 + Math.round(20 * k) });
  tiaDien(g, e, ox, oy, r * 1.2, r * 2.6, 2 + Math.round(4 * k), fr);
  return { expo: 1.04 + .08 * k };
}

// —— 6. cận mắt Goku: ánh xanh trong mắt; nhịp cuối im hẳn, giữ hình ——
export function matGoku(S) {
  const { g, e, t, lt } = S, hush = t >= T.hush, tt = hush ? T.hush : t, fr = f12(tt), [sx, sy] = hush ? [0, 0] : rung(t, 5);
  vgrad(g, 0, 0, W, H, [[0, '#04061a'], [1, '#1a3a8a']]);
  if (!hush) speedLines(g, fr, { type: 'h', n: 40, col: '#8fe8ff', a: .3, hmax: 5, seed: 44 });
  airbrush(e, 300, 1100, 900, 400, '#48b4ff', hush ? .35 : .7);
  celLayer(S, c => {
    LWK.k = .45;
    nv(c, GK, 960 - 7 * 7 + sx, 560 - 22 * 7 + sy, 7, { expr: 'het', reflect: '#8fe8ff', ph: (fr % 4) / 4, wind: .9, rim: { c: '#8fe8ff', d: [1.6, 2] } });
    LWK.k = 1;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop';
    const gr = c.createLinearGradient(0, H, 0, 0); gr.addColorStop(0, rgba('#48b4ff', .35)); gr.addColorStop(.6, rgba('#48b4ff', 0));
    c.fillStyle = gr; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
  });
  return hush ? { expo: .92 } : {};
}

// —— 7. HA!: hai hình tác động, rồi tia Kamehameha bắn ngang khung ——
export function ban(S) {
  const { g, e, t, lt } = S, fr = f12(t);
  if (tacDong(S, GK, 460, 660, 2.1, { expr: 'het' }, false, 700, 740, '#48b4ff')) return { bloom: .3 };
  const [sx, sy] = rung(t, 12 * (1 - seg(lt, .1, 1.8)) + 2);
  vgrad(g, 0, 0, W, H, [[0, '#020418'], [1, '#0a1450']]);
  speedLines(g, fr, { type: 'h', n: 60, col: '#8fe8ff', a: .55, hmax: 7, seed: 71 });
  celLayer(S, c => {
    LWK.k = .8; nv(c, GK, 420 + sx, 660 + sy, 2.1, { expr: 'het', mouth: lt < .6 ? 'pant' : 'set', ph: (fr % 4) / 4, wind: .9, rim: { c: '#8fe8ff', d: [2, 0] } }); LWK.k = 1;
    c.save(); c.translate(820 + sx, 880 + sy); c.scale(.42, .42);
    tayKhum(c, GK.mau.day, -330, -110, -.22, false, { c: '#8fe8ff', d: [3, 0] }); tayKhum(c, GK.mau.day, -330, 110, -.5, true, { c: '#8fe8ff', d: [3, 0] });
    c.restore();
  });
  const L = (W + 300 - 820) * ss(seg(lt, 2 / 24, .34));
  tiaChuong(g, e, 820 + sx, 880 + sy, -.05, Math.max(40, L), 104 + 8 * Math.sin(fr), fr);
  return { expo: lt < .4 ? 1.25 : 1.1 };
}

// —— 8. Trường Con điềm tĩnh, ánh xanh tràn tới, đẩy kính ——
function ngonTay(g, P, x, y, k) {   // nắm tay, ngón trỏ chỉ lên; k: 0 dưới khung → 1 chạm sống kính
  const yy = y + (1 - k) * 420, sk = { f: P.skin.f, s: P.skin.s, l: P.skin.l, lw: 3 };
  cel(g, limb([x + 150, yy + 560], [x + 30, yy + 190], 74, 62), { f: P.shirt.f, s: P.shirt.s, so: [-10, 0], l: P.shirt.l, lw: 3 });
  cel(g, [[x - 34, yy + 96], [x + 30, yy + 90], [x + 44, yy + 124], [x + 34, yy + 168], [x - 26, yy + 166], [x - 42, yy + 128]], { ...sk, so: [-8, -6] });
  cel(g, limb([x + 10, yy + 100], [x - 6, yy], 20, 17), { ...sk, so: [-4, 0] });
}
export function dayKinh(S) {
  const { g, e, t, lt } = S, fr = f12(t), X = 1180, Y = 610, s = 2.6, k = seg(lt, 0, BAR);
  vgrad(g, 0, 0, W, H, [[0, '#06081e'], [1, '#101a48']]);
  const fl = g.createLinearGradient(0, 0, W * .9, 0); fl.addColorStop(0, rgba('#8fe8ff', .25 + .45 * k)); fl.addColorStop(1, rgba('#8fe8ff', 0));
  g.fillStyle = fl; g.fillRect(0, 0, W, H);
  airbrush(e, 0, 560, 500 + 700 * k, 520, '#48b4ff', .5 + .4 * k);
  speedLines(g, fr, { type: 'h', n: 40, col: '#bff0ff', a: .3, hmax: 4, seed: 83 });
  const pu = seg(t, T.push - .3, T.push + .15), kinh = t < T.push ? .45 : 0;
  celLayer(S, c => {
    LWK.k = .75;
    nv(c, TC, X, Y, s, { expr: 'ngau', E: { kinh }, ph: (fr % 4) / 4, reflect: '#8fe8ff', rim: { c: '#8fe8ff', d: [1.8, 0] } }, true);
    if (pu > 0 && t < T.push + .6) ngonTay(c, TC.mau.night, X - 11 * s, Y + (9 + kinh * 24) * s, Math.round(ss(pu) * 3) / 3);
    LWK.k = 1;
  });
  const L = 900 + 1500 * ss(k);
  tiaChuong(g, e, -1500, 600, 0, L, 104, fr, { goc: false });
  const ga = Math.sin(seg(t, T.push + .2, T.push + .7) * Math.PI);
  if (ga > 0) { const [kx, ky] = kinhAt(X, Y, s); flare(e, kx, ky, .55 * ga, '#ffffff', { streak: 1400 }); }
  return {};
}

// —— 9. dội: tia đâm vào tròng kính, sao loé, bẻ góc dội ngược ——
export function doi(S) {
  const { g, e, t, lt } = S, fr = f12(t), X = 1250, Y = 630, s = 2.4, [kx, ky] = kinhAt(X, Y, s);
  if (tacDong(S, TC, X, Y, s, { expr: 'ngau' }, true, kx, ky, '#48b4ff')) return { bloom: .4 };
  const [sx, sy] = rung(t, 10 * (1 - seg(lt, .1, 1.5)) + 1.5);
  vgrad(g, 0, 0, W, H, [[0, '#040616'], [1, '#0e1640']]);
  speedLines(g, fr, { type: 'radial', cx: kx, cy: ky, n: 60, col: '#bff0ff', a: .4, r0: 300, seed: 93 });
  const x0 = -200, y0 = ky + 120, a0 = Math.atan2(ky - y0, kx - x0);
  tiaChuong(g, e, x0, y0, a0, Math.hypot(kx - x0, ky - y0) - 30, 58, fr, { dau: false, goc: false });
  const L2 = 2600 * ss(seg(lt, .15, .75));
  if (L2 > 20) tiaChuong(g, e, kx + sx, ky + sy, -Math.PI / 2 + .62, L2, 70, fr + 5, { goc: false });
  celLayer(S, c => { LWK.k = .75; nv(c, TC, X + sx, Y + sy, s, { expr: 'nhech', ph: (fr % 4) / 4, reflect: '#ffffff', rim: { c: '#8fe8ff', d: [1.8, 0] } }, true); LWK.k = 1; });
  // sao bốn cánh cạnh cứng ở điểm dội
  const sr = 56 + 14 * Math.sin(fr * 2.1);
  cel(g, poly([[kx, ky - sr], [kx + 18, ky - 18], [kx + sr * 1.4, ky], [kx + 18, ky + 18], [kx, ky + sr], [kx - 18, ky + 18], [kx - sr * 1.4, ky], [kx - 18, ky - 18]]), { f: '#ffffff', l: '#48b4ff', lw: 3 });
  flare(e, kx, ky, .8, '#bff0ff', { streak: 1800 });
  return { expo: 1.12 };
}

// —— 10. rồng phun lửa: lửa cuốn theo tia xanh dội về ——
export function rongPhun(S) {
  const { g, e, A, t, lt } = S, fr = f12(t), [sx, sy] = rung(t, 4 + 6 * seg(lt, .2, .6)), mo = ss(seg(lt, 0, .3));
  g.drawImage(A.moT.c, -60, 0); e.drawImage(A.moT.e, -60, 0);
  g.fillStyle = rgba('#05030c', .35); g.fillRect(0, 0, W, H);
  const HX = 1560 + sx, HY = 430 + sy, HS = 1.5;
  // tia xanh dội về, từ trên phải lao vào họng lửa
  const bx = 420, by = -140, ex = HX - 230 * HS, ey = HY + 10 * HS, la = ss(seg(lt, 0, .3));
  if (lt < .5) tiaChuong(g, e, bx, by, Math.atan2(ey - by, ex - bx), Math.hypot(ex - bx, ey - by) * la, 70, fr, { goc: false, dau: la < 1 });
  celLayer(S, c => { c.translate(HX, HY); c.scale(-HS, HS); dauRong(c, mo, { ph: (fr % 6) / 6, rim: { c: '#ffd890', d: [2, 0] } }); });
  const mx = HX - 290 * HS, my = HY + 20 * HS, L = 1500 * ss(seg(lt, .15, .6));
  if (L > 10) {
    luaPhun(g, e, mx, my, Math.PI + .1, L, 160, fr);
    tiaChuong(g, e, mx, my, Math.PI + .1, L * .95, 34, fr + 3, { dau: false, goc: false });
  }
  return { expo: 1.08 };
}

// —— 11. trúng Goku: hai hình tác động, chớp trắng, vụ nổ cel, khói ——
export function trung(S) {
  const { g, e, t, lt } = S, fr = f12(t);
  if (tacDong(S, GK, 820, 620, 2.4, { expr: 'ngac' }, false, 820, 520, '#ff8a2a')) return { bloom: .4 };
  if (lt < 3 / 24) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); e.fillStyle = '#ffffff'; e.fillRect(0, 0, W, H); return { expo: 1.4 }; }
  const k = seg(lt, 3 / 24, 1.4), [sx, sy] = rung(t, 16 * (1 - k) + 1);
  vgrad(g, 0, 0, W, H, [[0, '#1a0614'], [1, '#3a1010']]);
  speedLines(g, fr, { type: 'radial', cx: 860, cy: 560, n: 80, col: '#ffb060', a: .5 * (1 - k * .6), r0: 500, seed: 111 });
  vuNo(g, e, 860 + sx, 560 + sy, 640, k, fr);
  khoi(g, 860, 820, 10, lt, 7, { r: 60, up: 600, rx: 900, v: .45, a: seg(lt, .7, 1.4), ...KHOI });
  return {};
}

// —— 12. Goku cháy xém: mặt nhọ, tóc bốc khói, mắt nhắm lả ——
export function chay(S) {
  const { g, e, t, lt } = S, fr = f12(t), X = 900, Y = 610, s = 2.5;
  vgrad(g, 0, 0, W, H, [[0, '#120a20'], [1, '#2a1626']]);
  const R = rng(5);
  for (let i = 0; i < 50; i++) {   // tàn lửa rơi
    const x = R() * W, ph = R(), y = ((lt * (60 + R() * 80) + ph * H) % H);
    lamp(g, e, x + Math.sin(lt * 2 + i) * 20, y, 4 + R() * 4, '#ff8a2a', .8);
  }
  const bob = (fr % 4 < 2 ? 0 : 3);
  celLayer(S, c => {
    LWK.k = .75;
    nv(c, GK, X, Y + bob, s, { expr: 'ngac', E: { open: 0, mouth: 'oh', brow: [-6, 7, 1], shoulders: 6 }, ph: (fr % 4) / 4, wind: .1 });
    LWK.k = 1;
    // muội đen: mảng răng cưa phủ lên mặt, tóc, áo (source-atop)
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop';
    const Rs = rng(19);
    for (const [lx, ly, r] of [[-40, 60, 26], [30, 80, 18], [-10, 100, 14], [20, -30, 40], [-70, -40, 34], [60, 0, 22], [-60, 200, 50], [80, 220, 44], [0, 150, 30]]) {
      const cx = X + lx * s, cy = Y + bob + ly * s, pts = [];
      for (let i = 0; i < 9; i++) { const a = i * TAU / 9, k = r * s * (.7 + Rs() * .5); pts.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k * .7]); }
      c.fillStyle = rgba('#2a2230', .55); c.fill(poly(pts));
    }
    c.globalCompositeOperation = 'source-over';
  });
  khoi(g, X - 10, Y - 110 * s, 5, lt, 3, { r: 70, up: 520, rx: 220, v: .4, ...KHOI });
  if (lt > 1.0) khoi(g, X + 40 * s, Y + 70 * s, 2, lt - 1.0, 9, { r: 22, up: 140, rx: 20, v: 1.2, a: 1 - seg(lt, 1.4, 1.9), ...KHOI });
  return { expo: .98 };
}

// —— 13. lời chốt: kính trễ, nhếch mép ——
export function chot(S) {
  const { g, e, A, t, lt } = S, fr = f12(t);
  g.drawImage(A.moT.c, -30 - lt * 16, 0); e.drawImage(A.moT.e, -30 - lt * 16, 0);
  const noi = S.vo && S.vo.who === 'C';
  celLayer(S, c => {
    LWK.k = .75;
    nv(c, TC, 1150, 610, 2.6, { expr: 'kinhtre', mouth: noi ? nhep(S, 'C', 'smile') : 'smile', ph: (fr % 4) / 4, reflect: '#ffd040', rim: { c: '#ffc04a', d: [1.6, 1.2] } }, true);
    LWK.k = 1; quetSang(c, lt, ['#ffd23f', '#ff3fa4'], .14, 900);
  });
  return {};
}

// —— 14–15. khung dừng: Trường Con thắng, CÒN TIẾP… ——
export function ket(S) {
  const { g, e, t, lt } = S, fr = f12(t);
  vgrad(g, 0, 0, W, H, [[0, '#1a0830'], [.6, '#6a1a4a'], [1, '#ff8a3a']]);
  speedLines(g, fr % 2, { type: 'radial', cx: 1380, cy: 520, n: 80, col: '#ffe8b0', a: .45, r0: 360, seed: 121 });
  celLayer(S, c => { LWK.k = .8; nv(c, TC, 1400, 650, 2.3, { expr: 'nhech', reflect: '#ffd040', rim: { c: '#ffc04a', d: [1.6, 1.2] } }, true); LWK.k = 1; });
  chromeTitle(g, e, 'TRƯỜNG CON', 640, 380, 140, lt, { neon: '#35e7ff' });
  chromeTitle(g, e, 'THẮNG!', 640, 690, 210, lt - .3);
  if (lt > 1.4 && (f12(lt) % 6 !== 0 || lt > 2.2)) {
    g.save(); g.textAlign = 'center'; g.font = '700 56px "Barlow SC"'; g.lineJoin = 'round'; g.letterSpacing = '8px';
    g.strokeStyle = '#120a1e'; g.lineWidth = 10; g.strokeText('CÒN TIẾP…', 640, 840); g.fillStyle = '#fff0a0'; g.fillText('CÒN TIẾP…', 640, 840);
    g.letterSpacing = '0px'; g.restore();
  }
  return {};
}
