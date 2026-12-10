// Goku đối đầu Trường Con ở Cầu Rồng, bản 3: các cảnh (TREATMENT.md §3). Mỗi cảnh (S) => over (thông số chỉnh màu cho post.js).
// Bốn lớp của phong cách: nền vẽ sẵn (A, vẽ một lần lúc tải) · cel nhân vật (celLayer, 12 hình/giây) · ánh sáng xuyên qua (e) · băng CRT (post.js).
import { W, H, TAU, LWK, rgba, mix, vgrad, airbrush, hash, rng, cel, poly, line } from './cel.js';
import { NEON } from './bg.js';
import { speedLines, flare, lamp, trail } from './fx.js';
import { celLayer } from './layer.js';
import { nhanvat } from './nhanvat.js';
import { diemTay } from './tay.js';
import * as GK from './nv/goku.js';
import * as TC from './nv/truong-con.js';
import { T, BAR, BEAT, q8 } from './story.js';
import { cauKhi, tiaDien, tiaChuong, luaPhun, vuNo, khoi, daBay, dauRong, KAME, LUA, thaiDuongTu, thaiDuongLoa, trangLoa } from './chieu.js';
import { GOKU, TCON, KINH, CO, DINH, DECK } from './cau3d.js';
import { mayNV, datNV, gocThu, may2NV } from './may.js';
import { theVo, khoangCham, donViVo, tDung } from './vo.js';
import { lapTran, trangTran, tamTran, veTran, dienTu } from './tran.js';
// chỗ đứng thật của Goku trong thế giới (may.js): đỉnh bướu rồng, mặt hướng về Trường Con
const GOKU_DUNG = { chan: [0, DINH[1] + 1.85, 0], nhin: KINH, cao: 1.75 };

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

// —— nền 3D (cau3d.js): đặt trạng thái bối cảnh ở giây t (chiêu thức đã phá tới đâu), đặt máy, chụp hai lượt màu / phát sáng ——
const lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
function nen(S, pos, look, fov, o = {}) {
  const C = S.A.c3; C.tinh(S.t);
  let L = look;
  if (o.rung) { const [a, b] = rung(S.t, o.rung), d = Math.hypot(look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]) * .0009; L = [look[0] + a * d, look[1] + b * d, look[2]]; }
  C.W3.may(pos, L, fov, o.roll || 0); C.W3.ve(S.g, S.e, o);
  return C.W3;
}
const chieu = (S, p) => S.A.c3.W3.chieu(p);
// đầu tia Kamehameha trong thế giới: đi từ tay Goku (đỉnh bướu) tới kính Trường Con, trúng đúng T.hit
const dauTia = t => lerp3([GOKU[0] + 1.2, GOKU[1], GOKU[2]], KINH, ss(seg(t, T.fire + 2 / 24, T.hit)));
const mauRong = t => t >= T.hit + .55 ? { pal: { mat: '#ff2a2a' } } : {};   // rồng thức giận sau khi bị tia dội trúng

// đầu rồng (cel 2D, chieu.js) gắn vào cuối cổ 3D. quay: 0 nhìn ra biển (phải), 1 quay về phía tây (trái); bep: hình ép lúc đang quay
function dauRong3(S, c, quay, mo, o = {}) {
  const p = chieu(S, CO); if (!p) return null;
  const sc = p[3] * 14 / 560 * (o.k || 1), dir = quay ? -1 : 1, nx = p[0] + 260 * sc * dir + (o.dx || 0), ny = p[1] - 250 * sc + (o.dy || 0);
  LWK.k = Math.min(3, Math.max(.7, .55 / sc));
  c.save(); c.translate(nx, ny); c.scale(dir * sc * (o.bep ? .4 : 1), sc); dauRong(c, mo, o); c.restore();
  LWK.k = 1;
  return { sc, dir, mieng: [nx + dir * 280 * sc, ny + 16 * sc], mat: [nx + dir * 150 * sc, ny - 54 * sc], dau: [nx + dir * 160 * sc, ny - 20 * sc] };
}
function matDo(e, R, t) { if (R && t >= T.hit + .55) { airbrush(e, R.mat[0], R.mat[1], 90 * R.sc + 20, 90 * R.sc + 20, '#ff2020', .9); lamp(null, e, R.mat[0], R.mat[1], 30 * R.sc + 6, '#ff4040', 1); } }

// người nhỏ toàn thân cho cú máy rộng (nv chỉ vẽ bán thân): chân ở (x, y), cao h px
function nguoiNho(g, x, y, h, ai, lat = false) {
  if (h < 4) return;
  const u = h / 10, G = ai === 'G', P = (G ? GK : TC).mau.night, lw = Math.max(.1, 1.1 / u);
  const ao = G ? { f: '#ff8a1e', l: '#4a1a04' } : { f: P.shirt.f, l: P.shirt.l }, quan = G ? ao : { f: '#3a3a5a', l: '#0e0e1c' }, da = { f: P.skin.f, l: '#3a2030' };
  g.save(); g.translate(x, y); g.scale(lat ? -u : u, u);
  cel(g, [[-1.3, -4.6], [-.1, -4.6], [-.3, 0], [-1.5, 0]], { ...quan, lw }); cel(g, [[.1, -4.6], [1.3, -4.6], [1.6, 0], [.4, 0]], { ...quan, lw });
  cel(g, [[-1.5, -7.9], [1.5, -7.9], [1.4, -4.4], [-1.4, -4.4]], { ...ao, lw });
  if (G) cel(g, [[-1.45, -5.0], [1.45, -5.0], [1.45, -4.4], [-1.45, -4.4]], { f: '#2c4cb0', l: '#0a1238', lw });
  cel(g, [[-1.5, -7.8], [-2.1, -5.2], [-1.6, -5.1], [-1.0, -7.4]], { ...da, lw }); cel(g, [[1.5, -7.8], [2.1, -5.2], [1.6, -5.1], [1.0, -7.4]], { ...da, lw });
  const hp = new Path2D(); hp.arc(0, -8.9, 1.1, 0, TAU); cel(g, hp, { ...da, lw });
  if (G) cel(g, [[-1.2, -8.7], [-2.3, -10.1], [-1, -9.9], [-.6, -11.4], [.2, -10.1], [1, -11.1], [1.2, -9.8], [2.2, -9.6], [1.3, -8.6], [.6, -9.4], [-.6, -9.4]], { f: '#14141e', l: '#05060c', lw });
  else cel(g, [[-1.2, -9.2], [-1.05, -10.1], [0, -10.3], [1, -10], [2, -9.5], [1.2, -9.2]], { f: P.cap.f, l: P.cap.l, lw });
  g.restore();
}
// lửa nhỏ cháy trên chỗ gãy / mặt cầu: ba lớp cel nhọn, đổi theo hình
function lua(g, e, x, y, r, fr, seed) {
  if (r < 2) return;
  airbrush(e, x, y - r, r * 2.4, r * 2.4, '#ff8a2a', .75);
  for (const [k, f] of [[1, LUA.out], [.66, LUA.mid], [.36, LUA.core]]) {
    const R = rng(seed * 13 + fr * 7), pts = [[x - r * k, y]];
    for (let i = 0; i < 4; i++) { pts.push([x + (-1 + 2 * (i + .5) / 4) * r * k, y - r * k * (1.4 + R() * 1.6) * (1 - Math.abs(i - 1.5) * .18)]); if (i < 3) pts.push([x + (-1 + 2 * (i + 1) / 4) * r * k, y - r * k * .6]); }
    pts.push([x + r * k, y]);
    cel(g, pts, { f, l: k === 1 ? LUA.line : null, lw: 2 });
  }
}
// cột nước bắn khi mảnh vỡ rơi xuống sông: k 0 → 1 (lên rồi sụp)
function nuocBan(g, e, x, y, h, k, seed) {
  const R = rng(seed), hh = h * Math.sin(Math.min(1, k) * Math.PI), w = h * .32 * (.6 + k);
  if (hh < 2) return;
  const pts = [[x - w, y]];
  for (let i = 0; i < 6; i++) { const v = (i + .5) / 6; pts.push([x - w + v * 2 * w, y - hh * (.55 + R() * .45) * (1.3 - Math.abs(v - .5) * 1.4)]); pts.push([x - w + (i + 1) / 6 * 2 * w, y - hh * .3]); }
  pts.push([x + w, y]);
  cel(g, pts, { f: '#cfe6ff', s: '#7a9ad0', so: [0, hh * .2], l: '#2a3a6a', lw: 2 });
  airbrush(e, x, y - hh * .5, w * 1.4, hh * .7, '#8fb8ff', .3);
}
// Cân Đẩu Vân (cel): k = tỉ lệ
function mayVang(g, e, cx, cy, k, fr) {
  const Rc = rng(77 + fr % 2);
  g.save(); g.translate(cx, cy); g.scale(k, k);
  for (let i = 0; i < 5; i++) cel(g, [[-40 + i * 18, 0], [-30 + i * 18, -22 - Rc() * 8], [-10 + i * 18, -18], [2 + i * 18, 8]], { f: '#ffe04a', s: '#e09a18', so: [-4, -4], l: '#7a4a08', lw: 2 });
  cel(g, poly([[6, -16], [18, -44], [30, -16]]), { f: '#ff8a1e', l: '#5a2006', lw: 2 });
  cel(g, poly([[8, -44], [14, -62], [20, -50], [28, -64], [30, -44]]), { f: '#1a1a26', l: '#05060c', lw: 2 });
  g.restore();
  lamp(null, e, cx, cy, 40 * k, '#ffd84a', .9);
}

// —— 0–1. Cầu Rồng đêm (3D): máy trượt dọc bờ bắc sông Hàn; Cân Đẩu Vân lao xuống đáp lên đỉnh bướu rồng ——
export function cau(S) {
  const { g, e, t, lt, u } = S, fr = f12(t);
  nen(S, lerp3([-95, 15, 132], [-62, 18, 112], ss(u)), lerp3([-8, 21, 0], [18, 23, 0], ss(u)), 40);
  const landed = t >= T.may + 1.4;
  celLayer(S, c => {
    dauRong3(S, c, 0, 0, { ph: (fr % 6) / 6, k: 1.8 });
    const pt = chieu(S, [TCON[0], DECK, TCON[2]]); if (pt) nguoiNho(c, pt[0], pt[1], pt[3] * 1.8, 'C', true);
    if (landed) { const pg = chieu(S, [0, 29.8, 0]); if (pg) nguoiNho(c, pg[0], pg[1], pg[3] * 1.8, 'G'); }
  });
  const uc = seg(t, T.may, T.may + 1.4), pd = chieu(S, [0, 30.4, 0]);
  if (uc > 0 && uc < 1 && pd) {
    const at = v => [-200 + (pd[0] + 200) * v, 60 + (pd[1] - 60) * Math.sqrt(v)];
    const pts = []; for (let k = 0; k < 14; k++) pts.push(at(Math.max(0, uc - k * .025)));
    trail(g, e, pts, '#ffd84a', 16 * (1.4 - uc));
    const [cx, cy] = at(uc); mayVang(g, e, cx, cy, 1.5 + (pd[3] * 4 / 100 - 1.5) * uc, fr);
  }
  if (t >= T.may + 1.4 && t < T.may + 1.9 && pd) lamp(null, e, pd[0], pd[1], 60 * (1 - seg(t, T.may + 1.4, T.may + 1.9)), '#ffd84a', 1);   // loé lúc đáp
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

// —— 3. Goku đứng trên đỉnh bướu rồng, khoanh tay: máy sát vai, sau lưng là thân rồng đổ dốc về phía đầu rồng ——
export function goku(S) {
  const { g, e, t, lt, u } = S, fr = f12(t), [sx, sy] = rung(t, 1.2);
  nen(S, lerp3([-4.4, 31.3, 7.2], [-3.8, 31.5, 6.5], u), [30, 27.5, -3], 42);
  speedLines(g, fr, { type: 'h', n: 22, col: '#ffe8b0', a: .12, hmax: 3, seed: 21 });
  celLayer(S, c => dauRong3(S, c, 0, 0, { ph: (fr % 6) / 6 }));
  celLayer(S, c => {
    LWK.k = .75;
    nv(c, GK, 700 + sx, 400 + sy, 1.8, { expr: chop(lt, 1.7) ? 'closed' : 'sansang', mouth: chop(lt, 1.7) ? 'closed' : nhep(S, 'G', 'set'), ph: (fr % 4) / 4, wind: .6, rim: { c: '#ffc04a', d: [1.6, 1.2] }, tay: 'khoanh' });
    LWK.k = 1; quetSang(c, lt, ['#ffb428', '#35e7ff', '#ffd23f'], .16);
  });
  return {};
}

// —— 4. Trường Con trên mặt cầu, dưới cổ rồng: nhìn trái, kính loé ——
export function truongcon(S) {
  const { g, e, t, lt, u } = S, X = 1200, Y = 420, s = 1.9, fr = f12(t);
  nen(S, lerp3([97, 11.9, 21], [98, 11.9, 20], u), [116, 22, 0], 48);
  celLayer(S, c => dauRong3(S, c, 0, 0, { ph: (fr % 6) / 6 }));
  celLayer(S, c => {
    LWK.k = .75;
    nv(c, TC, X, Y, s, { expr: S.vo && S.vo.who === 'C' ? 'noi' : 'ngau', mouth: nhep(S, 'C', 'set'), ph: (fr % 4) / 4, reflect: '#ffd040', rim: { c: '#ff6ad0', d: [1.6, 1.2] }, tay: 'khoanh' }, true);
    LWK.k = 1; quetSang(c, lt, ['#ff3fa4', '#ffd23f'], .14, 900);
  });
  const ga = Math.sin(seg(t, T.glint, T.glint + .45) * Math.PI);
  if (ga > 0) { const [kx, ky] = kinhAt(X, Y, s); flare(e, kx, ky, .9 * ga, '#fff4c0', { streak: 1200 }); }
  return {};
}

// ════ Bản 3: đánh tay đôi trên mặt cầu (ô 5–7), Thái Dương Quyền (ô 8), Trường Con không chói (ô 9) ════
// Trận đánh: thế võ vo.js, khoảng cách khoangCham, phần vẽ dùng chung tran.js; máy may2NV (luật 180°: máy luôn ở phía bắc,
// Goku bên trái quay phải, Trường Con bên phải quay trái). Đòn rơi đúng phách nhạc (dienTu trừ dừng hình của đòn trước).
const ZD = TCON[2];   // đường đánh: dọc trục x của cầu, cùng làn với Trường Con (phía bắc cổ rồng)
let TRAN = null;
export function tran() {   // main.js events() dùng giờ trúng thật (don[].tr) cho tiếng động
  if (TRAN) return TRAN;
  const k1 = khoangCham(GK, 'dam', 'nam-P', TC, 'do', 'nam-T'), k3 = khoangCham(GK, 'song-phi', 'chan-P', TC, 'do', 'nam-T');
  const k4 = khoangCham(TC, 'dam', 'nam-P', GK, 'trung', 'bung');
  const xb = TCON[0], xa1 = xb - k1.m, xa3 = xb - k3.m, y3 = Math.max(0, k3.lechDoc), xA4 = xa3 - .4, xB4 = xA4 + k4.m;
  // đòn: giây thật kể từ T.danh, đúng phách (ô 5 phách 3, 4 · ô 6 phách 3 · ô 7 phách 2)
  const h1 = BEAT * 2, h2 = dienTu(BEAT * 3, [1]), h3 = dienTu(BAR + BEAT * 2, [1, 1]), h4 = dienTu(BAR * 2 + BEAT, [1, 1, 2]);
  const A = [
    { t: 0, the: 'nhay', x: xa1 - 2.4, y: 2.6 },                                   // Goku rơi từ trên xuống
    { t: .2, the: 'tiep-dat', x: xa1 - 2.2, y: 0, vao: 'cat' },                    // đáp xuống mặt cầu
    { t: .5, the: 'thu', x: xa1 - 2.2, vao: 'em' },
    { t: h1 - .25, the: 'lao', x: xa1 - 1.5, vao: 'cat' },
    { t: h1 - .1, the: 'dam-thu', x: xa1 - .15, vao: 'cat' },
    { t: h1, the: 'dam', x: xa1, vao: 'cat', don: 'nam-P', mouth: 'pant' },
    { t: h2 - .14, the: 'dam-thu', x: xa1 - .1, vao: 'cat' },
    { t: h2, the: 'dam', x: xa1, vao: 'cat', don: 'nam-P', mouth: 'pant' },
    { t: h2 + .3, the: 'thu', x: xa1 - .3, vao: 'em' },
    { t: h3 - .75, the: 'thu', x: xa3 - 1.4, vao: 'em' },                          // lùi lấy khoảng
    { t: h3 - .42, the: 'nhay', x: xa3 - .9, vao: 'cat' },
    { t: h3 - .25, the: 'song-phi', x: xa3 - .45, y: y3 * .8, vao: 'cat' },
    { t: h3, the: 'song-phi', x: xa3, y: y3, vao: 'cat', don: 'chan-P' },           // hai chân trúng tay đỡ
    { t: h3 + .17, the: 'song-phi', x: xa3 - .15, y: y3 * .8, vao: 'giu' },        // dội lại
    { t: h3 + .34, the: 'tiep-dat', x: xa3 - .3, y: 0, vao: 'cat' },
    { t: h3 + .7, the: 'thu', x: xA4, vao: 'em' },
    { t: h4, the: 'trung', x: xA4, vao: 'cat', expr: 'ngac' },                      // trúng đòn phản
    { t: h4 + .1, the: 'bay', x: xA4 - .7, y: .4, vao: 'cat' },
    { t: h4 + .6, the: 'bay', x: xA4 - 7, y: 2.4, vao: 'giu' },                     // văng khỏi khung về phía đỉnh bướu
    { t: h4 + 2, the: 'bay', x: xA4 - 30, y: 9, vao: 'giu' },
  ];
  const B = [
    { t: 0, the: 'thu', x: xb },
    { t: h1 - .2, the: 'do', x: xb, vao: 'cat' },                                   // đỡ bằng cẳng tay, không lùi
    { t: h2 + .35, the: 'thu', x: xb, vao: 'em' },
    { t: h3 - .3, the: 'do', x: xb, vao: 'cat' },
    { t: h3, the: 'do', x: xb, vao: 'giu' },
    { t: h3 + .3, the: 'do', x: xb + .9, vao: 'giu' },                              // trượt lùi trên mặt cầu
    { t: h3 + .7, the: 'thu', x: xb + .9, vao: 'em' },
    { t: h4 - .32, the: 'lao', x: xB4 + .9, vao: 'cat' },                           // phản đòn: lao một bước
    { t: h4 - .1, the: 'dam-thu', x: xB4 + .15, vao: 'cat' },
    { t: h4, the: 'dam', x: xB4, vao: 'cat', don: 'nam-P', mouth: 'pant' },
    { t: h4 + .6, the: 'dam', x: xB4, vao: 'giu' },
    { t: h4 + 1.1, the: 'thu', x: xB4 + .2, vao: 'em', expr: 'ngau' },
  ];
  const don = [{ t: h1, ai: 'A', cho: 'nam-P', muc: 1 }, { t: h2, ai: 'A', cho: 'nam-P', muc: 1 }, { t: h3, ai: 'A', cho: 'chan-P', muc: 2 }, { t: h4, ai: 'B', cho: 'nam-P', muc: 2 }];
  TRAN = lapTran({ NA: GK, NB: TC, A, B, don, t0: T.danh });
  TRAN.xB4 = xB4;
  return TRAN;
}
// đặt người đánh vào thế giới 3D: chỗ đứng (x, mặt cầu + độ cao), chiếu ra màn hình sau khi máy đã đặt
function datDanh(S) {
  const W3 = S.A.c3.W3;
  return (ai, NV, the, x, y) => {
    const Th = theVo(NV, the), u = donViVo(NV, 1.75);
    const d = datNV(W3, { chan: [x, DECK + (y || 0) + (Th.bay || 0) / u, ZD], cao: 1.75 }, { view: 'side', lat: ai === 'B', NV, chan: Th.chan });
    const g0 = W3.chieu([x, DECK, ZD]);
    return d && { ...d, gx: g0 && g0[0], gy: g0 && g0[1] };
  };
}
// một cú máy của trận: cx = tâm khung (x thế giới), khung = m thấy theo chiều dọc
function canhDanh(S, cx, khung, o = {}) {
  const TR = tran(), st = trangTran(TR, S.t);
  const M = may2NV({ chan: [cx - 1.5, DECK, ZD] }, { chan: [cx + 1.5, DECK, ZD] }, { phia: 1, khung, fov: 30, mayCao: o.mayCao ?? 1.1, tam: o.tam ?? .95 });
  nen(S, M.pos, M.look, M.fov, { rung: st.bien * .25 });
  celLayer(S, c => dauRong3(S, c, 0, 0, { ph: (f12(S.t) % 6) / 6 }));
  const r = veTran(S.g, S.e, TR, st, datDanh(S), { rim: { A: { c: '#ffc04a', d: [1.6, 1.2] }, B: { c: '#ff6ad0', d: [1.6, 1.2] } }, tia: '#ffe8b0' });
  return { r, st, TR };
}
// —— 5. Goku đáp xuống mặt cầu, lao tới đấm hai cú; Trường Con đỡ bằng cẳng tay, không lùi nửa bước. Rộng ngang, máy theo tâm trận ——
export function daoDau(S) {
  const TR = tran(), { r } = canhDanh(S, tamTran(TR, tDung(S.t, TR.dung)), 3.3);
  return r ? { bloom: .3 } : {};
}
// —— 6. song phi: Goku lùi lấy khoảng, bật lên, hai chân đạp vào tay đỡ; Trường Con trượt lùi gần một mét. Trung ngang, chặt hơn ——
export function songPhi(S) {
  const TR = tran(), { r } = canhDanh(S, tamTran(TR, tDung(S.t, TR.dung)), 2.7, { tam: 1.1 });
  return r ? { bloom: .35 } : {};
}
// —— 7. Trường Con phản một cú: Goku văng khỏi khung bên trái. Máy khoá theo Trường Con (Goku bay ra ngoài khung) ——
export function phanDon(S) {
  const TR = tran(), { r } = canhDanh(S, TR.xB4 - 1.3, 3.1);
  return r ? { bloom: .35 } : {};
}

// —— 8. Thái Dương Quyền: Goku đáp lại đỉnh bướu, chính diện (vận chiêu: góc chính diện), hai tay xoè hai bên trán; nhịp 4: chớp loá trắng cả khung ——
export function thaiDuong(S) {
  const { g, e, t, lt, u } = S, fr = f12(t), loa = t >= T.loa, kl = seg(t, T.loa, T.loa + .25);
  const G = gocThu('front'), vt = { ...G, NV: GK, chan: 'tan' };
  const M = mayNV(GOKU_DUNG, { ...vt, co: 'trung', khung: 1.45 - .3 * ss(seg(lt, 0, T.loa - T.thaiDuong)), lech: 0, fov: 40 });
  const truoc = lt < .25;   // hình đầu: vừa đáp xuống, tay còn thủ
  const o = { view: G.view, tay: truoc ? 'thu-the' : 'thai-duong', chan: 'tan', expr: truoc ? 'sansang' : 'het', mouth: nhep(S, 'G', truoc ? 'set' : 'pant'), ph: (fr % 4) / 4, wind: .6, rim: { c: '#fff2a0', d: [2, 0] } };
  nen(S, M.pos, M.look, M.fov, { rung: truoc ? 6 : 1.5 });
  const D = datNV(S.A.c3.W3, GOKU_DUNG, vt), X = D.X, Y = D.Y, s = D.s;
  const tran0 = [X, Y - 95 * s];   // trên trán, giữa hai bàn tay (gốc ánh loá; không đè lên mắt)
  if (loa && tacDong({ ...S, lt: t - T.loa }, GK, X, Y, s, o, G.lat, tran0[0], tran0[1], '#fff6c0')) return { bloom: .5 };
  if (!truoc) speedLines(g, fr, { type: 'radial', cx: tran0[0], cy: tran0[1], n: 60, col: '#fff6c0', a: .25 + .2 * seg(lt, .3, 1.5), r0: 300, seed: 133 });
  celLayer(S, c => { LWK.k = .8; nv(c, GK, X, Y, s, o, G.lat); LWK.k = 1; });
  // ánh sáng tụ ở trán, lớn dần tới nhịp 4
  const k = truoc ? 0 : ss(seg(lt, .25, T.loa - T.thaiDuong));
  if (!loa) thaiDuongTu(e, tran0[0], tran0[1], k);
  else return thaiDuongLoa(g, e, tran0[0], tran0[1], kl, fr);   // trắng loá: phủ cả khung, chỉ còn tia toả mờ, tắt dần tới cú cắt
  return { expo: 1 + .15 * k };
}

// —— 9. trong ánh loá còn chưa tắt: Trường Con vẫn đứng khoanh tay, kính đen hắt lại hai đốm sáng. "Chói gì đâu, cháu." ——
export function khongChoi(S) {
  const { g, e, t, lt, u } = S, X = 1150, Y = 470, s = 2.15, fr = f12(t), trang = 1 - ss(seg(lt, 0, .9));
  nen(S, lerp3([99.5, 12.2, 19.5], [100.2, 12.2, 18.8], u), [116, 20, 0], 44);
  celLayer(S, c => dauRong3(S, c, 0, 0, { ph: (fr % 6) / 6 }));
  trangLoa(g, trang);
  celLayer(S, c => {
    LWK.k = .75;
    nv(c, TC, X, Y, s, { expr: S.vo && S.vo.who === 'C' ? 'noi' : 'ngau', mouth: nhep(S, 'C', 'set'), ph: (fr % 4) / 4, reflect: '#ffffff', rim: { c: '#fff6c0', d: [2.2, 0] }, tay: 'khoanh' }, true);
    LWK.k = 1;
  });
  const [kx, ky] = kinhAt(X, Y, s);
  flare(e, kx, ky, .5 + .5 * trang, '#ffffff', { streak: 1600 });
  flare(e, kx - 62 * s, ky, .35 + .4 * trang, '#ffffff', { streak: 900 });
  return { expo: 1 + .5 * trang, bloom: .3 * trang };
}

// —— 5. gom khí: Goku nghiêng, hai tay khum bên hông (tư thế kame-tu của khuôn), cầu khí lớn dần giữa hai lòng bàn tay;
//        đá và nhựa đường quanh đỉnh bướu nổi lên (3D) ——
export function tuKhi(S) {
  const { g, e, t, lt, u } = S, fr = f12(t), k = ss(seg(lt, 0, BAR * .95));
  // góc máy theo nhân vật (may.js): máy đứng đúng góc chuẩn của Goku (chính diện), mặt Goku hướng về Trường Con → máy đứng giữa hai người,
  // sau lưng Goku là lưng rồng đổ xuống phía tây và phố bên kia sông. Máy đẩy vào dần theo khí gom.
  const G = gocThu('front'), vt = { ...G, NV: GK, chan: 'tan' }, dir = G.lat ? -1 : 1;
  const M = mayNV(GOKU_DUNG, { ...vt, co: 'toan', khung: 2.45 - .35 * ss(u), lech: -.06 * dir, fov: 40 });
  nen(S, M.pos, M.look, M.fov, { rung: 1 + 4 * k });
  const D = datNV(S.A.c3.W3, GOKU_DUNG, vt), X = D.X, Y = D.Y, s = D.s, o = { view: G.view, tay: 'kame-tu', chan: 'tan' };
  const a = diemTay(GK, G.view, 'kame-tu', 'P', 'L'), b = diemTay(GK, G.view, 'kame-tu', 'T', 'L');
  const ox = X + dir * (a[0] + b[0]) / 2 * s, oy = Y + (a[1] + b[1]) / 2 * s, r = 24 + 70 * k;
  speedLines(g, fr, { type: 'radial', cx: ox, cy: oy, n: 60, col: '#7fd0ff', a: .2 + .3 * k, r0: 320, seed: 31 });
  daBay(g, t, 16, 5, 1150, { up: 900 });
  celLayer(S, c => {
    LWK.k = .8; nv(c, GK, X, Y, s, { ...o, expr: 'sansang', mouth: nhep(S, 'G', 'set'), ph: (fr % 4) / 4, wind: .5 + .5 * k, rim: { c: '#8fe8ff', d: [2.5, 0] } }, G.lat); LWK.k = 1;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop';   // ánh xanh cầu khí hắt lên người
    const gr = c.createRadialGradient(ox, oy, 0, ox, oy, 420); gr.addColorStop(0, rgba('#8fe8ff', .3 * (.4 + k))); gr.addColorStop(1, rgba('#8fe8ff', 0));
    c.fillStyle = gr; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
  });
  cauKhi(g, e, ox, oy, r, fr, { hat: 18 + Math.round(20 * k) });
  tiaDien(g, e, ox, oy, r * 1.2, r * 2.8, 2 + Math.round(4 * k), fr);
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

// —— 7. HA!: hai hình tác động, rồi Goku (nghiêng, kame-ban) bắn tia xuống mặt cầu; tia đi trong thế giới 3D, cột đèn bị quật ——
export function ban(S) {
  const { g, e, t, lt } = S, fr = f12(t), X = 300, Y = 380, s = 1.6;
  const o = { view: 'side', tay: 'kame-ban', expr: 'het', mouth: lt < .6 ? 'pant' : 'set', wind: .9, ph: (fr % 4) / 4, rim: { c: '#8fe8ff', d: [2, 0] } };
  const a = diemTay(GK, 'side', 'kame-ban', 'P', 'L'), b = diemTay(GK, 'side', 'kame-ban', 'T', 'L');
  const gx = (a[0] + b[0]) / 2, gy = (a[1] + b[1]) / 2;
  if (tacDong(S, GK, X, Y, s, o, false, X + gx * s, Y + gy * s, '#48b4ff')) return { bloom: .3 };
  const sh = 12 * (1 - seg(lt, .1, 1.8)) + 2, [sx, sy] = rung(t, sh * .4);
  nen(S, [-9, 33.4, 12.5], [40, 34, -12], 44, { rung: sh });
  speedLines(g, fr, { type: 'h', n: 50, col: '#8fe8ff', a: .3, hmax: 6, seed: 71 });
  celLayer(S, c => { LWK.k = .8; nv(c, GK, X + sx, Y + sy, s, o); LWK.k = 1; });
  // gốc tia ở lòng bàn tay (cel), nhắm vào chỗ Trường Con đứng (điểm chiếu của kính); tia vươn ra khỏi khung
  const x0 = X + sx + gx * s, y0 = Y + sy + gy * s, pk = chieu(S, KINH);
  const ang = pk ? Math.atan2(pk[1] - y0, pk[0] - x0) : .25;
  tiaChuong(g, e, x0, y0, ang, Math.max(40, 2600 * ss(seg(lt, 2 / 24, .3))), 92 + 8 * Math.sin(fr), fr);
  return { expo: lt < .4 ? 1.25 : 1.1 };
}

// —— 8. Trường Con điềm tĩnh, ánh xanh tràn tới; đẩy kính bằng tay thật (buong → day-kinh-len → day-kinh, giữ từng hình) ——
export function dayKinh(S) {
  const { g, e, t, lt } = S, fr = f12(t), X = 1180, Y = 610, s = 2.6, k = seg(lt, 0, BAR);
  nen(S, [98.5, 12.4, 17.5], [115, 15.5, 2], 42, { rung: 1 + 4 * k });
  const fl = g.createLinearGradient(0, 0, W * .9, 0); fl.addColorStop(0, rgba('#8fe8ff', .2 + .45 * k)); fl.addColorStop(1, rgba('#8fe8ff', 0));
  g.fillStyle = fl; g.fillRect(0, 0, W, H);
  airbrush(e, 0, 560, 500 + 700 * k, 520, '#48b4ff', .5 + .4 * k);
  speedLines(g, fr, { type: 'h', n: 36, col: '#bff0ff', a: .25, hmax: 4, seed: 83 });
  const tu = t < T.push - .3 ? 'buong' : t < T.push - .12 ? 'day-kinh-len' : t < T.push + .7 ? 'day-kinh' : t < T.push + .82 ? 'day-kinh-len' : 'buong';
  const kinh = t < T.push ? .45 : 0, [kx, ky] = kinhAt(X, Y, s);
  // tia tới từ ngoài khung trái, chạm kính đúng T.hit
  const kb = ss(seg(t, T.hit - 1.3, T.hit)), x0 = -500, y0 = ky + 330, Lb = Math.hypot(kx - x0, ky - y0) * kb;
  if (Lb > 520) tiaChuong(g, e, x0, y0, Math.atan2(ky - y0, kx - x0), Lb, 96, fr, { goc: false });
  celLayer(S, c => {
    LWK.k = .75;
    nv(c, TC, X, Y, s, { expr: 'ngau', E: { kinh }, ph: (fr % 4) / 4, reflect: '#8fe8ff', rim: { c: '#8fe8ff', d: [1.8, 0] }, tay: tu }, true);
    LWK.k = 1;
  });
  const ga = Math.sin(seg(t, T.push + .2, T.push + .7) * Math.PI);
  if (ga > 0) flare(e, kx, ky, .55 * ga, '#ffffff', { streak: 1400 });
  return {};
}

// —— 9. dội: tia đâm vào tròng kính, sao loé, bẻ góc dội thẳng lên đầu rồng; mặt cầu nứt, lan can bung, đá bắn (3D); mắt rồng đỏ ——
export function doi(S) {
  const { g, e, t, lt } = S, fr = f12(t), X = 1250, Y = 660, s = 2.2, [kx, ky] = kinhAt(X, Y, s);
  if (tacDong(S, TC, X, Y, s, { expr: 'ngau' }, true, kx, ky, '#48b4ff')) return { bloom: .4 };
  const sh = 10 * (1 - seg(lt, .1, 1.5)) + 1.5, [sx, sy] = rung(t, sh * .4);
  nen(S, [97, 11.2, 21], [114, 21, 0], 50, { rung: sh, roll: -.04 });
  speedLines(g, fr, { type: 'radial', cx: kx, cy: ky, n: 50, col: '#bff0ff', a: .3, r0: 340, seed: 93 });
  const trung = lt > .6, [hx, hy] = trung ? rung(t + 1, 14 * (1 - seg(lt, .6, 1.4))) : [0, 0];
  let R; celLayer(S, c => { R = dauRong3(S, c, 0, 0, { ...mauRong(t), ph: (fr % 6) / 6, dx: hx, dy: hy, rim: trung ? { c: '#8fe8ff', d: [3, 0] } : null }); });
  const x0 = -200, y0 = ky + 120;
  if (lt < 1.1) tiaChuong(g, e, x0, y0, Math.atan2(ky - y0, kx - x0), Math.hypot(kx - x0, ky - y0) - 30, 58, fr, { dau: false, goc: false });
  const [tx, ty] = R ? R.dau : [W * .8, -100], L2 = Math.hypot(tx - kx, ty - ky) * ss(seg(lt, .15, .6));
  if (L2 > 20 && lt < 1.3) tiaChuong(g, e, kx + sx, ky + sy, Math.atan2(ty - ky, tx - kx), L2, 70, fr + 5, { goc: false });
  if (trung && R && lt < 1.3) { airbrush(e, tx, ty, 380, 380, '#bff0ff', .8 * (1 - seg(lt, .6, 1.3))); speedLines(g, fr, { type: 'radial', cx: tx, cy: ty, n: 30, col: '#ffffff', a: .4 * (1 - seg(lt, .6, 1.3)), r0: 200, seed: 95 }); }
  matDo(e, R, t);
  celLayer(S, c => { LWK.k = .75; nv(c, TC, X + sx, Y + sy, s, { expr: 'nhech', ph: (fr % 4) / 4, reflect: '#ffffff', rim: { c: '#8fe8ff', d: [1.8, 0] }, tay: 'buong' }, true); LWK.k = 1; });
  if (lt < 1.3) {
    const sr = 56 + 14 * Math.sin(fr * 2.1);
    cel(g, poly([[kx, ky - sr], [kx + 18, ky - 18], [kx + sr * 1.4, ky], [kx + 18, ky + 18], [kx, ky + sr], [kx - 18, ky + 18], [kx - sr * 1.4, ky], [kx - 18, ky - 18]]), { f: '#ffffff', l: '#48b4ff', lw: 3 });
    flare(e, kx, ky, .8, '#bff0ff', { streak: 1800 });
  }
  return { expo: 1.12 };
}

// —— 10. rồng quay đầu (một hình ép), há miệng, phun lửa về đỉnh bướu nơi Goku đứng: cú máy rộng ——
export function rongPhun(S) {
  const { g, e, t, lt, u } = S, fr = f12(t);
  nen(S, lerp3([60, 24, 100], [62, 24, 93], u), [60, 25, 0], 50, { rung: 2 + 5 * seg(lt, .45, .8) });
  const quay = lt >= .25, bep = lt >= .17 && lt < .25, mo = ss(seg(lt, .3, .5));
  let R; celLayer(S, c => {
    R = dauRong3(S, c, quay ? 1 : 0, mo, { bep, ...mauRong(t), ph: (fr % 6) / 6, rim: { c: '#ffd890', d: [2, 0] }, k: 1.8 });
    const pt = chieu(S, [TCON[0], DECK, TCON[2]]); if (pt) nguoiNho(c, pt[0], pt[1], pt[3] * 1.8, 'C', true);
    const pg = chieu(S, [0, 29.8, 0]); if (pg) nguoiNho(c, pg[0], pg[1], pg[3] * 1.8, 'G');
  });
  matDo(e, R, t);
  const pk = chieu(S, KINH);   // tia xanh dội nốt vào đầu rồng
  if (R && pk && lt < .3) { const [tx, ty] = R.dau; tiaChuong(g, e, pk[0], pk[1], Math.atan2(ty - pk[1], tx - pk[0]), Math.hypot(tx - pk[0], ty - pk[1]) * ss(seg(lt, 0, .15)), 26, fr, { goc: false }); }
  const pg = chieu(S, [0, 31, 0]);
  if (R && pg) {
    const [mx, my] = R.mieng, L = Math.hypot(pg[0] - mx, pg[1] - my) * 1.08 * ss(seg(lt, .45, .95)), ang = Math.atan2(pg[1] - my, pg[0] - mx);
    if (L > 10) { luaPhun(g, e, mx, my, ang, L, Math.max(40, R.sc * 150), fr); tiaChuong(g, e, mx, my, ang, L * .95, Math.max(10, R.sc * 30), fr + 3, { dau: false, goc: false }); }
  }
  return { expo: 1.08 };
}

// —— 11. trúng Goku: hai hình tác động, chớp trắng, rồi cú máy rộng: lưng rồng nổ tung, đoạn thân bay ra, mảnh rơi xuống sông bắn nước ——
export function trung(S) {
  const { g, e, t, lt } = S, fr = f12(t), C = S.A.c3;
  if (tacDong(S, GK, 820, 620, 2.4, { expr: 'ngac' }, false, 820, 520, '#ff8a2a')) return { bloom: .4 };
  if (lt < 4 / 24) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); e.fillStyle = '#ffffff'; e.fillRect(0, 0, W, H); return { expo: 1.4 }; }
  const k = seg(lt, 3 / 24, .75);
  nen(S, lerp3([-60, 21, 98], [-52, 20.5, 88], seg(lt, 0, BAR)), [6, 24, 0], 42, { rung: 16 * (1 - seg(lt, .1, 1.6)) + 1 });
  let Rr; celLayer(S, c => { Rr = dauRong3(S, c, 1, .25, { ...mauRong(t), ph: (fr % 6) / 6, k: 1.8 }); }); matDo(e, Rr, t);
  const pd = chieu(S, DINH);
  C.banNuoc(t).forEach((b, i) => { const p = chieu(S, b.p); if (p) nuocBan(g, e, p[0], p[1], p[3] * b.s * 4, b.k, i + 3); });
  C.dauGay().forEach((q, i) => { const p = chieu(S, q); if (p && lt > .5) lua(g, e, p[0], p[1], p[3] * 2.4, fr, i + 1); });
  if (pd) {
    if (k < 1) { g.save(); g.globalAlpha = 1 - seg(k, .65, 1); vuNo(g, e, pd[0], pd[1], pd[3] * 24, k, fr); g.restore(); }
    khoi(g, pd[0], pd[1] + pd[3] * 2, 9, lt, 7, { r: pd[3] * 3.5, up: pd[3] * 34, rx: pd[3] * 22, v: .45, a: seg(lt, .4, 1), ...KHOI });
  }
  return {};
}

// —— 12. Goku cháy xém đứng cạnh chỗ gãy: lưng rồng thủng, hai đầu gãy bốc khói, cháy ——
export function chay(S) {
  const { g, e, t, lt, u } = S, fr = f12(t), X = 640, Y = 640, s = 2.4, C = S.A.c3;
  nen(S, lerp3([-14, 28.4, 15.5], [-13.2, 28.2, 14.6], u), [5, 26.5, 0], 44);
  C.dauGay().forEach((q, i) => { const p = chieu(S, q); if (p) { lua(g, e, p[0], p[1], p[3] * 1.6, fr, i + 1); khoi(g, p[0], p[1], 4, lt + i, 3 + i, { r: p[3] * 1.4, up: p[3] * 16, rx: p[3] * 3, v: .4, ...KHOI }); } });
  const R = rng(5);
  for (let i = 0; i < 40; i++) { const x = R() * W, ph = R(), y = ((lt * (60 + R() * 80) + ph * H) % H); lamp(g, e, x + Math.sin(lt * 2 + i) * 20, y, 4 + R() * 4, '#ff8a2a', .8); }
  const bob = (fr % 4 < 2 ? 0 : 3);
  celLayer(S, c => {
    LWK.k = .75;
    nv(c, GK, X, Y + bob, s, { expr: 'ngac', E: { open: 0, mouth: 'oh', brow: [-6, 7, 1], shoulders: 6 }, ph: (fr % 4) / 4, wind: .1, tay: 'buong' });
    LWK.k = 1;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop';   // muội đen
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

// —— 13. lời chốt: Trường Con khoanh tay trên mặt cầu nứt, xa xa lưng rồng gãy còn bốc khói ——
export function chot(S) {
  const { g, e, t, lt, u } = S, fr = f12(t), C = S.A.c3, noi = S.vo && S.vo.who === 'C';
  nen(S, lerp3([127, 12.7, 24], [126, 12.8, 23], u), [60, 23, 0], 40);
  C.dauGay().forEach((q, i) => { const p = chieu(S, q); if (p) { lua(g, e, p[0], p[1], p[3] * 2, fr, i + 1); khoi(g, p[0], p[1], 5, lt + i, 3 + i, { r: p[3] * 2, up: p[3] * 26, rx: p[3] * 5, v: .35, ...KHOI }); } });
  celLayer(S, c => {
    LWK.k = .75;
    nv(c, TC, 1250, 380, 1.8, { expr: 'kinhtre', mouth: noi ? nhep(S, 'C', 'smile') : 'smile', ph: (fr % 4) / 4, reflect: '#ffd040', rim: { c: '#ffc04a', d: [1.6, 1.2] }, tay: 'khoanh' }, true);
    LWK.k = 1; quetSang(c, lt, ['#ffd23f', '#ff3fa4'], .12, 900);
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

// —— gỡ lỗi: xem thế giới 3D ở thời điểm t với máy ?cam=x,y,z,lx,ly,lz,fov ——
export function xem3d(S) {
  const { g, e, A, t } = S, C = A.c3, q = new URLSearchParams(location.search), c = (q.get('cam') || '-40,16,300,-10,22,0,34').split(',').map(Number);
  C.tinh(t); C.W3.may(c.slice(0, 3), c.slice(3, 6), c[6]); C.W3.ve(g, e);
  return {};
}
