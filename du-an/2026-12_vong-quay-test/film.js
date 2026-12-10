// Vòng quay: ai truy đuổi bạn, ai bảo vệ bạn. 80s Cel Anime, 1080×1920, 24 fps, 35 s. render(t) tất định.
import { canvas, W, H, TAU, cel, path, poly, line, mix, rgba, airbrush, vgrad, rng, hash, LWK } from './engine/cel.js';
import { makePost } from './engine/post.js';
import { PAL, headTC, tcFront, tcSide, tcThumb, headKid, kidRunBust, kidSide, povArms, magnifier, deerHat } from './engine/chars.js';
import { eye, brow } from './engine/head80.js';

// ——— timeline: 120 BPM, ô nhịp 2 s; cắt ở đầu ô hoặc nửa ô ———
export const BAR = 2, BEAT = .5;
export const T = {
  title: .5, q: 1.0, spin: 1.5, stop1: 5.0, stop2: 6.5, track: 9.7, chase: 10.0,
  look: 13.0, tt1: 13.2, eye: 15.0, dead: 16.0, tt2: 16.6, sil: 18.4, land: 19.0, neon: 20.2, chainG: 20.8, glassG: 21.5,
  two: 22.0, skid: 22.25, tc1: 22.55, gulp: 24.4, tt3: 25.1, flee: 25.6, hat: 26.3,
  bust: 27.0, tc2: 27.5, thumb: 28.0, lower: 28.6, glint: 28.9, sil2: 29.6, freeze: 30.0, off: 34.55, end: 35.0,
};
const DUR = T.end;
let DURS = { tt1: 1.82, tt2: 1.54, tt3: 1.62, tc1: 1.88, tc2: 1.83 };
try { const r = await fetch('voice/dur.json'); if (r.ok) DURS = await r.json(); } catch (x) { }
export const VO = [
  { id: 'tt1', t: T.tt1, who: 'K', text: 'Đứng lại! Chạy đâu cho thoát!' },
  { id: 'tt2', t: T.tt2, who: 'K', text: 'Hết đường rồi nhé!' },
  { id: 'tc1', t: T.tc1, who: 'C', text: 'Ê nhóc. Đụng vào em anh à?' },
  { id: 'tt3', t: T.tt3, who: 'K', text: 'Dạ… em xin lỗi ạ!' },
  { id: 'tc2', t: T.tc2, who: 'C', text: 'Yên tâm. Có anh đây rồi.' },
];
const SPANS = VO.map(v => ({ ...v, a: v.t - .05, b: v.t + Math.max((DURS[v.id] || 1.8) + .6, 1.9) }));
SPANS.forEach((s, i) => { if (SPANS[i + 1]) s.b = Math.min(s.b, SPANS[i + 1].a); });
const speaking = (id, t) => { const v = VO.find(x => x.id === id); return t >= v.t && t < v.t + (DURS[id] || 1.8) - .05; };

const qs = new URLSearchParams(location.search);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
const eo3 = u => 1 - Math.pow(1 - clamp(u), 3);
const backOut = (u, s = 1.7) => { u = clamp(u) - 1; return u * u * ((s + 1) * u + s) + 1; };

const [sc, g] = canvas(W, H), [gc, e] = canvas(W, H), [lc, lg] = canvas(W, H), [ovc, ov] = canvas(W, H);
const post = makePost(document.getElementById('gl'));

await document.fonts.load('italic 900 120px Kanit', 'TẬP NÀY… CÒN TIẾP THÁM TỬ NHÍ TRƯỜNG CON');
await document.fonts.load('600 56px "Barlow SC"', 'Đứng lại! Chạy đâu cho thoát! Hết đường rồi nhé! Ê nhóc. Đụng vào em anh à? Dạ… em xin lỗi ạ! Yên tâm. Có anh đây rồi.');
await document.fonts.load('700 56px "Barlow SC"', 'AI SẼ TRUY ĐUỔI BẠN? AI SẼ BẢO VỆ BẠN? THÁM TỬ NHÍ TRƯỜNG CON MA NỮ CÔ CHỦ NHIỆM CHÓ HÀNG XÓM BÁC BẢO VỆ NGƯỜI YÊU CŨ MẸ BẠN THÂN ANH SHIPPER BÀ NỘI MÈO NHÀ KARAOKE PHỞ SỬA XE CẮT TÓC TẠP HOÁ CƠM BI-A Tập sau quay tiếp!');

// line weight that stays ~2.6 px whatever the character scale
const lwFor = s => clamp(2.6 / (1.5 * s), .45, 2.2);

// ═════════════ helpers: chrome type (backlit), character layer ═════════════
function chrome(c, ce, text, x, y, size, o = {}) {
  c.save(); c.font = `italic 900 ${size}px Kanit`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  const a = o.a ?? 1; c.globalAlpha = a;
  c.strokeStyle = o.neon || '#ff4fd0'; c.lineWidth = size * .15; c.strokeText(text, x, y);
  c.strokeStyle = '#120a24'; c.lineWidth = size * (o.ink || .085); c.strokeText(text, x, y);
  const gr = c.createLinearGradient(0, y - size * .8, 0, y + size * .05);
  for (const [k, col] of (o.stops || [[0, '#7fd8ff'], [.46, '#e8f6ff'], [.5, '#ffffff'], [.53, '#5a3aa0'], [.7, '#ff6fb8'], [1, '#ffd36a']])) gr.addColorStop(k, col);
  c.fillStyle = gr; c.fillText(text, x, y);
  if (o.sweep != null && o.sweep > 0 && o.sweep < 1) {   // light bar sweeping across the letters
    c.globalCompositeOperation = 'source-atop'; const tw = c.measureText(text).width, sx = x - tw / 2 + o.sweep * tw;
    const sg = c.createLinearGradient(sx - 60, 0, sx + 60, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.85)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = sg; c.fillRect(sx - 60, y - size, 120, size * 1.2);
  }
  c.restore();
  if (ce) { ce.save(); ce.globalAlpha = a * (o.glow ?? .4); ce.font = `italic 900 ${size}px Kanit`; ce.textAlign = 'center'; ce.lineJoin = 'round'; ce.strokeStyle = o.neon || '#ff4fd0'; ce.lineWidth = size * .16; ce.strokeText(text, x, y); ce.globalCompositeOperation = 'destination-out'; ce.globalAlpha = 1; ce.fillText(text, x, y); ce.restore(); }
}
function label(c, text, x, y, size, col = '#fff0a0', o = {}) {
  c.save(); c.font = `700 ${size}px "Barlow SC"`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.globalAlpha = o.a ?? 1;
  c.strokeStyle = '#120a1e'; c.lineWidth = size * .2; c.strokeText(text, x, y); c.fillStyle = col; c.fillText(text, x, y); c.restore();
}
// star glint on the emissive canvas (and a small core on the picture)
function star(x, y, s, col = '#ffffff', a = 1) {
  e.save(); e.globalCompositeOperation = 'lighter'; e.translate(x, y);
  for (let k = 0; k < 4; k++) { e.save(); e.rotate(k * Math.PI / 2 + .2); const L = (k % 2 ? 90 : 150) * s; const gr = e.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, rgba('#ffffff', a)); gr.addColorStop(1, rgba(col, 0)); e.fillStyle = gr; e.beginPath(); e.moveTo(0, -4 * s); e.lineTo(L, 0); e.lineTo(0, 4 * s); e.fill(); e.restore(); }
  const cg = e.createRadialGradient(0, 0, 0, 0, 0, 40 * s); cg.addColorStop(0, rgba('#ffffff', a)); cg.addColorStop(1, rgba(col, 0)); e.fillStyle = cg; e.beginPath(); e.arc(0, 0, 40 * s, 0, TAU); e.fill();
  e.restore();
  g.save(); g.fillStyle = rgba('#ffffff', a); g.translate(x, y); g.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 4 * s : 26 * s, an = k * Math.PI / 4 + .2; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.fill(); g.restore();
}
// draw a character into the layer, optional light bands (source-atop), composite + stamp its silhouette out of the glow
function charLayer(fn, o = {}) {
  lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, W, H); lg.globalAlpha = 1; lg.globalCompositeOperation = 'source-over';
  lg.save(); fn(lg); lg.restore();
  if (o.bands) { for (const b of o.bands) { lg.save(); lg.globalCompositeOperation = 'source-atop'; lg.translate(b.x, H / 2); lg.rotate(b.ang || .25); const gr = lg.createLinearGradient(-b.w, 0, b.w, 0); gr.addColorStop(0, rgba(b.c, 0)); gr.addColorStop(.5, rgba(b.c, b.a)); gr.addColorStop(1, rgba(b.c, 0)); lg.fillStyle = gr; lg.fillRect(-b.w, -H * 1.5, b.w * 2, H * 3); lg.restore(); } }
  lg.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(lc, 0, 0);
  e.save(); e.globalCompositeOperation = 'destination-out'; e.drawImage(lc, 0, 0); e.restore();
}
function shake(t, t0, amp, dur = .35) { if (t < t0 || t > t0 + dur) return [0, 0]; const k = 1 - (t - t0) / dur, f = Math.floor(t * 24); return [(hash(f) - .5) * amp * k, (hash(f + 9) - .5) * amp * k]; }

// ═════════════ painted plates (drawn once) ═════════════
const A = {};
// wheel sky: night gradient + stars + city silhouette with windows
{
  const [c, x] = canvas(W, H), [ce, xe] = canvas(W, H), R = rng(11);
  vgrad(x, 0, 0, W, H, [[0, '#070820'], [.45, '#1b1450'], [.78, '#4a1f6e'], [.9, '#a0306e'], [1, '#2a0f30']]);
  airbrush(x, 540, 1780, 900, 260, '#ff5aa0', .35); airbrush(xe, 540, 1800, 700, 160, '#ff3a8a', .25);
  for (let i = 0; i < 260; i++) { const sx = R() * W, sy = R() * H * .75, r = R() < .08 ? 2.2 : 1.1; x.fillStyle = rgba('#e8e4ff', .25 + R() * .6); x.fillRect(sx, sy, r, r); }
  airbrush(x, 260, 420, 380, 120, '#6a4ac8', .18); airbrush(x, 820, 1150, 420, 120, '#4a6ad8', .16);
  let bx = -20;
  while (bx < W) { const bw = 60 + R() * 120, bh = 120 + R() * 260; x.fillStyle = R() < .5 ? '#140a26' : '#1c0f30'; x.fillRect(bx, H - bh, bw, bh);
    for (let wy = H - bh + 16; wy < H - 10; wy += 22) for (let wx = bx + 8; wx < bx + bw - 10; wx += 18) if (R() < .32) { const col = R() < .7 ? '#ffd27a' : '#8ff4ff'; x.fillStyle = col; x.fillRect(wx, wy, 8, 10); xe.fillStyle = rgba(col, .8); xe.fillRect(wx - 2, wy - 2, 12, 14); }
    bx += bw + 4; }
  A.sky = [c, ce];
}
// side facade for the two-shot (wide, slides a little)
{
  const w = 1600, h = H, [c, x] = canvas(w, h), [ce, xe] = canvas(w, h), R = rng(23);
  vgrad(x, 0, 0, w, h, [[0, '#0e0a26'], [.3, '#221a44'], [1, '#2c2040']]);
  const GY = 1860;
  let fx = 0; const cols = ['#2b2148', '#352650', '#2a2c50', '#3a2846'];
  while (fx < w) { const fw = 300 + R() * 220; x.fillStyle = cols[Math.floor(R() * 4)]; x.fillRect(fx, 120, fw, GY - 120);
    x.fillStyle = rgba('#000000', .25); x.fillRect(fx + fw - 10, 120, 10, GY - 120);
    for (let wy = 220; wy < GY - 600; wy += 260) for (let wx = fx + 40; wx < fx + fw - 120; wx += 150) {
      const lit = R() < .5, col = R() < .7 ? '#ffcf7a' : '#7fe6ff';
      x.fillStyle = lit ? col : '#171230'; x.fillRect(wx, wy, 90, 140); x.strokeStyle = '#0c0818'; x.lineWidth = 6; x.strokeRect(wx, wy, 90, 140);
      x.fillStyle = '#0c0818'; x.fillRect(wx + 43, wy, 4, 140);
      if (lit) { xe.fillStyle = rgba(col, .55); xe.fillRect(wx - 6, wy - 6, 102, 152); }
      for (let k = 0; k < 6; k++) { x.fillStyle = '#4a3a66'; x.fillRect(wx - 6, wy + 140 + k * 3, 102, 2); }
    }
    x.fillStyle = '#5a5a78'; x.fillRect(fx + 30, GY - 420, fw - 60, 420);
    for (let k = 0; k < 40; k++) { x.fillStyle = k % 2 ? '#4a4a66' : '#6a6a88'; x.fillRect(fx + 30, GY - 420 + k * 10.5, fw - 60, 5); }
    fx += fw + 10; }
  x.fillStyle = '#ff4fa8'; x.fillRect(980, 560, 22, 520); xe.fillStyle = rgba('#ff4fa8', .9); xe.fillRect(960, 540, 62, 560);
  x.save(); x.font = '700 64px "Barlow SC"'; x.textAlign = 'center'; xe.font = x.font; xe.textAlign = 'center';
  for (const [i, ch] of [...'KARAOKE'].entries()) { x.fillStyle = '#ffd0f0'; x.fillText(ch, 1100, 640 + i * 66); xe.fillStyle = '#ff4fd0'; xe.fillText(ch, 1100, 640 + i * 66); } x.restore();
  x.strokeStyle = '#ff4fd0'; x.lineWidth = 5; x.strokeRect(1056, 580, 88, 480); xe.strokeStyle = '#ff4fd0'; xe.lineWidth = 14; xe.strokeRect(1056, 580, 88, 480);
  for (let k = 0; k < 5; k++) { const ax = 120 + k * 330, ay = 700 + (k % 2) * 300; x.fillStyle = '#7a7c98'; x.fillRect(ax, ay, 130, 90); x.fillStyle = '#4a4c66'; for (let j = 0; j < 6; j++) x.fillRect(ax + 10, ay + 12 + j * 12, 110, 5); }
  x.strokeStyle = '#0a0614'; x.lineWidth = 3; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(0, 160 + k * 40); x.quadraticCurveTo(w / 2, 300 + k * 50, w, 150 + k * 30); x.stroke(); }
  vgrad(x, 0, GY, w, h - GY, [[0, '#1a1430'], [1, '#0c0818']]);
  x.save(); x.translate(0, GY * 2); x.scale(1, -1); x.globalAlpha = .22; x.filter = 'blur(6px)'; x.drawImage(c, 0, 0, w, GY, 0, 0, w, GY); x.restore();
  xe.save(); xe.translate(0, GY * 2); xe.scale(1, -1); xe.globalAlpha = .3; xe.filter = 'blur(8px)'; xe.drawImage(ce, 0, 0, w, GY, 0, 0, w, GY); xe.restore();
  A.side = [c, ce, GY];
}

// ═════════════ pseudo-3D alley (ngõ) ═════════════
const SIGNS = [['KARAOKE', '#ff4fd0'], ['PHỞ', '#ffb238'], ['SỬA XE', '#4fe6ff'], ['CẮT TÓC', '#ff6b6b'], ['TẠP HOÁ', '#9dff6a'], ['CƠM', '#ffd36a'], ['BI-A', '#b98aff']];
const FAC = ['#2a2048', '#33264f', '#3a2a44', '#24304e', '#2e2240'];
// o: { travel, seed, vx, vy, end (Z of dead-end wall), lampA }
function alley(o) {
  const f = 760, vx = o.vx ?? 540, vy = o.vy ?? 900, GY = 260, TOP = -1700, XW = 300, D = 260, seed = o.seed || 0, tr = o.travel || 0;
  const P = (X, Y, z) => [vx + X * f / z, vy + Y * f / z];
  vgrad(g, 0, 0, W, H, [[0, '#0a0824'], [clamp((vy - 400) / H, .01, .97), '#2a1650'], [clamp(vy / H, .02, .98), '#5a2470'], [1, '#120a20']]);
  airbrush(e, vx, vy - 200, 260, 180, '#7a3aff', .25);
  const zEnd = o.end != null ? o.end - tr : 1e9;
  g.fillStyle = '#16102a'; g.fillRect(0, Math.max(0, vy), W, H);
  const i0 = Math.floor(tr / D), slabs = [];
  for (let i = i0; i < i0 + 30; i++) { const z0 = i * D - tr, z1 = z0 + D; if (z1 < 30 || z0 > zEnd) continue; slabs.push([i, Math.max(30, z0), Math.min(z1, zEnd)]); }
  slabs.reverse();
  const fog = z => clamp(z / 7000, 0, .75);
  if (o.end != null && zEnd > 30) {
    const z = zEnd, [ax, ay] = P(-XW, TOP, z), [bx, by] = P(XW, GY, z), fz = fog(z);
    g.fillStyle = mix('#3a2c4a', '#140c26', fz); g.fillRect(ax, ay, bx - ax, by - ay);
    for (let k = 0; k < 30; k++) { const yy = P(0, GY - k * 60, z)[1]; g.fillStyle = rgba('#000000', .12); g.fillRect(ax, yy, bx - ax, 2); }
    const [sx0, sy0] = P(-220, -320, z), [sx1, sy1] = P(220, GY, z);
    g.fillStyle = mix('#6a6a88', '#140c26', fz); g.fillRect(sx0, sy0, sx1 - sx0, sy1 - sy0);
    for (let k = 0; k < 34; k++) { const yy = lerp(sy0, sy1, k / 34); g.fillStyle = mix(k % 2 ? '#4a4a66' : '#8a8aa8', '#140c26', fz); g.fillRect(sx0, yy, sx1 - sx0, (sy1 - sy0) / 68); }
    const [bx0, by0] = P(-200, -560, z), [bx1, by1] = P(200, -400, z);
    g.fillStyle = '#e8e0c8'; g.fillRect(bx0, by0, bx1 - bx0, by1 - by0); g.strokeStyle = '#2a1a10'; g.lineWidth = 3; g.strokeRect(bx0, by0, bx1 - bx0, by1 - by0);
    g.save(); g.font = `700 ${(by1 - by0) * .7}px "Barlow SC"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#b8241c'; g.fillText('SỬA XE', (bx0 + bx1) / 2, (by0 + by1) / 2 + 2); g.restore();
    const [lx, ly] = P(0, -700, z), la = o.lampA ?? 1, k = f / z;
    g.fillStyle = '#ffe8b0'; g.beginPath(); g.arc(lx, ly, Math.max(3, 18 * k * .1), 0, TAU); g.fill();
    airbrush(e, lx, ly, 260 * k * .35, 200 * k * .35, '#ffb060', .9 * la); airbrush(g, lx, ly + 120 * k * .3, 300 * k * .3, 400 * k * .3, '#ffcc80', .16 * la);
  }
  for (const [i, z0, z1] of slabs) {
    for (const s of [-1, 1]) {
      const h = hash(i * 7.3 + s * 3.1 + seed), fz = fog((z0 + z1) / 2);
      const [x0, y0] = P(s * XW, TOP, z0), [x1, y1] = P(s * XW, TOP, z1), [x2, y2] = P(s * XW, GY, z1), [x3, y3] = P(s * XW, GY, z0);
      g.fillStyle = mix(FAC[Math.floor(h * 5)], '#140c26', fz);
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath(); g.fill();
      g.strokeStyle = rgba('#0a0614', .8); g.lineWidth = 2; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      for (let r = 0; r < 3; r++) {
        const hy = hash(i * 13.1 + s * 5 + r * 1.7 + seed), Y0 = -560 - r * 380, Y1 = Y0 + 220, za = z0 + (z1 - z0) * .25, zb = z0 + (z1 - z0) * .75;
        if (zb - za < 10) continue;
        const q = [P(s * XW, Y0, za), P(s * XW, Y0, zb), P(s * XW, Y1, zb), P(s * XW, Y1, za)];
        const lit = hy < .45, col = hy < .3 ? '#ffcf7a' : '#7fe6ff';
        g.fillStyle = lit ? mix(col, '#140c26', fz * .6) : mix('#120c24', '#140c26', fz);
        g.beginPath(); q.forEach((p, k) => g[k ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.fill();
        if (lit) { e.fillStyle = rgba(col, .5 * (1 - fz)); e.beginPath(); q.forEach((p, k) => e[k ? 'lineTo' : 'moveTo'](p[0], p[1])); e.closePath(); e.fill(); }
      }
      if (h > .5) { const q = [P(s * XW, -160, z0 + 20), P(s * XW, -160, z1 - 20), P(s * XW, GY, z1 - 20), P(s * XW, GY, z0 + 20)]; g.fillStyle = mix('#5a5a78', '#140c26', fz); g.beginPath(); q.forEach((p, k) => g[k ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.fill(); }
    }
  }
  for (const [i, z0, z1] of slabs) {
    const zc = (z0 + z1) / 2; if (zc < 60) continue;
    for (const s of [-1, 1]) {
      const h = hash(i * 3.7 + s * 11.3 + seed + 5); if (h > .42) continue;
      const [nm, col] = SIGNS[Math.floor(hash(i * 1.9 + s + seed) * SIGNS.length)], fz = fog(zc);
      const [ax, ay] = P(s * XW, -1000, zc), [bx, by] = P(s * (XW - 110), -260, zc), x0 = Math.min(ax, bx), w = Math.abs(bx - ax), hh = by - ay;
      g.fillStyle = mix('#140c26', '#0a0614', fz); g.fillRect(x0, ay, w, hh); g.strokeStyle = mix(col, '#140c26', fz); g.lineWidth = Math.max(1, w * .06); g.strokeRect(x0, ay, w, hh);
      const chars = [...nm.replace(' ', '')], fs = Math.min(w * .62, hh / chars.length * .9);
      g.save(); g.font = `700 ${fs}px "Barlow SC"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = mix(mix(col, '#ffffff', .5), '#140c26', fz);
      chars.forEach((ch, k) => g.fillText(ch, x0 + w / 2, ay + hh * (k + .5) / chars.length));
      g.restore();
      e.save(); e.globalAlpha = 1 - fz; e.strokeStyle = col; e.lineWidth = Math.max(2, w * .14); e.strokeRect(x0, ay, w, hh); e.font = `700 ${fs}px "Barlow SC"`; e.textAlign = 'center'; e.textBaseline = 'middle'; e.fillStyle = col; chars.forEach((ch, k) => e.fillText(ch, x0 + w / 2, ay + hh * (k + .5) / chars.length)); e.restore();
      const [gx, gy] = P(s * (XW - 55), GY, zc); g.fillStyle = rgba(col, .18 * (1 - fz)); g.fillRect(gx - w * .3, gy, w * .6, hh * .8);
      e.fillStyle = rgba(col, .12 * (1 - fz)); e.fillRect(gx - w * .3, gy, w * .6, hh * .8);
    }
    if (hash(i * 5.1 + seed) < .5) {
      g.strokeStyle = '#06040c'; g.lineWidth = Math.max(1, 6 * f / zc * .2);
      for (let k = 0; k < 2; k++) { const [a1, a2] = P(-XW, -1500 + k * 60, zc), [b1, b2] = P(XW, -1460 + k * 50, zc), [m1, m2] = P(0, -1240 + k * 40, zc); g.beginPath(); g.moveTo(a1, a2); g.quadraticCurveTo(m1, m2 * 2 - (a2 + b2) / 2, b1, b2); g.stroke(); }
    }
  }
  for (let k = 0; k < 14; k++) { const yy = vy + (H - vy) * Math.pow(k / 14, 1.8); g.fillStyle = rgba('#8a7ab8', .05); g.fillRect(0, yy, W, 2 + k * .4); }
  return P;
}

// ═════════════ the wheels ═════════════
const WHEELS = [
  { cx: 540, cy: 670, r: 268, names: ['THÁM TỬ NHÍ', 'MA NỮ', 'CÔ CHỦ NHIỆM', 'CHÓ HÀNG XÓM', 'BÁC BẢO VỆ', 'NGƯỜI YÊU CŨ'], win: 0, t1: T.stop1, turns: 5, q: 'AI SẼ TRUY ĐUỔI BẠN?', qy: 282, neon: '#ff4fd0' },
  { cx: 540, cy: 1420, r: 268, names: ['MẸ', 'BẠN THÂN', 'TRƯỜNG CON', 'ANH SHIPPER', 'BÀ NỘI', 'MÈO NHÀ'], win: 2, t1: T.stop2, turns: 7, q: 'AI SẼ BẢO VỆ BẠN?', qy: 1030, neon: '#4fe6ff' },
];
const SEGC = ['#ff4fa8', '#2fbfd0', '#8a5cff', '#ffb238', '#ff6b6b', '#38c07a'];
const SEG = TAU / 6;
function wheelAngle(w, t) {
  const end = -Math.PI / 2 - (w.win + .5) * SEG + TAU * 10, D = TAU * w.turns;
  if (t < T.spin) return end - D;
  if (t < w.t1) { const u = (t - T.spin) / (w.t1 - T.spin); return end - D * Math.pow(1 - u, 3); }
  const k = t - w.t1; return end - .05 * Math.exp(-k * 7) * Math.sin(k * 26);
}
function drawWheel(w, t, idx) {
  const th = wheelAngle(w, t), { cx, cy, r } = w, spinning = t > T.spin && t < w.t1;
  const vel = Math.abs(wheelAngle(w, t + 1 / 48) - wheelAngle(w, t - 1 / 48)) * 24;
  airbrush(g, cx, cy + 30, r * 1.15, r * 1.12, '#000000', .45);
  const ring = new Path2D(); ring.arc(cx, cy, r + 34, 0, TAU); ring.arc(cx, cy, r, 0, TAU, true);
  cel(g, ring, { f: '#d9dff0', s: '#6a7094', so: [10, 10], h: '#ffffff', ho: [-6, -6], l: '#1a1830', lw: 4 });
  const ghosts = vel > 3 ? 3 : 1;
  for (let gk = ghosts - 1; gk >= 0; gk--) {
    const a0 = th - gk * vel / 24 / 3 * .5;
    g.save(); g.globalAlpha = gk ? .35 : 1;
    for (let i = 0; i < 6; i++) {
      const s0 = a0 + i * SEG, s1 = s0 + SEG, win = t >= w.t1 && i === w.win;
      const P2 = new Path2D(); P2.moveTo(cx, cy); P2.arc(cx, cy, r, s0, s1); P2.closePath();
      const flash = win && t < w.t1 + .6 ? (Math.floor((t - w.t1) * 12) % 2 ? 1 : 0) : 0;
      cel(g, P2, { f: flash ? '#fff6c0' : SEGC[i], s: mix(SEGC[i], '#1a0a30', .35), sh: [[[cx, cy], [cx + Math.cos(s0 + SEG * .6) * r, cy + Math.sin(s0 + SEG * .6) * r], [cx + Math.cos(s1) * r, cy + Math.sin(s1) * r]]], l: '#1a0a2a', lw: 4 });
      if (!gk) {
        g.save(); g.translate(cx, cy); g.rotate(s0 + SEG / 2);
        g.font = `700 ${w.names[i].length > 9 ? 27 : 31}px "Barlow SC"`; g.textAlign = 'right'; g.textBaseline = 'middle'; g.lineJoin = 'round';
        g.strokeStyle = '#1a0a2a'; g.lineWidth = 7; g.strokeText(w.names[i], r - 26, 0); g.fillStyle = '#fff6d8'; g.fillText(w.names[i], r - 26, 0);
        g.restore();
      }
    }
    g.restore();
  }
  for (let k = 0; k < 24; k++) {
    const a = k / 24 * TAU, bx = cx + Math.cos(a) * (r + 17), by = cy + Math.sin(a) * (r + 17);
    const on = spinning ? ((k + Math.floor(t * 16)) % 3 === 0) : t >= w.t1 ? (Math.floor((t - w.t1) * 8) % 2 === 0 || t > w.t1 + 1.5) : (k % 2 === 0);
    const col = k % 2 ? '#ffd36a' : w.neon;
    g.fillStyle = on ? mix(col, '#ffffff', .6) : '#3a3050'; g.beginPath(); g.arc(bx, by, 7, 0, TAU); g.fill();
    if (on) airbrush(e, bx, by, 26, 26, col, .9);
  }
  const hub = new Path2D(); hub.arc(cx, cy, 46, 0, TAU);
  cel(g, hub, { f: '#f0bd3c', s: '#a87418', so: [6, 6], h: '#fff2a8', ho: [-5, -5], l: '#4a2c08', lw: 4 });
  // pointer flicks back each time a segment edge passes it
  const tickPh = (((th + Math.PI / 2) / SEG) % 1 + 1) % 1, flick = spinning ? -(1 - tickPh) * .4 * Math.min(1, vel / 6) : 0;
  g.save(); g.translate(cx, cy - r - 30); g.rotate(flick);
  cel(g, [[-30, -40], [30, -40], [0, 34, 1]], { f: '#ff3a4a', s: '#a81830', so: [5, 0], h: '#ff9aa0', l: '#2a0610', lw: 4 });
  const pin = new Path2D(); pin.arc(0, -24, 9, 0, TAU); cel(g, pin, { f: '#fff2a8', l: '#2a0610', lw: 3 });
  g.restore();
  if (t >= w.t1) {
    const u = backOut(q12(t - w.t1) / .33), mr = 136 * u;
    if (mr > 1) {
      const M = new Path2D(); M.arc(cx, cy, mr, 0, TAU);
      g.save(); g.fillStyle = idx === 0 ? '#3a1450' : '#0e3a50'; g.fill(M); g.clip(M);
      for (let k = 0; k < 16; k++) { g.fillStyle = rgba(w.neon, .18); g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, mr, k * TAU / 16, k * TAU / 16 + TAU / 32); g.fill(); }
      const s = mr / 136 * .95; LWK.k = lwFor(s);
      g.translate(cx, cy + 20 * s); g.scale(s, s);
      if (idx === 0) headKid(g, PAL.day, { view: 'q', E: { mouth: 'smileopen', brow: [7, -3, 1], lid: .25 } });
      else { g.translate(0, -10); headTC(g, PAL.day, { view: 'front', mouth: 'smirk' }); }
      LWK.k = 1; g.restore();
      g.strokeStyle = '#f0bd3c'; g.lineWidth = 12; g.stroke(M); g.strokeStyle = '#4a2c08'; g.lineWidth = 3; g.stroke(M);
      e.save(); e.strokeStyle = w.neon; e.lineWidth = 22 * u; e.stroke(M); e.restore();
    }
    if (t > w.t1 + .2) {
      const a = Math.floor(clamp((t - w.t1 - .2) * 12, 0, 4)) % 2 === 1 && t < w.t1 + .5 ? .3 : 1;
      const ry = cy + 196;
      g.save(); g.globalAlpha = a; const RB = new Path2D(); RB.moveTo(cx - 320, ry - 52); RB.lineTo(cx + 320, ry - 52); RB.lineTo(cx + 290, ry + 44); RB.lineTo(cx - 290, ry + 44); RB.closePath();
      g.fillStyle = '#12061e'; g.fill(RB); g.strokeStyle = w.neon; g.lineWidth = 5; g.stroke(RB); g.restore();
      e.save(); e.globalAlpha = a * .7; e.strokeStyle = w.neon; e.lineWidth = 12; e.stroke(new Path2D('M' + (cx - 320) + ' ' + (ry - 52) + 'L' + (cx + 320) + ' ' + (ry - 52) + 'L' + (cx + 290) + ' ' + (ry + 44) + 'L' + (cx - 290) + ' ' + (ry + 44) + 'Z')); e.restore();
      chrome(g, e, w.names[w.win], cx, ry + 24, 72, { a, neon: w.neon, sweep: clamp((t - w.t1 - .4) / .6) });
    }
  }
}
function shotWheel(t) {
  g.drawImage(A.sky[0], 0, 0); e.drawImage(A.sky[1], 0, 0);
  const z = 1 + .04 * sm(0, 10, t);
  g.save(); e.save();
  for (const c of [g, e]) { c.translate(540, 960); c.scale(z, z); c.translate(-540, -960); }
  if (t >= T.title) { const on = q12(t - T.title), a = on < .34 ? (Math.floor(on * 12) % 2 ? 1 : .25) : 1; chrome(g, e, 'TẬP NÀY…', 540, 168, 112, { a, sweep: clamp((t - T.title - .4) / .7) }); }
  if (t >= T.q) for (const [i, w] of WHEELS.entries()) { const a = sm(T.q + i * .15, T.q + i * .15 + .25, t); label(g, w.q, 540, w.qy, 58, i ? '#bff6ff' : '#fff0a0', { a }); }
  WHEELS.forEach((w, i) => drawWheel(w, t, i));
  g.restore(); e.restore();
  for (const w of WHEELS) if (t >= w.t1 && t < w.t1 + 2 / 24) { g.fillStyle = rgba('#ffffff', .55); g.fillRect(0, 0, W, H); }
}

// ═════════════ shots ═════════════
function shotRun(t) {   // POV running through the alley
  const lt = t - T.chase, ph = q12(lt) * 2.2, bob = Math.sin(lt * TAU * 2.2) * 14, roll = Math.sin(lt * TAU * 1.1) * .015;
  g.save(); e.save();
  for (const c of [g, e]) { c.translate(540, 960); c.rotate(roll); c.translate(-540, -960 + bob); }
  alley({ travel: 900 * lt + 200, seed: 1, vy: 880 + bob * .3 });
  g.restore(); e.restore();
  const R = rng(300 + Math.floor(lt * 24));
  g.save(); for (let k = 0; k < 26; k++) { const a = R() * TAU, r0 = 420 + R() * 200; g.strokeStyle = rgba('#ffffff', .12 + R() * .12); g.lineWidth = 2 + R() * 4; g.beginPath(); g.moveTo(540 + Math.cos(a) * r0, 880 + Math.sin(a) * r0); g.lineTo(540 + Math.cos(a) * 1600, 880 + Math.sin(a) * 1600); g.stroke(); } g.restore();
  LWK.k = 1.2; charLayer(c => povArms(c, PAL.night, W, H, ph)); LWK.k = 1;
}
function shotLook(t) {   // look back: the kid detective chasing
  const lt = t - T.look, bob = Math.sin(lt * TAU * 2.2) * 10;
  alley({ travel: 400 - 700 * lt, seed: 7, vy: 820 + bob * .3 });
  const s = 2.2, ph = q12(lt) * 2.2;
  const talk = speaking('tt1', t), fl = Math.floor(t * 8) % 4;
  const E = { mouth: talk ? ['shout', 'oh', 'shout', 'set'][fl] : 'set', brow: [10, -4, 1], open: 1, lid: .1 };
  const near = sm(T.look, T.eye, t) * .12;
  LWK.k = lwFor(s);
  const bands = [0, 1].map(k => ({ x: ((lt * 900 + k * 700) % 1600) - 300, w: 120, c: k ? '#ff4fd0' : '#4fe6ff', a: .32, ang: .35 }));
  charLayer(c => { c.translate(630, 800 + bob); c.scale(s * (1 + near), s * (1 + near)); kidRunBust(c, e, PAL.night, { ph, E, rim: [3, 4] }); }, { bands });
  LWK.k = 1;
}
function shotEye(t) {   // extreme close-up: the eye behind the magnifier
  const lt = t - T.eye, z = 1 + .12 * eo3(lt / .5);
  g.fillStyle = '#2a0e4a'; g.fillRect(0, 0, W, H);
  const R = rng(900 + Math.floor(lt * 12));
  for (let k = 0; k < 70; k++) { const a = R() * TAU, w = .01 + R() * .03; g.fillStyle = rgba(k % 3 ? '#ffffff' : '#ff6fd0', .25 + R() * .4); g.beginPath(); g.moveTo(540 + Math.cos(a) * 520, 960 + Math.sin(a) * 520); g.lineTo(540 + Math.cos(a - w) * 1800, 960 + Math.sin(a - w) * 1800); g.lineTo(540 + Math.cos(a + w) * 1800, 960 + Math.sin(a + w) * 1800); g.fill(); }
  const P = PAL.night, S = P.skinK;
  g.save(); g.translate(540, 960); g.scale(z, z);
  const r = 430, L = new Path2D(); L.arc(0, 0, r, 0, TAU);
  g.save(); g.clip(L); g.fillStyle = S.f; g.fillRect(-r, -r, r * 2, r * 2); g.fillStyle = S.s; g.fillRect(-r, -r, r * 2, 120);
  LWK.k = .5; g.scale(7, 7);
  const look = lt < .3 ? [.3, 0] : [0, 0];
  eye(g, { ...P, skin: S, lash: P.hairK.s, hair: P.hairK }, 0, 6, 46, 44, 1, 1, { open: 1.05, lid: .15, brow: [9, -4, 1], male: true, look, iris: 1.05 });
  brow(g, { lash: P.hairK.s, hair: P.hairK }, -10, -30, 30, -34, [8, -4, 1]);
  g.restore();
  g.fillStyle = rgba('#ffffff', .35); g.beginPath(); g.ellipse(-170, -200, 150, 50, -.6, 0, TAU); g.fill();
  LWK.k = 1;
  magnifier(g, null, P, 0, 0, r, Math.PI * .3, { glow: 0 });
  g.restore();
  if (lt > .35 && lt < .9) star(540 + 120 * z, 960 - 70 * z, 1.6, '#bfe8ff', Math.sin((lt - .35) / .55 * Math.PI));
}
function shotDead(t) {   // POV: corner → dead end, brake, look around
  const lt = t - T.dead, sp = 1 - sm(0, .55, lt);
  const tr = 300 + 900 * Math.min(lt, .55) * (1 - Math.min(lt, .55) / 1.1);
  const pan = (sm(.9, 1.15, lt) - sm(1.35, 1.6, lt) * 2 + sm(1.75, 2.0, lt)) * 180, bob = Math.sin(lt * TAU * 2.2) * 12 * sp + Math.sin(lt * TAU * .9) * 6;
  const [sx, sy] = shake(t, T.dead + .45, 30);
  const dark = sm(T.sil, T.land - .1, t);
  alley({ travel: tr, seed: 21, end: 1500, vx: 540 - pan + sx, vy: 880 + bob + sy, lampA: 1 - dark * .6 });
  if (lt < .5) { LWK.k = 1.2; charLayer(c => povArms(c, PAL.night, W, H, q12(lt) * 2.2)); LWK.k = 1; }
  if (t > T.land - .35) { const u = (t - (T.land - .35)) / .35; g.fillStyle = rgba('#05020c', .55 * u); g.fillRect(0, 0, W, H * u); }
  if (dark > 0) { g.fillStyle = rgba('#05020c', dark * .35); g.fillRect(0, 0, W, H); }
}
function shotLand(t) {   // signature: shoes land, tilt up from shoes to cap; backlit → neon on
  const lt = t - T.land, drop = 1 - eo3(lt / .12), tilt = sm(.6, 2.3, lt);
  const [sx, sy] = shake(t, T.land + .12, 50, .5);
  const zc = 90, f = 760, vy = lerp(-420, 1340, tilt) + sy, vx = 540 + sx;
  const neonOn = t < T.neon ? 0 : t < T.neon + .34 ? (Math.floor((t - T.neon) * 12) % 2) : 1;
  alley({ travel: 300 + 900 * .3, seed: 21, end: 1500, vx, vy, lampA: 1 });
  if (neonOn) { airbrush(e, 1040, vy - 900, 260, 700, '#ff4fd0', .7); airbrush(g, 1000, vy - 900, 300, 800, '#ff4fd0', .12); }
  const s = .214 * f / zc, feetY = vy + 260 * f / zc - drop * 1400;
  const P = neonOn ? PAL.neon : PAL.backlit;
  g.fillStyle = rgba('#05020c', .5); g.beginPath(); g.ellipse(vx, feetY + 30, 340, 70, 0, 0, TAU); g.fill();
  LWK.k = lwFor(s);
  charLayer(c => { c.translate(vx, feetY - 1612 * s); c.scale(s, s); tcFront(c, P, { rim: neonOn ? [-4, 3] : [0, 6], mouth: 'closed', breath: Math.sin(lt * 2) * .5 }); });
  LWK.k = 1;
  if (lt > .1 && lt < .9) { const u = (lt - .1) / .8, R = rng(77); for (let k = 0; k < 18; k++) { const a = Math.PI + R() * Math.PI, d = 120 + 520 * eo3(u) * (.5 + R() * .5); g.fillStyle = rgba('#b8a8d8', .5 * (1 - u)); g.beginPath(); g.arc(vx + Math.cos(a) * d * 1.6, feetY - 10 + Math.sin(a) * d * .35, 40 + R() * 60 * u, 0, TAU); g.fill(); } }
  if (lt >= .12 && lt < .12 + 2 / 24) { g.globalCompositeOperation = 'difference'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  const toScr = (x, y) => [vx + x * s, feetY - 1612 * s + y * s];
  if (t > T.chainG && t < T.chainG + .5) { const [x, y] = toScr(20, 270); star(x, y, 1.2, '#ffe08a', Math.sin((t - T.chainG) / .5 * Math.PI)); }
  if (t > T.glassG && t < T.glassG + .5) { const [x, y] = toScr(-36, 24); star(x, y, 1.6, '#bfe8ff', Math.sin((t - T.glassG) / .5 * Math.PI)); }
}
function shotTwo(t) {   // locked side two-shot: kid skids in, protector blocks, kid flees
  const lt = t - T.two, pan = sm(T.flee, T.flee + .9, t) * -160;
  const [c, ce, GY] = A.side, ox = -260 + pan * .5;
  g.drawImage(c, ox, 0); e.drawImage(ce, ox, 0);
  const tcX = 800 + pan, tcS = .95, hipY = GY - 842 * tcS;
  const ks = 1.32, kGround = GY - 6;
  let kx, pose, flip = false, ph = 0, E, noHat = false;
  if (t < T.skid) { kx = lerp(-200, 280, (t - T.two) / (T.skid - T.two)); pose = 'run'; ph = q12(lt) * 2.4; E = { mouth: 'shout', brow: [10, -4, 1] }; }
  else if (t < T.gulp) { kx = 280 + 90 * eo3((t - T.skid) / .45); pose = t < T.skid + .9 ? 'skid' : 'gulp'; E = { mouth: 'oh', open: 1.15, lid: -.2, brow: [-8, -6, 4], sweat: t > T.skid + .6, iris: .8 }; }
  else if (t < T.flee) { kx = 370; pose = 'gulp'; E = { mouth: speaking('tt3', t) ? ['oh', 'talk', 'oh', 'closed'][Math.floor(t * 8) % 4] : 'gulp', open: .9, brow: [-8, -6, 4], sweat: true }; }
  else { kx = 370 - 900 * eo3((t - T.flee) / 1.0); pose = 'run'; flip = true; ph = q12(t - T.flee) * 2.6; noHat = true; E = { mouth: speaking('tt3', t) ? ['oh', 'talk'][Math.floor(t * 8) % 2] : 'oh', open: 1.1, brow: [-8, -6, 4], sweat: true }; }
  kx += pan;
  const legH = 226;
  charLayer(cx => {
    cx.save(); cx.translate(tcX, hipY); cx.scale(-tcS, tcS); LWK.k = lwFor(tcS);
    const talk = speaking('tc1', t), arm = sm(T.two + .05, T.two + .3, q12(t)) * (1 - sm(T.flee + .5, T.flee + .9, t));
    tcSide(cx, PAL.night, { armOut: arm, mouth: talk ? ['talk', 'closed', 'oh', 'talk'][Math.floor(t * 8) % 4] : 'closed', rim: [-3, 2] });
    cx.restore();
    LWK.k = lwFor(ks);
    cx.save(); cx.translate(kx, kGround - legH * ks); cx.scale(flip ? -ks : ks, ks);
    kidSide(cx, e, PAL.night, { pose, ph, E, noHat, glass: !flip, rim: [3, 2] });
    cx.restore();
    if (t >= T.flee) {
      const u = clamp((t - T.flee) / (T.hat - T.flee)), hx = 380 + pan + 60 * u, hy = lerp(kGround - 640, kGround - 60, u * u) - Math.sin(u * Math.PI) * 140;
      cx.save(); cx.translate(hx, hy); cx.rotate(u * 2.5); cx.scale(ks * .9, ks * .9); deerHat(cx, PAL.night, 'side'); cx.restore();
    }
  });
  LWK.k = 1;
  if (t > T.skid && t < T.skid + .8) { const u = (t - T.skid) / .8, R = rng(41); for (let k = 0; k < 12; k++) { g.fillStyle = rgba('#a898c8', .45 * (1 - u)); g.beginPath(); g.arc(kx + 120 - R() * 260 * u, kGround - 20 - R() * 60, 30 + 50 * u * R(), 0, TAU); g.fill(); } }
  if (t > T.flee && t < T.flee + 1.2) { const u = (t - T.flee) / 1.2, R = rng(43); for (let k = 0; k < 14; k++) { g.fillStyle = rgba('#a898c8', .5 * (1 - u)); g.beginPath(); g.arc(370 + pan - R() * 500 * u, kGround - 30 - R() * 80, 40 + 70 * u * R(), 0, TAU); g.fill(); } }
}
function shotBust(t, frozen = false) {   // POV: thumbs up, lowers the shades, wink
  const P = frozen ? PAL.sepia : PAL.neon;
  alley({ travel: 300 + 900 * .3, seed: 21, end: 1500, vx: 540, vy: 1500, lampA: 1 });
  airbrush(e, 1040, 600, 260, 700, '#ff4fd0', .6);
  const s = 2.25, push = 1 + .05 * sm(T.bust, T.freeze, t);
  const talk = speaking('tc2', t);
  const th = t < T.thumb ? 0 : Math.min(1, Math.floor((t - T.thumb) * 8 + 1) / 3), low = t < T.lower ? 0 : Math.min(1, Math.floor((t - T.lower) * 8 + 1) / 3);
  LWK.k = lwFor(s * push);
  charLayer(c => { c.translate(560, 470); c.scale(s * push, s * push); tcThumb(c, P, { thumb: th, mouth: talk ? ['talk', 'closed', 'oh', 'talk'][Math.floor(t * 8) % 4] : 'smirk', rim: [-4, 3], lower: low, wink: t > T.lower + .5, reflect: '#ff4fd0' }); });
  LWK.k = 1;
  if (!frozen && t > T.thumb + .4 && t < T.thumb + .9) star(560 + 20 * s * push, 470 + 282 * s * push, 1.0, '#ffe08a', Math.sin((t - T.thumb - .4) / .5 * Math.PI));
  if (!frozen && t > T.glint && t < T.glint + .45) star(560 + 50 * s * push, 470 + 50 * s * push, 1.4, '#ffffff', Math.sin((t - T.glint) / .45 * Math.PI));
}
function shotFreeze(t) {
  shotBust(T.sil2 - .05, true);
  g.fillStyle = rgba('#ffcf8a', .18); g.fillRect(0, 0, W, H);
  const lt = t - T.freeze;
  g.fillStyle = rgba('#140a20', .72); g.fillRect(0, 1340, W, 330);
  if (lt > .1) { const on = q12(lt - .1), a = on < .34 ? (Math.floor(on * 12) % 2 ? 1 : .25) : 1; chrome(g, e, 'CÒN TIẾP…', 540, 1480, 120, { a, neon: '#ff8a1e', ink: .12, glow: .2, stops: [[0, '#fff6d8'], [.44, '#ffd860'], [.5, '#ffffff'], [.54, '#8a3a10'], [.75, '#e0661c'], [1, '#ffb040']], sweep: clamp((lt - .5) / .8) }); }
  if (lt > .6) {
    label(g, 'Tập sau quay tiếp!', 600, 1590, 54, '#fff0a0', { a: sm(.6, .9, lt) });
    const cx = 330, cy = 1590, r = 38, a0 = lt * 5;
    for (let i = 0; i < 6; i++) { g.fillStyle = SEGC[i]; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, a0 + i * SEG, a0 + (i + 1) * SEG); g.closePath(); g.fill(); }
    g.strokeStyle = '#1a0a2a'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
  }
}

const SHOTS = [[0, T.chase, shotWheel], [T.chase, T.look, shotRun], [T.look, T.eye, shotLook], [T.eye, T.dead, shotEye], [T.dead, T.land, shotDead],
  [T.land, T.two, shotLand], [T.two, T.bust, shotTwo], [T.bust, T.freeze, shotBust], [T.freeze, T.end + 1, shotFreeze]];

// ——— subtitles (on the tape, composited inside the CRT pass) ———
function hud(c, t) {
  c.clearRect(0, 0, W, H);
  const v = SPANS.find(s => t >= s.a && t < s.b); if (!v || t >= T.freeze) return;
  const y = H - 250, isC = v.who === 'C', tag = isC ? 'TRƯỜNG CON' : 'THÁM TỬ NHÍ', col = isC ? '#bff6ff' : '#fff0a0';
  c.save(); c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.font = '700 30px "Barlow SC"'; const tw0 = c.measureText(tag).width + 34;
  c.fillStyle = rgba('#07121a', .8); c.beginPath(); c.roundRect(540 - tw0 / 2, y - 92, tw0, 44, 8); c.fill(); c.strokeStyle = col; c.lineWidth = 2.5; c.stroke();
  c.fillStyle = col; c.textAlign = 'center'; c.fillText(tag, 540, y - 69);
  c.font = '600 56px "Barlow SC"'; c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 10; c.shadowOffsetY = 3;
  c.strokeStyle = '#120a1e'; c.lineWidth = 10; c.strokeText(v.text, 540, y); c.shadowColor = 'transparent'; c.fillStyle = col; c.fillText(v.text, 540, y);
  c.restore();
}

const RAW = { bloom: 0, halo: 0, soft: 0, flick: 0, lift: 0, contrast: 0, fade: 0, sat: 1, tint: [1, 1, 1], scan: 0, grille: 0, bleed: 1, rshift: 0, glow: 0, corner: 0, noiseA: 0, power: 1, track: 0, expo: 1 };
function render(t) {
  for (const x of [g, e]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; }
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
  const fr = Math.round(t * 24);
  const sh = SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
  sh[2](t);
  if (qs.get('nosub')) ov.clearRect(0, 0, W, H); else hud(ov, t);
  const over = {
    power: t < T.off ? Math.min(1, t / .6) : clamp(1 - (t - T.off) / .4),
    track: t >= T.track && t < T.chase + 2 / 24 ? 1 - (t - T.track) / .45 * .5 : 0,
  };
  if (t >= T.freeze) Object.assign(over, { sat: .55, tint: [1.04, .96, .86], fade: .08 });
  post.render(sc, gc, fr, ovc, qs.get('raw') ? RAW : over);
}

// ——— on-screen texts for readcheck ———
window.TEXTS = t => {
  const out = [];
  if (t >= T.title + .34 && t < T.chase) out.push({ id: 'title', text: 'TẬP NÀY…', x0: 300, y0: 80, x1: 780, y1: 200 });
  if (t >= T.q + .4 && t < T.chase) { out.push({ id: 'q1', text: WHEELS[0].q, x0: 200, y0: 270, x1: 880, y1: 330 }); out.push({ id: 'q2', text: WHEELS[1].q, x0: 240, y0: 1010, x1: 840, y1: 1070 }); }
  for (const [i, w] of WHEELS.entries()) {
    if (t < w.t1 && t >= T.q) out.push({ id: 'seg' + i, text: w.names.join(' '), x0: w.cx - w.r, y0: w.cy - w.r, x1: w.cx + w.r, y1: w.cy + w.r, pass: true });
    if (t >= w.t1 + .5 && t < T.chase) out.push({ id: 'name' + i, text: w.names[w.win], x0: 230, y0: w.cy + 144, x1: 850, y1: w.cy + 240 });
  }
  if (t >= T.freeze + .44 && t < T.off) out.push({ id: 'cont', text: 'CÒN TIẾP…', x0: 240, y0: 1380, x1: 840, y1: 1500 });
  if (t >= T.freeze + .9 && t < T.off) out.push({ id: 'next', text: 'Tập sau quay tiếp!', x0: 380, y0: 1560, x1: 820, y1: 1620 });
  return out;
};

// ——— sound events (mix.py) ———
function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  add('crton', 0.02); add('sting', T.title, { v: .6 });
  add('whoosh', T.spin - .05, { v: .9 });
  for (const [i, w] of WHEELS.entries()) {
    let prev = Math.floor((wheelAngle(w, T.spin) + Math.PI / 2) / SEG);
    for (let t = T.spin; t <= w.t1 + .3; t += 1 / 480) { const k = Math.floor((wheelAngle(w, t) + Math.PI / 2) / SEG); if (k !== prev) { add('tick', t, { v: .55, pan: i ? .25 : -.25 }); prev = k; } }
    add('ding', w.t1, { v: 1, pan: i ? .2 : -.2 }); add('pop', w.t1 + .05, { v: .8 });
  }
  add('tapenoise', T.track, { d: .4 });
  for (let t = T.chase; t < T.dead + .45; t += .227) if (t < T.eye || t >= T.dead) add('step', t, { v: .8 });
  add('breath', T.chase + .3, { d: 2.4 }); add('breath', T.dead + .7, { d: 1.6, v: 1.2 });
  for (let t = T.look; t < T.eye; t += .2) add('kstep', t, { v: .45 });
  add('sting', T.eye, { v: 1 }); add('glint', T.eye + .4, { v: .9 });
  add('whoosh', T.dead - .08, { v: .8 }); add('squeak', T.dead + .45, { v: 1 }); add('rattle', T.dead + .55, { v: .7 });
  add('whoosh', T.dead + .95, { v: .35 }); add('whoosh', T.dead + 1.4, { v: .35 }); add('whoosh', T.dead + 1.8, { v: .3 });
  add('fall', T.land - .3, { v: .4 }); add('land', T.land + .12, { v: 1.2 }); add('debris', T.land + .14, { v: .8 });
  add('buzz', T.neon, { d: .4, v: .7 }); add('hum', T.neon + .4, { d: T.two - T.neon - .4, v: .25 });
  add('glint', T.chainG, { v: .7 }); add('jingle', T.chainG - .05, { v: .7 }); add('glint', T.glassG, { v: 1 });
  for (let t = T.two; t < T.skid; t += .12) add('kstep', t, { v: .7 });
  add('skid', T.skid, { d: .5, v: 1 }); add('swish', T.two + .08, { v: .7 });
  add('gulp', T.gulp, { v: 1 });
  add('whoosh', T.flee, { v: 1 }); for (let t = T.flee + .1; t < T.flee + 1.0; t += .1) add('kstep', t, { v: .6 * (1 - (t - T.flee)) });
  add('hatpop', T.flee + .02, { v: .6 }); add('hatland', T.hat, { v: .6 });
  add('swish', T.thumb, { v: .7 }); add('glint', T.thumb + .45, { v: .6 }); add('jingle', T.thumb + .4, { v: .5 }); add('glint', T.glint, { v: 1 });
  add('freeze', T.freeze, { v: 1 }); add('sting', T.freeze + .1, { v: .7 }); add('crtoff', T.off, { v: .8 });
  for (const v of VO) add('voice', v.t, { id: v.id });
  return ev.sort((a, b) => a.t - b.t);
}
window.EV = events();
window.render = render; window.DUR = DUR; window.POST = post;
const TEST = qs.get('test');
if (TEST) { const shm = await import('./sheet.js'); window.render = t => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); e.fillStyle = '#000'; e.fillRect(0, 0, W, H); shm.sheet(g, e, TEST, t); post.render(sc, gc, 0, null, RAW); }; }
window.render(parseFloat(qs.get('t') ?? '6'));
window.READY = true;
