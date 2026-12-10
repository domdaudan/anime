// Đêm Bến Thành: 29 cảnh (KICH-BAN.md §4, TREATMENT.md §3). Mỗi cảnh (S) => over (thông số chỉnh màu cho post.js).
// Bốn lớp của phong cách: nền vẽ sẵn (A.bt: chợ Bến Thành, vẽ một lần lúc tải) · cel nhân vật (celLayer, 12 hình/giây) · ánh sáng xuyên qua (e) · băng CRT (post.js).
// Đánh nhau: sân khấu phẳng của tran.js (góc ngang, luật 180°: phe cháu / Gióng bên trái nhìn phải, Ngộ Không bên phải nhìn trái).
import { W, H, TAU, LWK, canvas, rgba, mix, vgrad, airbrush, hash, rng, cel, poly, line, path, ribbon, flutter } from './cel.js';
import { rain, splashes, speedLines, flare, lamp } from './fx.js';
import { celLayer } from './layer.js';
import { nhanvat } from './nhanvat.js';
import { diemTay } from './tay.js';
import { dayChan } from './chan.js';
import { DX } from './than.js';
import { theVo, diemVo, oVo } from './vo.js';
import { lapTran, trangTran, veTran, dienTu, chamPx, caoChamPx, datPx } from './tran.js';
import { khoi, luaPhun, daBay } from './chieu.js';
import { BT, dongHo as veDongHo, quaDao, mamDao, donGanh, cayTre, sap, denLong, DAO } from './ben-thanh.js';
import * as TG from './nv/thanh-giong.js';
import * as CH from './nv/chau.js';
import * as NK from './nv/ngo-khong.js';
import * as BA from './nv/ba-tu.js';
import { T, BAR, BEAT, bar, beat, q8 } from './story.js';

const f12 = t => Math.floor(t * 12 + 1e-6);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (x, a, b) => clamp((x - a) / (b - a));
const ss = x => x * x * (3 - 2 * x);
const lerp = (a, b, u) => a + (b - a) * u;
const rung = (t, a) => [(hash(Math.floor(t * 24) * 1.7) - .5) * 2 * a, (hash(Math.floor(t * 24) * 2.9 + 3) - .5) * 2 * a];
const nhep = (S, who, base) => (S.vo && S.vo.who === who) ? ['talk', 'oh', 'talk', 'closed'][Math.floor(q8(S.t) * 8) % 4] : base;
const chop = (lt, at) => Math.abs(lt - at) < 1 / 16;   // chớp mắt: đúng 1 hình (8 hình/giây)
const ph = t => (f12(t) % 4) / 4;
const RIM_DO = { c: '#ff6a4a', d: [1.6, 1.2] }, RIM_TIM = { c: '#b88aff', d: [-1.6, 1.2] }, RIM_VANG = { c: '#ffd890', d: [1.6, 1.2] };

// —— vẽ một nhân vật: gốc (x, y) của nhanvat, tỉ lệ s; lat = quay sang trái ——
function nv(c, NV, x, y, s, o, lat = false) {
  c.save(); c.translate(x, y); c.scale(lat ? -s : s, s);
  nhanvat(c, NV, o.pal || NV.mau[o.mau || 'night'], { view: 'q', ph: 0, wind: .4, canhKhung: false, ...o });
  c.restore();
}
// đứng cả người: bàn chân chạm mặt đất ở gy (tư thế chân o.chan, mặc định đứng thẳng)
const yChan = (NV, o, gy, s) => gy - dayChan(NV, o.chan || 'dung') * s;
function dung(c, NV, x, gy, s, o, lat = false) { const oo = { chan: 'dung', ...o }; nv(c, NV, x, yChan(NV, oo, gy, s), s, oo, lat); }
// thế võ (vo.js) đứng ở gy, góc tuỳ chọn
function theDung(c, NV, ten, x, gy, s, o = {}, lat = false) {
  const T0 = theVo(NV, ten), oo = oVo(T0, o);
  nv(c, NV, x - DX[oo.view] * s * (lat ? -1 : 1), gy - (dayChan(NV, T0.chan) + (T0.bay || 0)) * s - (o.nang || 0), s, oo, lat);
}
// điểm trên tay (local) ra màn hình
const tayRa = (NV, view, tay, ben, x, y, s, lat = false) => { const p = diemTay(NV, view, tay, ben, 'L'); return p && [x + p[0] * s * (lat ? -1 : 1), y + p[1] * s]; };
// tô cả lớp cel một màu (bóng đen / sáng trắng)
function toMau(c, col, a = 1) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = rgba(col, a); c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }

// —— trời đêm: tím than, trăng, sao ——
function troiTrang(g, e, x, y, r) {
  airbrush(e, x, y, r * 3, r * 3, '#c8d8ff', .45);
  const C = new Path2D(); C.arc(x, y, r, 0, TAU); cel(g, C, { f: '#f4f0dc', s: '#c8c0b0', so: [r * .2, r * .1], l: '#8a8498', lw: 2 });
  airbrush(e, x, y, r * 1.1, r * 1.1, '#fffbe8', .8);
}
function troi(g, e, yd = 760, trang = [1500, 230, 90]) {
  vgrad(g, 0, 0, W, H, [[0, '#07061a'], [.5, '#1c1446'], [1, '#4a2458']]);
  const R = rng(5); for (let i = 0; i < 120; i++) { g.fillStyle = rgba('#ffffff', .15 + R() * .4); g.fillRect(R() * W, R() * yd, 2, 2); }
  if (trang) troiTrang(g, e, ...trang);
}
// —— đồng hồ tháp: đứng 12:00 (kim giây giật rồi bật về chỗ cũ mỗi phách) tới T.dongHo, rồi chạy 12:01 ——
const gioGiay = t => t >= T.dongHo ? [12, 1, (t - T.dongHo) % 60] : [12, 0, ((t / BEAT) % 1) < .22 ? 1 : 0];
// —— nền chợ: ảnh mặt tiền tỉ lệ k, tháp ở x = cx, chân tường ở y = gy; mặt quảng trường ướt phản chiếu ——
function nen(S, k, cx, gy, o = {}) {
  const { g, e, A, t } = S, P = A.bt, w = P.w * k, h = P.h * k, ox = cx - BT.TX * k, oy = gy - h;
  troi(g, e, gy, o.trang === undefined ? [cx + 640 * k, oy + 60 * k, 70 * k] : o.trang);
  g.drawImage(P.c, ox, oy, w, h); e.drawImage(P.e, ox, oy, w, h);
  const [hh, mm, sg] = gioGiay(t); veDongHo(g, e, ox + BT.DH[0] * k, oy + BT.DH[1] * k, BT.DR * k, hh, mm, sg);
  vgrad(g, 0, gy, W, H - gy, [[0, '#3a2a44'], [.25, '#22182e'], [1, '#0c0814']]);
  const R = A.btR; g.drawImage(R.c, ox, gy, w, R.h * k); e.drawImage(R.e, ox, gy, w, R.h * k);
  g.fillStyle = rgba('#ffd0a0', .25); g.fillRect(0, gy - 2, W, 3);
  return { ox, oy, k, xOf: x => ox + x * k, yOf: y => oy + y * k };
}
function mua(S, n = 160, a = .3, ang = -.35) {
  const fr = f12(S.t);
  rain(S.g, S.e, fr, { n, ang, len: [40, 100], a, w: 1.2, seed: 1 });
  rain(S.g, S.e, fr, { n: n * .35, ang: ang - .05, len: [100, 190], a: a + .05, w: 2.2, seed: 2 });
}
// đèn đường: cột + đèn + flare
function denDuong(g, e, x, y0, y1, s = 1) {
  g.fillStyle = '#100a18'; g.fillRect(x - 6 * s, y0, 12 * s, y1 - y0); g.fillRect(x - 70 * s, y0, 76 * s, 9 * s);
  lamp(g, e, x - 64 * s, y0 + 16 * s, 14 * s, '#ffd9a0'); flare(e, x - 64 * s, y0 + 16 * s, .45 * s, '#ffd0a0', { streak: 900 * s, ghostA: .5 });
  airbrush(e, x - 64 * s, y1, 260 * s, 70 * s, '#ffb070', .25);
}
// quang gánh: hai cái thúng treo hai đầu đòn gánh (xa, ya) – (xb, yb)
function quangGanh(g, xa, ya, xb, yb, s = 1) {
  donGanh(g, (xa + xb) / 2, (ya + yb) / 2, Math.hypot(xb - xa, yb - ya), Math.atan2(yb - ya, xb - xa), 12 * s);
  for (const [x, y] of [[xa, ya], [xb, yb]]) {
    line(g, [[x, y], [x - 40 * s, y + 120 * s]], '#2a1a0a', 2); line(g, [[x, y], [x + 40 * s, y + 120 * s]], '#2a1a0a', 2);
    cel(g, poly([[x - 60 * s, y + 120 * s], [x + 60 * s, y + 120 * s], [x + 46 * s, y + 200 * s], [x - 46 * s, y + 200 * s]]), { f: '#b8904e', s: '#7a5a2a', so: [10 * s, 0], l: '#2a1a0a', lw: 2 });
  }
}
// bản sao Ngộ Không (phân thân): cùng hình, không đeo gậy
function banSao(c, ten, x, gy, s, lat, t, o = {}) { theDung(c, NK, ten, x, gy, s, { ph: ph(t), noGay: true, expr: o.expr || 'cuoi', rim: RIM_VANG, ...o }, lat); }

// ——————————————————————————————————— ô 0: đồng hồ tháp đứng 12:00 ———————————————————————————————————
export function dongHo(S) {
  const { g, e, t, u } = S, r = 360 * (1 + .05 * ss(u));
  vgrad(g, 0, 0, W, H, [[0, '#4a3c5a'], [1, '#2a2036']]);
  g.fillStyle = '#5c4a68'; g.fillRect(960 - r * 1.5, 0, r * 3, H); g.strokeStyle = '#1a1222'; g.lineWidth = 4; g.strokeRect(960 - r * 1.5, -10, r * 3, H + 20);
  g.fillStyle = '#2a1e2e'; g.beginPath(); g.arc(960, 540, r * 1.12, 0, TAU); g.fill();
  const [hh, mm, sg] = gioGiay(t); veDongHo(g, e, 960, 540, r, hh, mm, sg, { sang: .55 });
  vgrad(g, 0, 0, W, 260, [[0, rgba('#05030c', .7)], [1, rgba('#05030c', 0)]]);
  mua(S, 190, .32, -.3);
  return { bloom: .3 };
}
// ——————————————————————————————————— ô 1: mái chợ, đuôi khỉ qua trăng ———————————————————————————————————
export function maiCho(S) {
  const { g, e, t, lt, u } = S, dy = 240 * ss(u);
  troi(g, e, 900, [1250, 330 + dy, 140]);
  cel(g, poly([[0, 820 + dy], [380, 640 + dy], [900, 640 + dy], [1100, 560 + dy], [1180, 470 + dy], [1260, 560 + dy], [1500, 660 + dy], [W, 700 + dy], [W, H + 400], [0, H + 400]]), { f: '#1a1228', s: '#0c0816', l: '#05030c', lw: 3 });
  for (let x = 40; x < W; x += 60) line(g, [[x, 700 + dy + Math.abs(x - 1180) * .1], [x - 40, H + 300]], rgba('#05030c', .5), 2);
  const k = seg(t, T.duoi - .2, T.duoi + .55);   // bóng khỉ nhảy qua trăng (một màu đen)
  if (k > 0 && k < 1) {
    const x = lerp(960, 1620, k), y = 330 + dy - Math.sin(k * Math.PI) * 120;
    celLayer(S, c => { theDung(c, NK, 'song-phi', x, y + 200, .26, { ph: ph(t), wind: 1 }, k > .5); toMau(c, '#05030c'); });
  }
  mua(S, 120, .25, -.3);
  return {};
}
// ——————————————————————————————————— ô 2: toàn cảnh cổng Nam, sạp đào lẻ loi ———————————————————————————————————
export function quangTruong(S) {
  const { g, e, t, u } = S, k = .66 + .03 * ss(u), gy = 640 + 10 * u;
  nen(S, k, 960, gy);
  denDuong(g, e, 1560, 300, gy + 210, 1);
  celLayer(S, c => {
    dung(c, BA, 1190, gy + 250, .15, { tay: 'om-sap', expr: 'lo', rim: RIM_DO, ph: ph(t) });
    sap(c, e, 1320, gy + 230, 300, 2);
    mamDao(c, 1320, gy + 205, 150, 9, 5);
    const s = .12, x = 1480, y = yChan(CH, {}, gy + 262, s);
    dung(c, CH, x, gy + 262, s, { expr: 'im', ph: ph(t) }, true);
    quangGanh(c, x - 80, y + 210 * s, x + 80, y + 210 * s, .3);
  });
  splashes(g, f12(t) % 3, gy + 40, H, 30, '#cfc0ff');
  mua(S, 200, .28);
  return {};
}
// ——————————————————————————————————— ô 3: bà Tư xếp đào, cháu gánh ———————————————————————————————————
export function donSap(S) {
  const { g, e, t, lt } = S;
  nen(S, 1.5, 420, 660, { trang: null });
  airbrush(e, 900, 300, 700, 300, '#ffb060', .2);
  const blinkB = chop(lt, 1.1), blinkC = chop(lt, .55);
  celLayer(S, c => {
    dung(c, BA, 640, 1260, .5, { tay: 'om-sap', expr: blinkB ? 'closed' : 'hien', mouth: blinkB ? 'closed' : nhep(S, 'B', 'smile'), rim: RIM_DO, ph: ph(t), wind: .2 });
    const s = .42, x = 1400, y = yChan(CH, {}, 1300, s);
    dung(c, CH, x, 1300, s, { expr: blinkC ? 'closed' : 'im', look: [.4, .1], rim: RIM_DO, ph: ph(t) }, true);
    quangGanh(c, x - 380, y + 190 * s + 10, x + 380, y + 190 * s - 10, .8);
    cel(c, poly([[0, 840], [1100, 840], [1100, 900], [0, 900]]), { f: '#8a5a34', s: '#5a3a1e', so: [0, 20], l: '#1e1008', lw: 3 });   // bàn sạp tiền cảnh
    c.fillStyle = '#3a2416'; c.fillRect(0, 900, 1100, H - 900);
    mamDao(c, 760, 830, 380, 11, 7);
  });
  airbrush(e, 760, 780, 300, 120, '#ff9a70', .25);
  mua(S, 130, .25);
  return {};
}
// ——————————————————————————————————— ô 4: Ngộ Không đáp xuống mái sạp, giật mâm, cắn đào ———————————————————————————————————
export function giatDao(S) {
  const { g, e, t, lt } = S, tl = T.roi - (S.t - lt);   // lt lúc chạm mái
  const [rx, ry] = lt > tl && lt < tl + .4 ? rung(t, 14 * (1 - (lt - tl) / .4)) : [0, 0];
  g.save(); g.translate(rx, ry); e.save(); e.translate(rx, ry);
  nen(S, 1.2, 1500, 720, { trang: [1500, 160, 80] });
  const mai = 595;   // mặt mái bạt
  celLayer(S, c => {
    sap(c, e, 960, 1045, 980, 1);
    if (lt < tl + .3) mamDao(c, 900, 1015, 300, 10, 3);
    if (lt < tl) { const k = seg(lt, 0, tl); theDung(c, NK, 'nhay', 980, lerp(-260, mai, k * k), .3, { ph: ph(t), wind: 1, expr: 'cuoi' }, true); }
    else if (lt < tl + .45) theDung(c, NK, 'tiep-dat', 980, mai, .3, { ph: ph(t), expr: 'cuoi' }, true);
    else {
      const s = .3, x = 980, y = yChan(NK, {}, mai, s);
      dung(c, NK, x, mai, s, { tay: 'can-dao', expr: 'nhech', mouth: nhep(S, 'K', 'smile'), rim: RIM_VANG, ph: ph(t) }, true);
      const m = tayRa(NK, 'q', 'can-dao', 'T', x, y, s, true), d = tayRa(NK, 'q', 'can-dao', 'P', x, y, s, true);
      if (m) mamDao(c, m[0], m[1] - 6, 130, 7, 3);
      if (d) quaDao(c, d[0], d[1] - 8, 16, .4);
    }
  });
  if (lt >= tl && lt < tl + .35) { speedLines(g, f12(t), { type: 'radial', cx: 980, cy: mai, n: 50, col: '#ffffff', a: .4, r0: 260, seed: 4 }); splashes(g, f12(t) % 3, mai - 20, mai + 20, 14, '#ffffff', 3); }
  if (lt >= tl + .38 && lt < tl + .5) speedLines(g, f12(t), { type: 'h', n: 30, col: '#ffe0a0', a: .35, hmax: 4, seed: 6 });
  g.restore(); e.restore();
  mua(S, 150, .28);
  if (t >= TUA0) { g.fillStyle = rgba('#06030e', .55); g.fillRect(0, 0, W, H); chromeTitle(g, e, 'ĐÊM BẾN THÀNH', W / 2, 600, 170, t - TUA0); }   // tựa đập xuống ngay lúc cắn đào
  return {};
}
// ——————————————————————————————————— ô 5: tựa phim (chữ bắt đầu từ phách 4 của ô 4: đủ giờ đọc mà vẫn cắt đúng đầu ô nhịp) ———————————————————————————————————
export const TUA0 = T.title - beat(1);
export function chromeTitle(g, e, text, x, y, size, lt, o = {}) {
  const k = Math.floor(lt * 12), flick = o.static ? 1 : k < 1 ? 0 : k === 2 ? .3 : k === 4 ? .6 : 1;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.font = `italic 900 ${size}px Kanit`;
  const gr = g.createLinearGradient(0, y - size * .82, 0, y + size * .04);
  gr.addColorStop(0, '#fff4e0'); gr.addColorStop(.46, '#ffc070'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.54, '#6a1a2a'); gr.addColorStop(.8, '#ff4a3a'); gr.addColorStop(1, '#ffd08a');
  g.strokeStyle = '#1a0608'; g.lineWidth = size * .113; g.strokeText(text, x, y);
  g.strokeStyle = o.neon || '#ff3a2a'; g.lineWidth = size * .043; g.strokeText(text, x, y);
  g.fillStyle = gr; g.fillText(text, x, y); g.restore();
  e.save(); e.textAlign = 'center'; e.textBaseline = 'alphabetic'; e.lineJoin = 'round'; e.font = `italic 900 ${size}px Kanit`;
  e.strokeStyle = rgba(o.neon || '#ff3a2a', .9 * flick); e.lineWidth = size * .07; e.strokeText(text, x, y);
  e.fillStyle = rgba('#ffd0a0', .3 * flick); e.fillText(text, x, y); e.restore();
  if (o.static) return;
  const tw = size * text.length * .6, sx = x - tw / 2 - 200 + seg(lt, .15, 1.2) * (tw + 400);
  const [mc, m] = canvas(W, H);   // vệt sáng lướt qua, cắt theo nét chữ
  const sg = m.createLinearGradient(sx - 120, 0, sx + 120, 0); sg.addColorStop(0, rgba('#ffffff', 0)); sg.addColorStop(.5, rgba('#ffffff', .75)); sg.addColorStop(1, rgba('#ffffff', 0));
  m.fillStyle = sg; m.fillRect(sx - 120, y - size * .9, 240, size);
  m.globalCompositeOperation = 'destination-in'; m.textAlign = 'center'; m.textBaseline = 'alphabetic'; m.font = `italic 900 ${size}px Kanit`; m.fillStyle = '#fff'; m.fillText(text, x, y);
  e.save(); e.globalCompositeOperation = 'lighter'; e.drawImage(mc, 0, 0); e.restore();
  const ga = Math.sin(seg(lt, 1.1, 1.6) * Math.PI);
  if (ga > 0) flare(e, x - tw * .42, y - size * .72, .6 * ga, '#ffe0b0', { ghosts: false, streak: 700 });
  if (lt < 2 / 24) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); }
}
export function tua(S) {
  const { g, e, t, lt } = S;
  vgrad(g, 0, 0, W, H, [[0, '#06030e'], [.6, '#1e0a24'], [1, '#4a0e1e']]);
  speedLines(g, f12(t), { type: 'h', n: 30, col: '#ff6a4a', a: .3, hmax: 4, seed: 4 });
  g.fillStyle = '#05030a'; g.fillRect(860, 160, 200, H); cel(g, poly([[840, 170], [960, 70], [1080, 170]]), { f: '#05030a' }); g.fillRect(0, 900, W, 200);
  const [hh, mm, sg] = gioGiay(t); veDongHo(g, e, 960, 270, 70, hh, mm, sg, { sang: .7 });
  chromeTitle(g, e, 'ĐÊM BẾN THÀNH', W / 2, 600, 170, t - TUA0);
  mua(S, 90, .2);
  return {};
}
// ——————————————————————————————————— ô 6: bà Tư đòi đào ———————————————————————————————————
function nenMo(S, cols = ['#ff9a4a', '#ff4a3a', '#ffd23f', '#6ad0ff']) {   // nền mờ: đèn sạp nhoè thành đốm
  const { g, e } = S;
  vgrad(g, 0, 0, W, H, [[0, '#120a22'], [1, '#2e1630']]);
  const R = rng(33);
  for (let i = 0; i < 26; i++) { const x = R() * W, y = 150 + R() * 700, r = 30 + R() * 70, col = cols[i % cols.length]; airbrush(g, x, y, r, r, col, .25); airbrush(e, x, y, r * 1.2, r * 1.2, col, .3); }
}
export function baDoi(S) {
  const { t, lt } = S;
  nenMo(S);
  const blink = chop(lt, 1.6);
  LWK.k = .8;
  celLayer(S, c => nv(c, BA, 760, 430, 1.6, { tay: 'voi', expr: blink ? 'closed' : 'lo', mouth: blink ? 'closed' : nhep(S, 'B', 'closed'), rim: RIM_DO, ph: ph(t), wind: .3, look: [.4, 0] }));
  LWK.k = 1;
  mua(S, 110, .3, -.5);
  return {};
}
// ——————————————————————————————————— ô 7: cháu dang tay chắn trước bà (máy thấp ngang mắt cháu) ———————————————————————————————————
export function chanBa(S) {
  const { t } = S;
  nen(S, 1.15, 1400, 560, { trang: null });
  const [rx] = rung(t, 3);
  celLayer(S, c => {
    dung(c, BA, 430, 1090, .36, { tay: 'om', expr: 'lo', rim: RIM_TIM, ph: ph(t) });
    toMau(c, '#1a1028', .35);
    dung(c, CH, 860 + rx, 1200, .44, { tay: 'dang-tay', expr: 'so', look: [.5, -.1], rim: RIM_DO, ph: ph(t), wind: .5 });
  });
  celLayer(S, c => { dung(c, NK, 1780, 1320, .78, { tay: 'chong-hong', expr: 'nhech', ph: ph(t) }, true); toMau(c, '#0a0612', .78); });
  mua(S, 140, .3);
  return {};
}
// ——————————————————————————————————— ô 8: Ngộ Không cúi sát mặt cháu ———————————————————————————————————
export function khinh(S) {
  const { t, lt } = S;
  nenMo(S, ['#ff9a4a', '#ffd23f', '#ff4a3a']);
  const blink = chop(lt, .9);
  LWK.k = .8;
  celLayer(S, c => {
    nv(c, NK, 1260, 330, 1.35, { expr: 'nhech', mouth: nhep(S, 'K', 'smile'), nghieng: 14, rim: RIM_VANG, ph: ph(t), noGay: true, look: [.3, .2] }, true);
    nv(c, CH, 620, 640, 1.2, { expr: blink ? 'closed' : 'im', look: [.4, -.25], rim: RIM_DO, ph: ph(t) });
  });
  LWK.k = 1;
  mua(S, 90, .25, -.5);
  return {};
}
// ——————————————————————————————————— trận đánh trên sân khấu phẳng (tran.js), toạ độ x tính bằng px ———————————————————————————————————
// khoảng chạm và chỗ đặt khi hai người khác tỉ lệ: chamPx / caoChamPx / datPx của tran.js (x tính bằng px)
const cham = chamPx, caoCham = caoChamPx;
// trận 1 (ô 9–10): cháu lao vào, Ngộ Không nhảy qua đầu, quay lại búng trán đúng phách 2 của ô 10, cháu bay ngã xuống vũng nước
const S1 = { A: .25, B: .34 };
const xC = 150, xN = xC - cham(NK, 'dam', 'nam-P', S1.B, CH, 'thu', 'dau', S1.A), H1 = bar(1) + beat(1);
export const TRAN1 = lapTran({
  NA: CH, NB: NK, t0: T.lao,
  A: [
    { t: 0, the: 'thu', x: -520, expr: 'quyettam' }, { t: .45, the: 'thu', x: -520, vao: 'giu', expr: 'quyettam' },
    { t: .5, the: 'lao', x: -470, vao: 'cat', expr: 'quyettam' }, { t: 1.3, the: 'lao', x: 120, expr: 'quyettam' },
    { t: 1.45, the: 'thu', x: xC, vao: 'cat', expr: 'so' }, { t: 1.95, the: 'thu', x: xC, vao: 'giu', expr: 'so' },
    { t: H1, the: 'trung', x: xC, vao: 'cat' }, { t: H1 + .17, the: 'bay', x: xC + 180, y: 1.2, vao: 'cat' },
    { t: H1 + .7, the: 'bay', x: 640, y: 0 }, { t: H1 + .8, the: 'nhay', x: 660, vao: 'cat', expr: 'so' }, { t: 4.4, the: 'nhay', x: 660, vao: 'giu', expr: 'so' },
  ],
  B: [
    { t: 0, the: 'thu', x: 420, expr: 'nhech' }, { t: .85, the: 'nhay', x: 400, vao: 'cat', expr: 'cuoi' },
    { t: 1.0, the: 'song-phi', x: 250, y: 3.4, vao: 'cat', expr: 'cuoi', mouth: 'smileopen' }, { t: 1.2, the: 'song-phi', x: 40, y: 4.8, expr: 'cuoi', mouth: 'smileopen' },
    { t: 1.4, the: 'song-phi', x: -170, y: 2.6, expr: 'cuoi', mouth: 'smileopen' }, { t: 1.6, the: 'tiep-dat', x: -300, y: 0, vao: 'cat', expr: 'cuoi' },
    { t: 1.9, the: 'thu', x: xN - 40, vao: 'em', expr: 'nhech' }, { t: H1 - .17, the: 'dam-thu', x: xN - 20, vao: 'cat', expr: 'nhech' },
    { t: H1, the: 'dam', x: xN, vao: 'cat', don: 'nam-P', expr: 'cuoi', mouth: 'smileopen' }, { t: H1 + .5, the: 'thu', x: xN - 30, vao: 'em', expr: 'cuoi' }, { t: 4.4, the: 'thu', x: xN - 30, vao: 'giu', expr: 'cuoi' },
  ],
  don: [{ t: H1, ai: 'B', cho: 'nam-P', muc: 1 }],
});
export const T1 = { quay: T.lao + 1.75, nuoc: T.lao + H1 + .7 + 3 / 24 };   // quay lại (giây diễn) · chạm vũng nước (giây thật)
// trận 2 (ô 20–21): bốn đòn đúng phách 2 và 4 của hai ô nhịp. Gióng không lùi bước nào.
const S2 = { A: .44, B: .3 };
const d1 = beat(1), d2 = dienTu(beat(3), [1]), d3 = dienTu(bar(1) + beat(1), [1, 1]), d4 = dienTu(bar(1) + beat(3), [1, 1, 1]);
const xG = -250;
const xb1 = xG + cham(TG, 'do', 'nam-T', S2.A, NK, 'dam', 'nam-P', S2.B);
const xb2 = xG + 20 + cham(TG, 'dam', 'nam-P', S2.A, NK, 'do', 'nam-T', S2.B);
const xb3 = xG + cham(TG, 'do', 'nam-T', S2.A, NK, 'song-phi', 'chan-P', S2.B), y3 = caoCham(TG, 'do', 'nam-T', S2.A, NK, 'song-phi', 'chan-P', S2.B);
const xb4 = xG + 30 + cham(TG, 'dam', 'nam-P', S2.A, NK, 'trung', 'nguc', S2.B);
export const TRAN2 = lapTran({
  NA: TG, NB: NK, t0: T.dau, giang: false,
  A: [
    { t: 0, the: 'thu', x: xG, expr: 'quyettam' }, { t: .3, the: 'do', x: xG, vao: 'cat', expr: 'quyettam' }, { t: .8, the: 'thu', x: xG, vao: 'em', expr: 'quyettam' },
    { t: d2 - .17, the: 'dam-thu', x: xG + 10, vao: 'cat', expr: 'quyettam' }, { t: d2, the: 'dam', x: xG + 20, vao: 'cat', don: 'nam-P', expr: 'het' },
    { t: d2 + .35, the: 'thu', x: xG, vao: 'em', expr: 'quyettam' }, { t: d3 - .3, the: 'do', x: xG, vao: 'cat', expr: 'quyettam' }, { t: d3 + .3, the: 'do', x: xG, vao: 'giu', expr: 'quyettam' },
    { t: d4 - .2, the: 'dam-thu', x: xG + 10, vao: 'cat', expr: 'het' }, { t: d4, the: 'dam', x: xG + 30, vao: 'cat', don: 'nam-P', expr: 'het' }, { t: 4.3, the: 'dam', x: xG + 30, vao: 'giu', expr: 'het' },
  ],
  B: [
    { t: 0, the: 'thu', x: 260, expr: 'gian' }, { t: .17, the: 'lao', x: 230, vao: 'cat', expr: 'gian' }, { t: d1 - .1, the: 'dam-thu', x: xb1 + 15, vao: 'cat', expr: 'gian' },
    { t: d1, the: 'dam', x: xb1, vao: 'cat', don: 'nam-P', expr: 'gian' }, { t: d1 + .3, the: 'thu', x: xb1 + 40, vao: 'em', expr: 'gian' },
    { t: d2 - .25, the: 'do', x: xb2, vao: 'cat', expr: 'ngac' }, { t: d2 + .1, the: 'do', x: xb2 + 70, vao: 'giu', expr: 'ngac' }, { t: d2 + .35, the: 'thu', x: xb2 + 80, vao: 'em', expr: 'gian' },
    { t: d3 - .34, the: 'nhay', x: xb3 + 170, vao: 'cat', expr: 'gian' }, { t: d3 - .17, the: 'song-phi', x: xb3 + 60, y: y3 * .8, vao: 'cat', expr: 'gian' },
    { t: d3, the: 'song-phi', x: xb3, y: y3, vao: 'cat', don: 'chan-P', expr: 'gian' }, { t: d3 + .17, the: 'song-phi', x: xb3 + 70, y: y3 * .6, vao: 'giu', expr: 'ngac' },
    { t: d3 + .34, the: 'tiep-dat', x: xb3 + 120, y: 0, vao: 'cat', expr: 'ngac' }, { t: d4 - .3, the: 'thu', x: xb4, vao: 'em', expr: 'ngac' },
    { t: d4, the: 'trung', x: xb4, vao: 'cat' }, { t: d4 + .1, the: 'bay', x: xb4 + 220, y: 1.5, vao: 'cat' }, { t: d4 + 1.0, the: 'bay', x: xb4 + 1500, y: 2.6 },
  ],
  don: [{ t: d1, ai: 'B', cho: 'nam-P', muc: 1 }, { t: d2, ai: 'A', cho: 'nam-P', muc: 1 }, { t: d3, ai: 'B', cho: 'chan-P', muc: 1 }, { t: d4, ai: 'A', cho: 'nam-P', muc: 2 }],
});
// nền trận: mặt tiền trôi chậm (thị sai), dãy sạp phía sau, quảng trường ướt
function nenTran(S, cam, k, gy, o = {}) {
  const { g, e, t } = S;
  nen(S, .95 * k, 960 - cam * .45 * k, gy - 300 * k, { trang: [1500 - cam * .1, 150, 70] });
  celLayer(S, c => { for (let i = -2; i <= 3; i++) { const x = 960 + (i * 520 - cam * .7) * k; sap(c, e, x, gy - 150 * k, 330 * k, 4 + i + 2, { do: o.do ? clamp(o.do - Math.abs(i) * .2) : 0 }); } toMau(c, '#1a1028', .35); });
  splashes(g, f12(t) % 3, gy - 120 * k, H, 24, '#cfc0ff');
}
function veTranPx(S, TR, F, st) { return veTran(S.g, S.e, TR, st, datPx(F, st.td), { rim: { A: RIM_DO, B: RIM_VANG }, them: ai => ai === 'B' && TR !== TRAN1 ? { noGay: true } : {} }); }
const F1 = { s: S1, k: 1, cam: 0, gy: 1000, lat: (ai, td) => ai === 'A' ? td >= T1.quay : td < T1.quay };
export function tran1(S) {
  const st = trangTran(TRAN1, S.t), F = { ...F1, cam: 40 * S.u };
  nenTran(S, F.cam, 1, F.gy);
  veTranPx(S, TRAN1, F, st);
  mua(S, 140, .28);
  return {};
}
export function tran1b(S) {
  const { g, t } = S, st = trangTran(TRAN1, t), F = { ...F1, k: 1.25, cam: 180 + 80 * S.u, gy: 1010 };
  nenTran(S, F.cam, 1.25, F.gy);
  veTranPx(S, TRAN1, F, st);
  if (t >= T1.nuoc && t < T1.nuoc + .6) {   // nước bắn khi cháu ngã
    const k = (t - T1.nuoc) / .6, x = W / 2 + (660 - F.cam) * F.k;
    for (let i = 0; i < 14; i++) { const a = -Math.PI * (.1 + .8 * i / 13), r = 80 + 260 * k; g.fillStyle = rgba('#d8e4ff', .8 * (1 - k)); g.beginPath(); g.ellipse(x + Math.cos(a) * r, F.gy - 20 + Math.sin(a) * r * .8 + 200 * k * k, 9, 14, a, 0, TAU); g.fill(); }
    g.strokeStyle = rgba('#d8e4ff', .7 * (1 - k)); g.lineWidth = 4; g.beginPath(); g.ellipse(x, F.gy, 140 + 300 * k, 30 + 50 * k, 0, 0, TAU); g.stroke();
  }
  mua(S, 140, .28);
  return {};
}
// ——————————————————————————————————— ô 11: Ngộ Không chống nạnh cười trên mái sạp ———————————————————————————————————
export function cuoiTo(S) {
  const { g, e, t, lt } = S;
  troi(g, e, 900, [1350, 260, 120]);
  g.fillStyle = '#120c1e'; g.fillRect(1180, 120, 260, H); cel(g, poly([[1160, 130], [1310, 40], [1460, 130]]), { f: '#120c1e' });
  veDongHo(g, e, 1310, 260, 64, ...gioGiay(t));
  celLayer(S, c => {
    sap(c, e, 860, 1300, 1300, 1);
    const blink = chop(lt, 1.3);
    dung(c, NK, 880, 750, .4, { tay: 'chong-hong', expr: blink ? 'closed' : 'cuoi', mouth: nhep(S, 'K', 'smileopen'), rim: RIM_VANG, ph: ph(t), wind: .8 }, true);
    mamDao(c, 1150, 744, 170, 6, 9);
  });
  mua(S, 130, .25);
  return {};
}
// ——————————————————————————————————— ô 12: nhổ lông, thổi: "Phân thân!" ———————————————————————————————————
export const PUFF = [[300, 360], [620, 760], [180, 820], [520, 260], [820, 520], [120, 560], [420, 600]];
export function phanThan(S) {
  const { g, t } = S;
  nenMo(S, ['#ffd23f', '#ff9a4a', '#ff4a3a']);
  const thoi = t >= T.phanThan;
  LWK.k = .8;
  celLayer(S, c => nv(c, NK, 1220, 420, 1.45, { tay: thoi ? 'buong' : 'tho-long', expr: thoi ? 'gian' : 'nhech', mouth: thoi ? 'oh' : nhep(S, 'K', 'set'), rim: RIM_VANG, ph: ph(t), wind: .6, look: [.4, 0] }, true));
  LWK.k = 1;
  if (thoi) {
    const k = t - T.phanThan, R = rng(8);
    for (let i = 0; i < 26; i++) {   // sợi lông vàng bay ra
      const a = Math.PI + (R() - .5) * 1, v = 700 + R() * 900, x = 1120 + Math.cos(a) * v * k, y = 470 + Math.sin(a) * v * k + 120 * k * k, an = R() * 6 + k * 8;
      line(g, [[x, y], [x + Math.cos(an) * 26, y + Math.sin(an) * 26]], '#ffd040', 4);
    }
    PUFF.forEach(([x, y], i) => { const tp = t - T.phanThan - .15 - i * .12; if (tp > 0) khoi(g, x, y + 40, 7, tp, 20 + i, { f: '#f0e8f8', s: '#b8a8d0', h: '#ffffff', l: '#4a3a5a', r: 40, rx: 120, up: 160, v: .9 }); });
  }
  mua(S, 90, .25, -.5);
  return {};
}
// ——————————————————————————————————— ô 13: bảy bản sao phá dãy sạp ———————————————————————————————————
const THE_SAO = ['song-phi', 'nhay', 'da', 'lao', 'tiep-dat', 'dam', 'song-phi'];
export function phaCho(S) {
  const { e, t, lt } = S, gy = 600;
  nen(S, .8, 1300, gy);
  const R = rng(13);
  celLayer(S, c => {
    for (let i = 0; i < 4; i++) sap(c, e, 260 + i * 470, gy + 300, 400, 10 + i, { do: ss(seg(lt, .25 + i * .32, .6 + i * .32)), tat: lt > .6 + i * .32 });
    for (let i = 0; i < 6; i++) {   // đèn lồng dây: rơi dần
      const x = 150 + i * 330, tr = .3 + i * .25, k = Math.max(0, lt - tr), y = 200 + 520 * k * k * 2.2, a = k * 3;
      if (y < H + 60) denLong(c, e, x + k * 60, y, 30, a);
    }
    for (let i = 0; i < 7; i++) {   // bản sao nhảy vòng cung qua sạp
      const p = ((lt * .9 + i * .37) % 1), x = 140 + i * 260 + p * 120 * (i % 2 ? -1 : 1), h = Math.sin(p * Math.PI) * 220;
      banSao(c, p < .2 || p > .85 ? 'tiep-dat' : THE_SAO[i], x, gy + 330 - h, .22, i % 2 === 1, t);
    }
    for (let i = 0; i < 18; i++) {   // trái cây văng
      const t0 = R() * 1.6, k = lt - t0, x0 = R() * W, vx = (R() - .5) * 600; if (k < 0) continue;
      const x = x0 + vx * k, y = gy + 250 - 500 * k + 900 * k * k; if (y > H + 40) continue;
      const C = new Path2D(); C.arc(x, y, 12, 0, TAU); cel(c, C, { f: ['#ff9a2a', '#ffd23a', '#4aa83a', DAO.f][i % 4], l: '#1a0e12', lw: 2 });
    }
  });
  mua(S, 160, .28);
  return {};
}
// ——————————————————————————————————— ô 14: bà ôm sạp, bản sao xô ngã ———————————————————————————————————
const S3 = { A: .4, B: .32 }, HX = beat(1), xBa = -120;
const xSao = xBa + cham(BA, 'do', 'nam-T', S3.A, NK, 'dam', 'nam-P', S3.B);
export const TRAN3 = lapTran({
  NA: BA, NB: NK, t0: bar(14),
  A: [{ t: 0, the: 'do', x: xBa, expr: 'hoang' }, { t: HX, the: 'trung', x: xBa, vao: 'cat' }, { t: HX + .12, the: 'bay', x: xBa - 140, y: .6, vao: 'cat' }, { t: HX + .6, the: 'bay', x: xBa - 380, y: 0 }, { t: HX + .7, the: 'nhay', x: xBa - 400, vao: 'cat', expr: 'hoang' }, { t: 2.5, the: 'nhay', x: xBa - 400, vao: 'giu', expr: 'hoang' }],
  B: [{ t: 0, the: 'thu', x: 520, expr: 'cuoi' }, { t: .17, the: 'lao', x: 470, vao: 'cat', expr: 'cuoi' }, { t: HX - .1, the: 'dam-thu', x: xSao + 15, vao: 'cat', expr: 'cuoi' }, { t: HX, the: 'dam', x: xSao, vao: 'cat', don: 'nam-P', expr: 'cuoi', mouth: 'smileopen' }, { t: HX + .45, the: 'thu', x: xSao + 40, vao: 'em', expr: 'cuoi' }, { t: 2.5, the: 'thu', x: xSao + 40, vao: 'giu', expr: 'cuoi' }],
  don: [{ t: HX, ai: 'B', cho: 'nam-P', muc: 1 }],
});
export function xoNga(S) {
  const st = trangTran(TRAN3, S.t), F = { s: S3, k: 1, cam: -60, gy: 1000, lat: ai => ai === 'B' };
  nenTran(S, F.cam, 1, F.gy, { do: 1 });
  veTran(S.g, S.e, TRAN3, st, datPx(F, st.td), { rim: { A: RIM_DO, B: RIM_VANG }, them: ai => ai === 'B' ? { noGay: true } : {} });
  mua(S, 150, .28);
  return {};
}
// ——————————————————————————————————— ô 15: im — quả đào lăn vào vũng nước phản chiếu BẾN THÀNH, tay bà với ra ———————————————————————————————————
export function imLang(S) {
  const { g, e, t, lt } = S;
  vgrad(g, 0, 0, W, H, [[0, '#0e0a1a'], [.4, '#1e1630'], [1, '#0a0812']]);
  const vx = 1040, vy = 720;
  g.save(); g.beginPath(); g.ellipse(vx, vy, 620, 150, 0, 0, TAU); g.clip();
  vgrad(g, 0, vy - 150, W, 300, [[0, '#2a1e3a'], [1, '#120c1e']]);
  g.restore();
  for (const c of [g, e]) {   // chữ đỏ phản chiếu (lộn ngược, lăn tăn), chỉ trong vũng
    c.save(); c.beginPath(); c.ellipse(vx, vy, 620, 150, 0, 0, TAU); c.clip();
    c.translate(vx, vy - 40); c.scale(1, -1); c.textAlign = 'center'; c.font = '700 130px "Barlow SC"'; c.letterSpacing = '20px';
    for (let i = 0; i < 6; i++) { c.save(); c.beginPath(); c.rect(-700, -120 + i * 24, 1400, 24); c.clip(); c.translate(Math.sin(t * 3 + i) * 8, 0); c.fillStyle = rgba('#ff4a30', c === g ? .8 : .7); c.fillText('BẾN THÀNH', 0, 0); c.restore(); }
    c.restore();
  }
  g.strokeStyle = rgba('#8a7aa8', .5); g.lineWidth = 2; g.beginPath(); g.ellipse(vx, vy, 620, 150, 0, 0, TAU); g.stroke();
  const R = rng(f12(t));   // gợn mưa
  for (let i = 0; i < 9; i++) { const x = vx + (R() - .5) * 1000, y = vy + (R() - .5) * 220, r = 10 + R() * 40; g.strokeStyle = rgba('#d0c8ff', .35); g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, r, r * .25, 0, 0, TAU); g.stroke(); }
  const ra = 60 * ss(seg(lt, .4, 1.8)), P = BA.mau.night;   // tay bà với ra từ mép trái
  celLayer(S, c => {
    cel(c, poly([[-40, 560], [420 + ra, 650], [430 + ra, 700], [-40, 690]]), { f: P.ao.f, s: P.ao.s, so: [0, 20], l: P.ao.l, lw: 3 });
    cel(c, path([[420 + ra, 640], [480 + ra, 630], [540 + ra, 660], [560 + ra, 690], [500 + ra, 710], [430 + ra, 705]], true), { f: P.skin.f, s: P.skin.s, so: [0, 10], l: P.skin.l, lw: 2.5 });
    const k = ss(seg(lt, 0, 1.4)), x = lerp(1700, 1240, k);
    quaDao(c, x, 670, 46, -k * 7);
  });
  mua(S, 90, .22, -.15);
  return { sat: .8 };
}
// ——————————————————————————————————— ô 16: cận mắt cháu, đồng tử co lại ———————————————————————————————————
export function matChau(S) {
  const { g, e, t } = S, sau = t >= T.tim;
  vgrad(g, 0, 0, W, H, [[0, '#1a0e22'], [1, '#2a1028']]);
  if (sau) airbrush(e, W / 2, H / 2, 1200, 900, '#ff2020', .25 * Math.max(0, 1 - (t - T.tim) / .5));
  LWK.k = .35;
  celLayer(S, c => nv(c, CH, 920, 290, 10, { expr: 'im', E: sau ? { iris: .58 } : {}, look: [.3, 0], rim: RIM_DO, ph: 0, wind: 0 }));
  LWK.k = 1;
  const R = rng(4);   // giọt mưa trên mi
  for (let i = 0; i < 8; i++) { const x = 600 + R() * 900, y = 380 + R() * 260; const C = new Path2D(); C.ellipse(x, y, 8, 12, 0, 0, TAU); g.fillStyle = rgba('#e8f0ff', .55); g.fill(C); g.fillStyle = '#ffffff'; g.fillRect(x - 3, y - 6, 3, 3); }
  vgrad(g, 0, 0, W, 240, [[0, rgba('#000000', .8)], [1, rgba('#000000', 0)]]); vgrad(g, 0, H - 240, W, 240, [[0, rgba('#000000', 0)], [1, rgba('#000000', .8)]]);
  return {};
}
// ——————————————————————————————————— ô 17: nắm đòn gánh, đứng dậy: "Bà ơi… để cháu." ———————————————————————————————————
export function dungDay(S) {
  const { e, t, lt } = S;
  nen(S, 1.05, 1500, 560, { trang: null });
  const k = ss(seg(lt, .1, .9)), blink = chop(lt, 1.7);
  celLayer(S, c => {
    dung(c, BA, 320, 900, .28, { chan: 'tan', tay: 'om', expr: 'hoang', rim: RIM_TIM, ph: ph(t) });
    toMau(c, '#1a1028', .3);
    const s = .55, x = 900, gy = 1130 + (1 - k) * 160, o = { chan: k < .5 ? 'tan' : 'dung', tay: 'cam-gay', expr: blink ? 'closed' : 'quyettam', mouth: nhep(S, 'C', 'set'), rim: RIM_DO, ph: ph(t), wind: .6 };
    const y = yChan(CH, o, gy, s); nv(c, CH, x, y, s, o);
    const p = tayRa(CH, 'q', 'cam-gay', 'P', x, y, s);
    if (p) donGanh(c, p[0] + 6, p[1] - 80, 760 * s * 1.6, -Math.PI / 2 + .12, 16);
  });
  airbrush(e, 900, 500, 500, 700, '#ff4a2a', .15 * k);
  mua(S, 120, .25);
  return {};
}
// ——————————————————————————————————— ô 18: chính diện, máy thấp: vươn vai lớn bổng, giáp sắt hiện trong lửa đỏ ———————————————————————————————————
export function lonBong(S) {
  const { g, e, t, lt } = S, bung = t >= T.bung, kb = bung ? t - T.bung : 0;
  const k = ss(seg(lt, .1, beat(3))), s = bung ? lerp(.6, .64, seg(kb, 0, .5)) : lerp(.3, .6, k);
  nen(S, 1.3, 960, 980 + 500 * k, { trang: null });
  const fr = f12(t);
  vgrad(g, 0, 0, W, H, [[0, rgba('#ff3010', 0)], [1, rgba('#ff3010', .25 * k)]]);
  for (const [x0, a] of [[700, -Math.PI / 2 - .25], [1220, -Math.PI / 2 + .25], [960, -Math.PI / 2]]) luaPhun(g, e, x0, 1140, a, 300 + 800 * k, 70 + 120 * k, fr + x0);
  daBay(g, t, 24, 7, 1100, { up: 900 });
  if (bung && kb < 2 / 24) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); return { bloom: .6 }; }
  if (bung && kb < .5) speedLines(g, fr, { type: 'radial', cx: 960, cy: 400, n: 70, col: '#ffe0a0', a: .5 * (1 - kb / .5), r0: 300, seed: 7 });
  celLayer(S, c => {
    const NV = bung ? TG : CH;
    dung(c, NV, 960, 1150, s, { view: 'front', tay: 'vuon-vai', expr: bung ? 'het' : 'quyettam', rim: RIM_DO, ph: ph(t), wind: 1 });
    if (!bung && k > .6) toMau(c, '#ff6a3a', .35 * (k - .6) / .4);   // lửa bọc người trước khi giáp hiện
  });
  airbrush(e, 960, 700, 600, 900, '#ff5020', bung ? .12 : .35 * k);
  return { bloom: .3 + .3 * k };
}
// ——————————————————————————————————— ô 19: "Ta là Gióng!" sừng sững trước cổng chợ ———————————————————————————————————
export function taLaGiong(S) {
  const { e, t, lt } = S;
  nen(S, 1.15, 760, 820, { trang: null });
  celLayer(S, c => {
    for (let i = 0; i < 4; i++) banSao(c, 'thu', 1350 + i * 140, 1000 - (i % 2) * 30, .2, true, 0, { expr: 'ngac' });   // khựng lại: không nhúc nhích
    toMau(c, '#2a1a3a', .2);
  });
  celLayer(S, c => {
    const blink = chop(lt, 1.5);
    dung(c, TG, 700, 1170, .64, { tay: lt < .25 ? 'buong' : 'chi', expr: blink ? 'closed' : 'het', mouth: nhep(S, 'G', 'set'), rim: RIM_DO, ph: ph(t), wind: 1 });
  });
  airbrush(e, 700, 600, 500, 700, '#ff5020', .2);
  mua(S, 150, .28);
  return {};
}
// ——————————————————————————————————— ô 20–21: Gióng đấu Ngộ Không ———————————————————————————————————
const F2 = { s: S2, k: 1, cam: 0, gy: 1010, lat: ai => ai === 'B' };
export function tran2(S) { const st = trangTran(TRAN2, S.t), F = { ...F2, cam: -20 + 30 * S.u }; nenTran(S, F.cam, 1, F.gy, { do: 1 }); if (veTranPx(S, TRAN2, F, st) === 'khung') return {}; mua(S, 150, .28); return {}; }
export function tran2b(S) { const st = trangTran(TRAN2, S.t), F = { ...F2, k: 1.08, cam: 40 + 140 * ss(S.u) }; nenTran(S, F.cam, 1.08, F.gy, { do: 1 }); if (veTranPx(S, TRAN2, F, st) === 'khung') return { bloom: .4 }; mua(S, 150, .28); return {}; }
// ——————————————————————————————————— ô 22–23: bảy bản sao vây Gióng; đòn gánh hoá cây tre, quét một vòng ———————————————————————————————————
// chỗ các bản sao quanh Gióng: [x, mặt đất y, tỉ lệ, lat, thế]
const VONG = [[260, 900, .2, false, 'thu'], [560, 870, .18, false, 'thu'], [1380, 870, .18, true, 'thu'], [1680, 900, .2, true, 'thu'], [180, 1060, .27, false, 'thu'], [1760, 1060, .27, true, 'thu'], [960, 820, .16, true, 'thu']];
const GX = 960, GGY = 1080, GS = .52;
function giongTre(c, t, o = {}) { dung(c, TG, GX, GGY, GS, { view: 'front', tay: 'cam-tre', expr: 'quyettam', rim: RIM_DO, ph: ph(t), wind: .8, ...o }); }
const tayTre = () => { const y = yChan(TG, {}, GGY, GS), a = tayRa(TG, 'front', 'cam-tre', 'P', GX, y, GS), b = tayRa(TG, 'front', 'cam-tre', 'T', GX, y, GS); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
function vongSao(c, t, conLai = () => true, vao = 0) {
  VONG.forEach(([x, gy, s, lat, the], i) => { if (conLai(i)) banSao(c, the, x + (lat ? -1 : 1) * vao * 60, gy, s, lat, t, { expr: 'gian' }); });
}
export function vayGiong(S) {
  const { g, e, t, u } = S, vao = ss(u);
  const z = 1 + .05 * ss(u); g.save(); e.save(); for (const c of [g, e]) { c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2); }
  nen(S, 1.0, 960, 820, { trang: null });
  celLayer(S, c => vongSao(c, t, i => VONG[i][1] < 1000, vao));
  celLayer(S, c => {
    giongTre(c, t);
    const [hx, hy] = tayTre(); donGanh(c, hx, hy, 620, 0, 16);
    vongSao(c, t, i => VONG[i][1] >= 1000, vao);
    dung(c, NK, 1560, 520, .2, { tay: 'chi', expr: 'gian', mouth: nhep(S, 'K', 'set'), rim: RIM_VANG, ph: ph(t) }, true);   // Ngộ Không thật đứng trên mái
  });
  g.restore(); e.restore();
  mua(S, 150, .28);
  return {};
}
const G0 = -Math.PI / 2 - .25, G1 = Math.PI / 2 + .25;   // tre: ngả trái chạm đất → quét qua đỉnh đầu → ngả phải (0 = dựng đứng)
const uSao = i => clamp((VONG[i][0] - 150) / 1650);       // bản sao trúng đòn theo thứ tự trái → phải
const gocSao = i => lerp(G0, G1, uSao(i));
export function quetTre(S) {
  const { g, e, t } = S, fr = f12(t);
  nen(S, 1.0, 960, 820, { trang: null });
  const mo = ss(seg(t, T.tre, T.quet - .1)), kq = ss(seg(t, T.quet, T.quet + .45));
  const goc = t < T.quet ? G0 * mo : lerp(G0, G1, kq);
  const conLai = i => t < T.quet || gocSao(i) > goc + 1e-6;
  celLayer(S, c => vongSao(c, t, i => VONG[i][1] < 1000 && conLai(i), 1));
  const [hx, hy] = tayTre(), L = 1500;
  if (t >= T.quet && kq < 1) for (let i = 1; i <= 4; i++) {   // vệt quét
    const a = goc - i * .12; g.strokeStyle = rgba('#c8ff9a', .35 - i * .07); g.lineWidth = 60; g.beginPath(); g.arc(hx, hy, L * .7, a - Math.PI / 2 - .06, a - Math.PI / 2, false); g.stroke();
  }
  celLayer(S, c => {
    giongTre(c, t, { expr: t >= T.quet ? 'het' : 'quyettam' });
    if (t < T.tre + .05) donGanh(c, hx, hy, 620, 0, 16);
    else cayTre(c, e, hx, hy + 60, L, goc, 46, ss(seg(t, T.tre, T.tre + .6)), fr);
    vongSao(c, t, i => VONG[i][1] >= 1000 && conLai(i), 1);
  });
  VONG.forEach(([x, gy, s], i) => {   // bản sao tan: khói + sợi lông
    if (conLai(i)) return;
    const tp = Math.max(0, t - (T.quet + .45 * uSao(i)));
    khoi(g, x, gy - 200, 6, tp, 40 + i, { f: '#f0e8f8', s: '#b8a8d0', h: '#ffffff', l: '#4a3a5a', r: 50 * s / .2, rx: 120, up: 200, v: .9 });
    const R = rng(60 + i); for (let j = 0; j < 8; j++) { const a = R() * TAU, v = 160 + R() * 240, px = x + Math.cos(a) * v * tp, py = gy - 260 + Math.sin(a) * v * tp + 120 * tp * tp; line(g, [[px, py], [px + 18, py + 10]], '#ffd040', 3); }
  });
  if (t >= T.quet && kq < 1) speedLines(g, fr, { type: 'radial', cx: hx, cy: hy, n: 50, col: '#e8ffd0', a: .3, r0: 400, seed: 9 });
  mua(S, 150, .28);
  return { bloom: t >= T.quet ? .3 : 0 };
}
// ——————————————————————————————————— ô 24: ép Ngộ Không vào chân tháp đồng hồ, giữ hình ———————————————————————————————————
export function epThap(S) {
  const { g, e, t, lt } = S;
  const [rx, ry] = lt < .4 ? rung(t, 18 * (1 - lt / .4)) : [0, 0];
  g.save(); e.save(); g.translate(rx, ry); e.translate(rx, ry);
  nen(S, 2.0, 1250, 1010, { trang: null });
  celLayer(S, c => {
    theDung(c, NK, 'do', 1360, 1010, .42, { view: 'q', expr: 'ngac', rim: RIM_VANG, ph: 0, noGay: true }, true);
    cayTre(c, e, -260, 1500, Math.hypot(1235 + 260, 1500 - 350), Math.atan2(1235 + 260, 1500 - 350), 60, 1, 0);   // ngọn tre ghim vào tường sát mặt
  });
  celLayer(S, c => { dung(c, TG, 230, 1700, .95, { tay: 'cam-tre', expr: 'lanh', rim: RIM_DO, ph: 0, wind: .6 }); toMau(c, '#0a0612', .55); });
  g.restore(); e.restore();
  mua(S, 120, .25);
  return {};
}
// ——————————————————————————————————— ô 25: hạ tre, chìa tay: "Trả đào cho bà." ———————————————————————————————————
export function traDao(S) {
  const { e, t, lt } = S;
  nen(S, 1.3, 1300, 700, { trang: null });
  const blink = chop(lt, 1.8);
  celLayer(S, c => {
    cayTre(c, e, 420, 1200, 1300, -.18 + .1 * ss(seg(lt, 0, .6)), 44, 1, 0);
    dung(c, TG, 640, 1150, .58, { tay: lt < .35 ? 'buong' : 'chia-tay', expr: blink ? 'closed' : 'lanh', mouth: nhep(S, 'G', 'set'), rim: RIM_DO, ph: ph(t), wind: .5 });
    theDung(c, NK, 'do', 1380, 1090, .4, { view: 'q', expr: 'ngac', rim: RIM_VANG, ph: ph(t), noGay: true }, true);
  });
  mua(S, 120, .25);
  return {};
}
// ——————————————————————————————————— ô 26: Ngộ Không trả mâm, cúi đầu; đồng hồ nhích 12:01 ———————————————————————————————————
export function thua(S) {
  const { g, e, t, lt } = S;
  if (t >= T.dongHo) {   // chèn cận đồng hồ: kim phút nhích, kim giây chạy
    const k = t - T.dongHo, r = 380;
    vgrad(g, 0, 0, W, H, [[0, '#4a3c5a'], [1, '#2a2036']]);
    g.fillStyle = '#2a1e2e'; g.beginPath(); g.arc(960, 540, r * 1.12, 0, TAU); g.fill();
    veDongHo(g, e, 960, 540, r, 12, k < .15 ? 0 : 1, Math.max(0, k - .15), { sang: .7 });
    if (k < .3) flare(e, 960, 540 - r * .74, .5 * (1 - k / .3), '#fff2c8', { streak: 700 });
    mua(S, 120, .25);
    return {};
  }
  nen(S, 1.3, 1300, 700, { trang: null });
  const cui = ss(seg(lt, .5, 1.1));
  celLayer(S, c => {
    dung(c, TG, 480, 1180, .62, { tay: 'chia-tay', expr: 'lanh', rim: RIM_DO, ph: ph(t), wind: .5 });
    const s = .48, x = 1200, o = { tay: 'dang-mam', expr: 'thua', mouth: nhep(S, 'K', 'closed'), rim: RIM_VANG, ph: ph(t), noGay: true };
    const y = yChan(NK, o, 1110, s) + cui * 30; nv(c, NK, x, y, s, { ...o, nghieng: 22 * cui }, true);
    const a = tayRa(NK, 'q', 'dang-mam', 'P', x, y, s, true), b = tayRa(NK, 'q', 'dang-mam', 'T', x, y, s, true);
    if (a && b) {   // mâm trên hai bàn tay, xoay theo độ cúi (quanh hông)
      const hx = x, hy = y + 740 * s, dx = (a[0] + b[0]) / 2 - hx, dy = (a[1] + b[1]) / 2 - hy, an = -22 * cui * Math.PI / 180;
      mamDao(c, hx + dx * Math.cos(an) - dy * Math.sin(an), hy + dx * Math.sin(an) + dy * Math.cos(an) - 10, 190, 9, 3);
    }
  });
  mua(S, 120, .25);
  return {};
}
// ——————————————————————————————————— ô 27: thu nhỏ lại, chạy tới ôm bà ———————————————————————————————————
export function omBa(S) {
  const { e, t, lt } = S;
  nen(S, 1.2, 1500, 640, { trang: null });
  airbrush(e, 900, 500, 900, 400, '#ffb070', .25);
  const ve = ss(seg(lt, .55, 1.1));
  celLayer(S, c => {
    mamDao(c, 1120, 1040, 220, 9, 3);
    dung(c, BA, 760, 1180, .5, { tay: 'om', expr: 'xuc', mouth: nhep(S, 'B', 'smile'), rim: RIM_DO, ph: ph(t), wind: .3 });
    if (lt >= .45) dung(c, CH, lerp(1300, 1000, ve), 1170, .42, { tay: ve > .8 ? 'om' : 'buong', expr: 'cuoi', rim: RIM_DO, ph: ph(t), wind: .4 }, true);
  });
  if (lt < .45) celLayer(S, c => {   // ánh trắng thu nhỏ: lớp riêng, chỉ tô trắng Gióng
    dung(c, TG, 1240, 1160, lerp(.6, .42, lt / .45), { view: 'front', expr: 'lanh', ph: 0 });
    toMau(c, '#fff8e8', Math.min(1, .5 + lt));
  });
  if (lt < .5) airbrush(e, 1240, 800, 400, 600, '#ffffff', .8 * (1 - lt / .5));
  mua(S, 70, .2);
  return { bloom: lt < .5 ? .4 : 0 };
}
// ——————————————————————————————————— ô 28: lia lên đỉnh tháp: một bóng người khác; CÒN TIẾP… ———————————————————————————————————
export function conTiep(S) {
  const { g, e, t, lt } = S, k = 1.1, gy = lerp(700, 1500, ss(seg(lt, 0, 1.4)));
  const n = nen(S, k, 960, gy, { trang: null });
  const px = n.xOf(BT.TX), py = n.yOf(18);
  troiTrang(g, e, px + 30, py - 130, 150);
  g.drawImage(S.A.bt.c, 0, 0, BT.PW, 140, n.ox, n.oy, BT.PW * k, 140 * k);   // đỉnh tháp đè lên trăng
  const fr = f12(t), ao = flutter(px - 6, py - 150, Math.PI * .95, 180, 8, 18, 1.6, fr * .7, .4);   // áo choàng bay
  for (const c of [g, e]) {   // bóng đen: vẽ cả lên lớp phát sáng để quầng trăng không xoá mất
    const col = c === g ? '#05030a' : '#000000';
    cel(c, ribbon(ao, v => 70 - 40 * v), { f: col, l: col, lw: 2 });
    cel(c, poly([[px - 34, py], [px - 40, py - 150], [px - 22, py - 190], [px + 22, py - 190], [px + 40, py - 150], [px + 34, py]]), { f: col });
    const C = new Path2D(); C.arc(px, py - 220, 30, 0, TAU); c.fillStyle = col; c.fill(C);
    line(c, [[px + 60, py + 10], [px + 20, py - 330]], col, 8);   // cây giáo
  }
  if (lt > 1.1) { const a = seg(lt, 1.1, 1.3); g.fillStyle = rgba('#ff3a2a', a); g.fillRect(px - 16, py - 226, 10, 5); g.fillRect(px + 6, py - 226, 10, 5); flare(e, px, py - 224, .08 * a, '#ff5040', { streak: 400, ghosts: false }); }
  chromeTitle(g, e, 'CÒN TIẾP…', 1500, 640, 110, lt, { static: lt > .7 });
  mua(S, 120, .25);
  return {};
}
