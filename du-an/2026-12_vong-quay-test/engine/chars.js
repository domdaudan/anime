// Nhân vật của phim: Trường Con (cao, gầy, mũ trắng, kính đen, ria mép, sơ mi trắng cộc tay, tay xăm, dây chuyền vàng,
// jeans xanh ống côn, giày tây) và Thám tử nhí (nhân vật riêng: mũ thám tử kẻ ô, áo khoác be, khăn vàng mù tạt, kính lúp).
// Đơn vị cục bộ giống head80: tâm hộp sọ (0,0), bán kính 80, cằm ~ +114 (Trường Con: +147 vì mặt dài).
import { cel, path, poly, line, mix, rgba, TAU, hex, LWK, ribbon, flutter } from './cel.js';
import { eye, eyeSide, brow, mouth, lock } from './head80.js';

const LW = 1.5, LS = LW * .78, LH = LW * 1.05, LP = LW * 1.25;

// ——— bảng màu chuẩn (ban ngày) → bộ màu theo ánh sáng (色指定) ———
const BASE = {
  skin: { f: '#f6caa6', s: '#d39274', h: '#ffe6d2', l: '#5a2e2e' },
  skinK: { f: '#ffd9c4', s: '#e2a395', h: '#fff1e8', l: '#5a2e2e' },
  blush: '#ff9a9a',
  hairTC: { f: '#2a2230', s: '#17121c', h: '#5e5070', l: '#0e0a12' },
  hairK: { f: '#4a3428', s: '#2c1d16', h: '#8a6650', l: '#22140e' },
  lash: '#1c0f26',
  cap: { f: '#f4f6fb', s: '#aeb8d2', h: '#ffffff', l: '#3c4668' },
  capUnder: { f: '#4f7a6a', s: '#33554a', l: '#1c3028' },
  shades: { f: '#191428', s: '#0c0a16', h: '#6a78b8', l: '#06050c' },
  shirt: { f: '#f2f5fb', s: '#a9b4d0', h: '#ffffff', l: '#3a4568' },
  jeans: { f: '#3e64b8', s: '#26407e', h: '#5f82cc', l: '#14234e' },
  shoe: { f: '#3b2318', s: '#20120c', h: '#b0806a', l: '#0e0705' },
  gold: { f: '#f0bd3c', s: '#a87418', h: '#fff2a8', l: '#5a3a08' },
  tattoo: '#24306e',
  // thám tử nhí
  deer: { f: '#8a5a3a', s: '#5e3a22', h: '#c08a62', l: '#2e1a0e' },
  check: '#5a3420',
  coat: { f: '#d8bf8e', s: '#a98a5e', h: '#f3e2bc', l: '#4e3a1e' },
  scarf: { f: '#e6a822', s: '#b07812', h: '#ffd970', l: '#5a3a06' },
  shorts: { f: '#6a4a3a', s: '#463026', h: '#94705c', l: '#221410' },
  sock: { f: '#f0f0f4', s: '#b4b6c8', l: '#40445e' },
  kshoe: { f: '#8e3324', s: '#5c1e14', h: '#d0705a', l: '#2a0c06' },
  lens: { f: '#bfe8ff', s: '#7ab8e0', h: '#ffffff', l: '#2a4a68' },
  rim: { f: '#d9a43a', s: '#946a1c', h: '#ffe9a0', l: '#4a3008' },
  handle: { f: '#5a3424', s: '#3a2016', h: '#8a5a44', l: '#1a0c06' },
  eye: { f: '#5a3a24', s: '#2e1c10', h: '#b58a5e', l: '#1a0e06' },
  white_eye: '#fbf8ff',
  mouth: '#9a3b4a',
  // "tôi" (tay góc nhìn thứ nhất)
  hoodie: { f: '#55607e', s: '#363e56', h: '#8a96b8', l: '#161a28' },
};
const mul = (c, m) => { const v = hex(c); return '#' + v.map((x, i) => Math.max(0, Math.min(255, Math.round(x * m[i]))).toString(16).padStart(2, '0')).join(''); };
const LIGHTS = {
  day: { lit: [1, 1, 1], shade: [1, 1, 1], line: [1, 1, 1] },
  night: { lit: [.8, .76, 1.0], shade: [.6, .54, .92], line: [.8, .7, 1.1] },
  neon: { lit: [.98, .78, .98], shade: [.62, .5, .9], line: [.8, .6, 1.0] },
  backlit: { lit: [.3, .22, .42], shade: [.2, .14, .3], line: [.32, .2, .44] },
  sepia: { lit: [1.0, .86, .66], shade: [.78, .6, .48], line: [.7, .5, .4] },
};
function palette(name) {
  const L = LIGHTS[name], out = {};
  for (const [k, v] of Object.entries(BASE)) {
    if (typeof v === 'string') { out[k] = mul(v, L.lit); continue; }
    out[k] = {}; for (const [kk, c] of Object.entries(v)) out[k][kk] = mul(c, kk === 's' ? L.shade : kk === 'l' ? L.line : L.lit);
  }
  return out;
}
export const PAL = Object.fromEntries(Object.keys(LIGHTS).map(k => [k, palette(k)]));
// da ban đêm chỉ định tay: sáng trung tính lạnh, bóng tím lạnh (nhân màu sẽ làm mặt hồng)
Object.assign(PAL.night.skin, { f: '#e2bca6', s: '#957aa8', h: '#fbe8e2' });
Object.assign(PAL.night.skinK, { f: '#ecc8bc', s: '#9b82b4', h: '#fff2f2' });
Object.assign(PAL.neon.skin, { f: '#ecbcb4', s: '#9a72aa', h: '#ffe6ea' });
Object.assign(PAL.neon.skinK, { f: '#f2c6c4', s: '#a07cb4', h: '#fff0f4' });
PAL.backlit.rimC = '#ffae5c'; PAL.night.rimC = '#ff6fd0'; PAL.neon.rimC = '#6ff4ff'; PAL.day.rimC = '#ffe9a0'; PAL.sepia.rimC = '#ffd9a0';

const LT = [-1, -.8];
const SO = (k, L = LT) => [L[0] * k, L[1] * k];
// "skin" helper: per character
const sk = (P, kid) => kid ? P.skinK : P.skin;

// ——— Tattoo: patterns of curls and scales clipped to a limb path (dark indigo, like ink under skin) ———
function tattoo(g, P, clipP, x0, y0, x1, y1, seed = 1) {
  g.save(); g.clip(clipP);
  g.strokeStyle = rgba(P.tattoo, .85); g.lineCap = 'round'; g.lineJoin = 'round';
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  for (let k = 0; k < 7; k++) {   // waves (sóng) + curls (mây) along the forearm
    const s = (k + .5) / 7 * L, cx = x0 + ux * s, cy = y0 + uy * s, side = (k % 2 ? 1 : -1) * 8;
    g.lineWidth = 2.6 * LWK.k;
    g.beginPath(); g.arc(cx + nx * side, cy + ny * side, 9 + (k % 3) * 2, k * 1.3, k * 1.3 + 4.6); g.stroke();
    g.lineWidth = 1.6 * LWK.k;
    g.beginPath(); g.arc(cx + nx * side, cy + ny * side, 4, k, k + 4); g.stroke();
  }
  g.lineWidth = 3 * LWK.k;   // two flowing border lines
  for (const o of [-14, 14]) { g.beginPath(); for (let i = 0; i <= 12; i++) { const s = i / 12 * L, w = Math.sin(i * 1.3 + seed) * 5; const X = x0 + ux * s + nx * (o + w), Y = y0 + uy * s + ny * (o + w); i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); }
  g.restore();
}

// capsule limb (cel): from a to b, widths wa → wb
export function limb(a, b, wa, wb) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return path([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2], [b[0] + dx / L * wb * .35, b[1] + dy / L * wb * .35],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2], [a[0] - dx / L * wa * .35, a[1] - dy / L * wa * .35]]);
}

// ═════════════════════════ TRƯỜNG CON ═════════════════════════
const LONG = ([x, y, s]) => [x * .86, y > 10 ? 10 + (y - 10) * 1.32 : y, s];
const TC_FACE_F = [[-66, -40], [-67, 4], [-64, 36], [-58, 64], [-48, 92], [-30, 106], [0, 114], [30, 106], [48, 92], [58, 64], [64, 36], [67, 4], [66, -40], [36, -64], [-36, -64]].map(LONG);
const TC_FACE_S = [[60, -50], [72, -24], [75, -2], [70, 14], [75, 30], [83, 47, 1], [77, 52], [78, 59], [80, 64], [75, 69], [78, 74], [72, 84], [74, 100, 1], [62, 111], [30, 106], [4, 90], [-8, 60], [-10, 20], [18, -52]].map(LONG);

// o: { view:'front'|'side', mouth:'closed'|'talk'|'smirk'|'oh', glint: 0..1 (light on lenses), brow:[..], lower: 0..1 (sunglasses lowered) }
export function headTC(g, P, o = {}) {
  const S = sk(P), view = o.view || 'front', rim = o.rim ? { c: P.rimC, d: o.rim } : null;
  const mth = o.mouth || 'closed';
  if (view === 'front') {
    // ears + sideburns
    for (const s of [-1, 1]) { const E = new Path2D(); E.ellipse(s * 58, 34, 9, 21, 0, 0, TAU); cel(g, E, { f: S.f, s: S.s, so: [s * 3, 0], l: S.l, lw: LS }); }
    cel(g, TC_FACE_F, { f: S.f, s: S.s, h: S.h, l: S.l, lw: LS, rim,
      sh: [[[64, 10], [70, 120], [30, 150], [44, 112], [52, 70], [56, 30]], [[-46, 74], [-34, 112], [-40, 92]], [[46, 74], [34, 112], [40, 92]]],
      clipFn: gg => { gg.fillStyle = mix(S.f, S.s, .85); gg.fillRect(-120, -120, 240, 132); gg.fill(path([[-70, 10], [0, 16], [70, 10], [70, 30], [0, 26], [-70, 30]])); } });
    for (const s of [-1, 1]) cel(g, [[s * 56, -8, 1], [s * 66, -4], [s * 64, 30, 1], [s * 58, 22]], { f: P.hairTC.f, l: P.hairTC.l, lw: LS });
    // nose (long), cheek line
    g.fillStyle = S.s; g.beginPath(); g.moveTo(3, 44); g.lineTo(9, 78); g.lineTo(1, 82); g.closePath(); g.fill();
    line(g, [[-5, 82], [5, 83]], S.l, LS);
    // mouth under the mustache
    if (mth === 'talk' || mth === 'oh') {
      const MP = path(mth === 'oh' ? [[-9, 104], [0, 100], [9, 104], [7, 116], [-7, 116]] : [[-14, 104, 1], [0, 103], [14, 104, 1], [6, 112], [-6, 112]]);
      g.fillStyle = '#5a1a2a'; g.fill(MP); g.strokeStyle = S.l; g.lineWidth = LS * LWK.k; g.stroke(MP);
    } else if (mth === 'smirk') line(g, [[-14, 106], [2, 107], [16, 102]], S.l, LS * 1.1);
    else line(g, [[-14, 106], [0, 107], [14, 106]], S.l, LS * 1.1);
    line(g, [[-6, 122], [6, 122]], mix(S.l, S.f, .5), LS * .7);
    // mustache: thick, down over the mouth corners
    cel(g, [[-6, 88], [0, 86, 1], [6, 88], [22, 90], [34, 100], [36, 124, 1], [28, 122], [24, 106], [12, 99], [0, 98, 1], [-12, 99], [-24, 106], [-28, 122], [-36, 124, 1], [-34, 100], [-22, 90]],
      { f: P.hairTC.f, s: P.hairTC.s, so: SO(3), h: P.hairTC.h, hi: [[[-20, 92], [-6, 90], [-18, 95]]], l: P.hairTC.l, lw: LS });
    cel(g, [[-6, 138], [6, 138], [0, 152, 1]], { f: P.hairTC.f, l: P.hairTC.l, lw: LS * .7 });   // chin tuft
    // brows (just above the shades, mostly in cap shadow)
    for (const s of [-1, 1]) brow(g, { lash: P.hairTC.f, hair: P.hairTC }, s * 10, 8, s * 54, 4 + (o.brow?.[1] || 0), o.brow || [2, -2, 1.5]);
    // sunglasses
    const low = (o.lower || 0) * 30;
    if (low > 0) {   // eyes peek over the lowered shades
      const E = { open: .7, lid: .45, brow: [4, -2, 1], male: true, look: [0, .1] };
      for (const s of [-1, 1]) eye(g, { ...P, skin: S, eye: { f: '#3a2a20', s: '#1e140e', h: '#8a6a50', l: '#100a06' }, lash: P.hairTC.f, hair: P.hairTC }, s * 30, 20, 34, 24, s, 1, s > 0 && o.wink ? { ...E, open: 0 } : E);
    }
    g.save(); g.translate(0, low);
    for (const s of [-1, 1]) {
      const pts = [[s * 6, 16, 1], [s * 56, 16, 1], [s * 54, 34], [s * 44, 49], [s * 22, 51], [s * 9, 38]];
      cel(g, pts, { f: P.shades.f, s: P.shades.s, sh: [[[s * 6, 36], [s * 56, 30], [s * 56, 60], [s * 6, 60]]], l: P.shades.l, lw: LP * 1.2,
        clipFn: gg => {   // hard-edged highlight bands + a neon reflection
          gg.fillStyle = rgba(P.shades.h, .9); gg.fill(poly([[s * 14 - 4, 14], [s * 26 - 4, 14], [s * 12 - 4, 52], [s * 0 - 4, 52]]));
          gg.fillStyle = rgba(P.shades.h, .5); gg.fill(poly([[s * 32, 14], [s * 37, 14], [s * 23, 52], [s * 18, 52]]));
          if (o.reflect) { gg.fillStyle = rgba(o.reflect, .7); gg.fillRect(s > 0 ? 36 : -50, 38, 14, 4); }
        } });
    }
    line(g, [[-8, 22], [0, 19], [8, 22]], '#3a3a48', 2.6);
    line(g, [[-58, 17], [58, 17]], '#3a3a48', 2.2);
    g.restore();
    // cap: crown, seam, button, brim + green underside
    cel(g, [[-70, -4], [-75, -50], [-56, -88], [-20, -102], [20, -102], [56, -88], [75, -50], [70, -4], [40, -12], [0, -15], [-40, -12]],
      { f: P.cap.f, s: P.cap.s, so: SO(9), h: P.cap.h, l: P.cap.l, lw: LP, rim });
    line(g, [[0, -101], [0, -16]], mix(P.cap.l, P.cap.s, .5), LS); line(g, [[-36, -94], [-52, -10]], mix(P.cap.l, P.cap.s, .6), LS * .7); line(g, [[36, -94], [52, -10]], mix(P.cap.l, P.cap.s, .6), LS * .7);
    const B = new Path2D(); B.ellipse(0, -101, 7, 4, 0, 0, TAU); cel(g, B, { f: P.cap.f, l: P.cap.l, lw: LS });
    cel(g, [[-82, 4], [-40, 12], [0, 14], [40, 12], [82, 4], [76, 12], [0, 22], [-76, 12]], { f: P.capUnder.f, l: P.capUnder.l, lw: LS });
    cel(g, [[-80, -6, 1], [-42, -18], [0, -22], [42, -18], [80, -6, 1], [84, 4, 1], [40, 12], [0, 14], [-40, 12], [-84, 4, 1]], { f: P.cap.f, s: P.cap.s, so: [0, -5], h: P.cap.h, l: P.cap.l, lw: LP, rim });
  } else {   // side profile facing +x
    cel(g, [[-24, 100], [30, 112], [36, 210], [-40, 210]], { f: S.f, s: S.s, sh: [[[-24, 100], [30, 112], [32, 150], [-30, 140]]], l: S.l, lw: LS });
    cel(g, [[-58, -4], [-62, 22], [-40, 28], [-30, -4]], { f: P.hairTC.f, s: P.hairTC.s, so: SO(4), l: P.hairTC.l, lw: LS });
    cel(g, TC_FACE_S, { f: S.f, s: S.s, h: S.h, l: S.l, lw: LS, rim, sh: [[[-14, 40], [8, 40], [26, 136], [-6, 126]]],
      clipFn: gg => { gg.fillStyle = mix(S.f, S.s, .85); gg.fillRect(-120, -120, 260, 132); } });
    const E = new Path2D(); E.ellipse(-8, 36, 11, 21, .1, 0, TAU); cel(g, E, { f: S.f, s: S.s, so: [3, 0], l: S.l, lw: LS });
    cel(g, [[-14, -6, 1], [4, -6], [2, 30, 1], [-10, 22]], { f: P.hairTC.f, l: P.hairTC.l, lw: LS });
    // mustache + mouth
    cel(g, [[66, 82], [84, 82, 1], [88, 92], [82, 112, 1], [76, 104], [66, 94]], { f: P.hairTC.f, s: P.hairTC.s, so: [-2, -2], l: P.hairTC.l, lw: LS });
    if (mth === 'talk' || mth === 'oh') { const MP = path([[72, 100, 1], [84, 100], [82, 112], [72, 110]]); g.fillStyle = '#5a1a2a'; g.fill(MP); g.strokeStyle = S.l; g.lineWidth = LS * LWK.k; g.stroke(MP); }
    else line(g, [[72, 104], [82, 104]], S.l, LS);
    brow(g, { lash: P.hairTC.f, hair: P.hairTC }, 50, 8, 74, 6, o.brow || [2, -2, 1]);
    // shades (lens + temple arm)
    line(g, [[52, 22], [-4, 24], [-12, 34]], '#3a3a48', 3);
    cel(g, [[54, 16, 1], [82, 18, 1], [80, 38], [66, 46], [54, 36]], { f: P.shades.f, l: P.shades.l, lw: LP * 1.2,
      clipFn: gg => { gg.fillStyle = rgba(P.shades.h, .9); gg.fill(poly([[62, 14], [70, 14], [62, 48], [54, 48]])); } });
    // cap crown + brim projecting forward
    cel(g, [[-62, -2], [-72, -48], [-48, -92], [0, -106], [46, -94], [70, -60], [74, -12], [20, -10], [-30, -6]], { f: P.cap.f, s: P.cap.s, so: SO(9), h: P.cap.h, l: P.cap.l, lw: LP, rim });
    cel(g, [[60, -18], [118, -14], [138, -4, 1], [120, 4], [64, 0]], { f: P.capUnder.f, l: P.capUnder.l, lw: LS });
    cel(g, [[58, -20], [120, -18], [140, -8, 1], [122, -2], [62, -4]], { f: P.cap.f, s: P.cap.s, so: [0, -4], l: P.cap.l, lw: LP });
  }
}

// gold curb chain along a U curve (links alternate orientation; glint = a star on the emissive canvas, drawn by caller)
export function chain(g, P, pts, size = 7) {
  const sp = path(pts, false), n = 26;
  // sample the polyline evenly
  const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  for (let k = 0; k <= n; k++) {
    let s = k / n * tot, i = 0; while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
    const u = s / seg[i], a = pts[i], b = pts[i + 1], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const L = new Path2D(); L.ellipse(x, y, size, size * (k % 2 ? .45 : .7), ang, 0, TAU);
    cel(g, L, { f: P.gold.f, s: P.gold.s, so: [2, 2], h: P.gold.h, ho: [-1.5, -1.5], l: P.gold.l, lw: LS * .9 });
  }
}

// relaxed hanging hand (front), at wrist (x,y), mirrored by s
function handHang(g, S, x, y, s) {
  cel(g, [[x - s * 18, y], [x + s * 18, y], [x + s * 22, y + 40], [x + s * 14, y + 74], [x - s * 2, y + 80], [x - s * 16, y + 66], [x - s * 22, y + 30]], { f: S.f, s: S.s, so: [s * 5, -3], l: S.l, lw: LS });
  for (const k of [0, 1, 2]) line(g, [[x + s * (-8 + k * 9), y + 46], [x + s * (-7 + k * 9), y + 70]], mix(S.l, S.f, .4), LS * .7);
  cel(g, [[x - s * 18, y + 14], [x - s * 30, y + 38], [x - s * 24, y + 52, 1], [x - s * 14, y + 36]], { f: S.f, s: S.s, so: [s * 3, 0], l: S.l, lw: LS });
}

// full body, front (standing, slightly wide stance). Origin = top of head cranium centre; sole at ~ y 1610.
// o: {breath, chainGlint, mouth, glint, rimDir}
export function tcFront(g, P, o = {}) {
  const S = sk(P), rim = o.rim ? { c: P.rimC, d: o.rim } : null, br = o.breath || 0;
  // legs: jeans, tapered
  for (const s of [-1, 1]) {
    const leg = [[s * 4, 700], [s * 128, 700], [s * 134, 820], [s * 106, 1120], [s * 98, 1500], [s * 52, 1500], [s * 44, 1120], [s * 12, 800]];
    cel(g, leg, { f: P.jeans.f, s: P.jeans.s, so: [s * -16, 0], h: P.jeans.h, l: P.jeans.l, lw: LW * 1.1, rim,
      hi: [[[s * 60, 820], [s * 104, 830], [s * 92, 1000], [s * 66, 990]], [[s * 70, 1180], [s * 92, 1190], [s * 86, 1300], [s * 72, 1296]]] });
    line(g, [[s * 122, 760], [s * 100, 1120], [s * 94, 1490]], mix(P.jeans.l, P.jeans.s, .5), LS * .8);
    for (const k of [0, 1, 2]) line(g, [[s * 56, 1440 + k * 18], [s * 76, 1436 + k * 18 + 6], [s * 96, 1444 + k * 18]], mix(P.jeans.l, P.jeans.f, .4), LS * .8);
  }
  // dress shoes
  for (const s of [-1, 1]) {
    cel(g, [[s * 48, 1494], [s * 104, 1494], [s * 116, 1550], [s * 106, 1598, 1], [s * 66, 1612], [s * 36, 1600, 1], [s * 40, 1550]], { f: P.shoe.f, s: P.shoe.s, so: [s * -6, -4], l: P.shoe.l, lw: LP,
      hi: [[[s * 60, 1560], [s * 82, 1552], [s * 92, 1572], [s * 70, 1580]]], h: P.shoe.h });
    line(g, [[s * 40, 1596], [s * 72, 1610], [s * 106, 1596]], mix(P.shoe.l, P.shoe.f, .3), LS);
  }
  // shirt torso
  const sy = -br * 4;
  cel(g, [[-152, 232 + sy], [-120, 192 + sy], [-38, 178 + sy], [38, 178 + sy], [120, 192 + sy], [152, 232 + sy], [140, 470], [136, 724, 1], [0, 736], [-136, 724, 1], [-140, 470]],
    { f: P.shirt.f, s: P.shirt.s, so: SO(16), h: P.shirt.h, l: P.shirt.l, lw: LW * 1.1, rim,
      sh: [[[-40, 600], [-10, 560], [-24, 726], [-52, 726]], [[40, 300], [70, 320], [50, 460]]] });
  line(g, [[0, 250], [2, 730]], P.shirt.l, LS);
  for (const k of [0, 1, 2, 3]) { const b = new Path2D(); b.arc(6, 320 + k * 110, 4.5, 0, TAU); cel(g, b, { f: P.shirt.h, l: P.shirt.l, lw: LS * .7 }); }
  line(g, [[-110, 640], [-70, 660]], mix(P.shirt.l, P.shirt.f, .5), LS * .8); line(g, [[90, 600], [120, 650]], mix(P.shirt.l, P.shirt.f, .5), LS * .8);
  // open V with skin + chain
  cel(g, [[-32, 180 + sy], [32, 180 + sy], [0, 310, 1]], { f: S.f, s: S.s, sh: [[[-30, 180], [30, 180], [24, 206], [-24, 206]]], l: S.l, lw: LS });
  chain(g, P, [[-36, 180 + sy], [-30, 240], [-12, 282], [12, 282], [30, 240], [36, 180 + sy]], 9.5);
  // collar flaps
  for (const s of [-1, 1]) cel(g, [[s * 28, 176 + sy, 1], [s * 66, 184 + sy], [s * 60, 246, 1], [s * 14, 240, 1]], { f: P.shirt.f, s: P.shirt.s, so: [s * -4, -4], l: P.shirt.l, lw: LS });
  // arms: sleeve, tattooed forearm, hand
  for (const s of [-1, 1]) {
    const sh = [s * 166, 300], el = [s * 176, 470], wr = [s * 170, 690];
    const ua = limb([s * 160, 340], el, 52, 44), fa = limb(el, wr, 46, 34);
    cel(g, ua, { f: S.f, s: S.s, so: [s * -8, 0], l: S.l, lw: LS, rim });
    const F = cel(g, fa, { f: S.f, s: S.s, so: [s * -7, 0], l: S.l, lw: LS, rim });
    tattoo(g, P, F, el[0], el[1] + 10, wr[0], wr[1] - 10, s);
    if (s < 0) tattoo(g, P, ua, s * 160, 380, el[0], el[1], 3);
    handHang(g, S, wr[0], wr[1] - 4, s);
    cel(g, [[s * 150, 230 + sy], [s * 122, 196 + sy], [s * 112, 300], [s * 124, 384], [s * 200, 376], [s * 190, 282]], { f: P.shirt.f, s: P.shirt.s, so: [s * -10, -6], h: P.shirt.h, l: P.shirt.l, lw: LW, rim });
    line(g, [[s * 124, 372], [s * 198, 366]], mix(P.shirt.l, P.shirt.f, .4), LS * .8);
  }
  // neck + head
  cel(g, [[-26, 120], [26, 120], [30, 196 + sy], [-30, 196 + sy]], { f: S.f, s: S.s, sh: [[[-30, 120], [30, 120], [30, 160], [-30, 175]]], l: S.l, lw: LS });
  headTC(g, P, { view: 'front', mouth: o.mouth, glint: o.glint, reflect: o.reflect, rim: o.rim, lower: o.lower });
}

// side full body, facing +x (flip with scale(-1,1) to face left). Hips at (0,0). pose: {armOut: 0..1}
export function tcSide(g, P, o = {}) {
  const S = sk(P), rim = o.rim ? { c: P.rimC, d: o.rim } : null, a = o.armOut ?? 0;
  const far = { ...P, jeans: { ...P.jeans, f: P.jeans.s, s: mix(P.jeans.s, '#000000', .3) }, shoe: { ...P.shoe, f: P.shoe.s } };
  // far leg (slightly back), near leg
  const legs = [[far, -30], [P, 24]];
  for (const [Q, dx] of legs) {
    cel(g, [[dx - 50, -20], [dx + 52, -20], [dx + 40, 420], [dx + 30, 800], [dx - 4, 800], [dx - 22, 420]], { f: Q.jeans.f, s: Q.jeans.s, so: SO(10), h: Q.jeans.h, l: Q.jeans.l, lw: LW, rim });
    for (const k of [0, 1]) line(g, [[dx - 2, 760 + k * 16], [dx + 30, 766 + k * 16]], mix(Q.jeans.l, Q.jeans.f, .4), LS * .8);
    cel(g, [[dx - 10, 790], [dx + 34, 790], [dx + 96, 820], [dx + 104, 838, 1], [dx - 14, 842, 1]], { f: Q.shoe.f, s: Q.shoe.s, so: [0, -4], h: P.shoe.h, hi: [[[dx + 40, 808], [dx + 74, 814], [dx + 60, 820]]], l: Q.shoe.l, lw: LP });
  }
  // far arm (behind torso) hanging
  cel(g, limb([-6, -440], [-18, -220], 46, 40), { f: S.s, l: S.l, lw: LS });
  cel(g, limb([-18, -220], [-12, -20], 40, 32), { f: S.s, l: S.l, lw: LS });
  // torso (shirt), slim, slight chest-out
  cel(g, [[-74, -520], [48, -530], [80, -470], [74, -300], [62, -40, 1], [-66, -30, 1], [-74, -300], [-88, -460]], { f: P.shirt.f, s: P.shirt.s, so: SO(12), h: P.shirt.h, l: P.shirt.l, lw: LW, rim });
  cel(g, [[40, -528], [62, -520], [58, -488, 1]], { f: S.f, l: S.l, lw: LS });
  chain(g, P, [[20, -528], [52, -500], [58, -470]], 6);
  // near arm: shoulder → (out to block) or hanging
  const shp = [-8, -470];
  const elA = [lerp(-4, 200, a), lerp(-250, -440, a)], wrA = [lerp(6, 420, a), lerp(-40, -440, a)];
  cel(g, [[-48, -520], [30, -526], [44, -440], [-50, -410]], { f: P.shirt.f, s: P.shirt.s, so: SO(6), l: P.shirt.l, lw: LW, rim });
  const ua = limb([shp[0] + 18 * a, shp[1] + 50 - 20 * a], elA, 46, 40), fa = limb(elA, wrA, 40, 32);
  cel(g, ua, { f: S.f, s: S.s, so: SO(6), l: S.l, lw: LS, rim });
  const F = cel(g, fa, { f: S.f, s: S.s, so: SO(6), l: S.l, lw: LS, rim });
  tattoo(g, P, F, elA[0], elA[1], wrA[0], wrA[1], 2);
  // sleeve over the shoulder
  cel(g, [[-52, -526], [36, -530], [lerp(40, 120, a), lerp(-400, -488, a)], [lerp(-44, 90, a), lerp(-380, -430, a)]], { f: P.shirt.f, s: P.shirt.s, so: SO(6), h: P.shirt.h, l: P.shirt.l, lw: LW, rim });
  // hand: open palm "stop" when blocking, relaxed otherwise
  const hx = wrA[0], hy = wrA[1];
  if (a > .5) {
    cel(g, [[hx - 6, hy + 20], [hx + 10, hy - 30], [hx + 22, hy - 62], [hx + 34, hy - 60], [hx + 30, hy - 22], [hx + 44, hy - 4], [hx + 36, hy + 6], [hx + 20, hy + 24]], { f: S.f, s: S.s, so: [-4, 0], l: S.l, lw: LS });
    for (const k of [0, 1, 2]) line(g, [[hx + 12 + k * 6, hy - 20], [hx + 20 + k * 6, hy - 54 + k * 4]], mix(S.l, S.f, .4), LS * .7);
  } else handHang(g, S, hx, hy, 1);
  // neck + head (head scale 1, a little forward)
  g.save(); g.translate(-22, -730); headTC(g, P, { view: 'side', mouth: o.mouth, rim: o.rim, brow: o.brow }); g.restore();
}
const lerp = (a, b, u) => a + (b - a) * u;

// bust with thumbs-up (front). Origin as tcFront. thumb: 0..1 raise
export function tcThumb(g, P, o = {}) {
  const S = sk(P), rim = o.rim ? { c: P.rimC, d: o.rim } : null, th = o.thumb || 0;
  const K = .78, kx = pts => pts.map(([x, y, c]) => c ? [x * K, y, c] : [x * K, y]);   // lean build: narrower torso than the full figure suggests at this size
  cel(g, kx([[-152, 232], [-120, 192], [-38, 178], [38, 178], [120, 192], [152, 232], [150, 520], [-150, 520]]), { f: P.shirt.f, s: P.shirt.s, so: SO(16), h: P.shirt.h, l: P.shirt.l, lw: LW * 1.1, rim });
  line(g, [[0, 250], [2, 520]], P.shirt.l, LS);
  cel(g, [[-32, 180], [32, 180], [0, 310, 1]], { f: S.f, s: S.s, sh: [[[-30, 180], [30, 180], [24, 206], [-24, 206]]], l: S.l, lw: LS });
  chain(g, P, [[-36, 180], [-30, 240], [-12, 282], [12, 282], [30, 240], [36, 180]], 9.5);
  for (const s of [-1, 1]) cel(g, [[s * 28, 176, 1], [s * 66, 184], [s * 60, 246, 1], [s * 14, 240, 1]], { f: P.shirt.f, s: P.shirt.s, so: [s * -4, -4], l: P.shirt.l, lw: LS });
  for (const s of [-1, 1]) cel(g, kx([[s * 150, 230], [s * 122, 196], [s * 112, 300], [s * 124, 384], [s * 194, 376], [s * 186, 282]]), { f: P.shirt.f, s: P.shirt.s, so: [s * -10, -6], l: P.shirt.l, lw: LW, rim });
  cel(g, [[-26, 120], [26, 120], [30, 196], [-30, 196]], { f: S.f, s: S.s, sh: [[[-30, 120], [30, 120], [30, 160], [-30, 175]]], l: S.l, lw: LS });
  headTC(g, P, { view: 'front', mouth: o.mouth, reflect: o.reflect, rim: o.rim, lower: o.lower, wink: o.wink });
  // raised forearm (screen left = his right) with fist + thumb
  if (th > 0) {
    const bx = -130, by = lerp(760, 380, th);
    g.save(); g.translate(bx, by); g.scale(.95, .95); g.translate(-bx, -by);
    const fa = limb([bx - 60, by + 330], [bx, by + 60], 64, 52);
    const F = cel(g, fa, { f: S.f, s: S.s, so: [-8, 0], l: S.l, lw: LS, rim });
    tattoo(g, P, F, bx - 56, by + 320, bx - 4, by + 80, 5);
    cel(g, [[bx - 40, by + 70], [bx - 44, by + 20], [bx - 30, by - 6], [bx + 30, by - 6], [bx + 44, by + 16], [bx + 40, by + 70], [bx, by + 84]], { f: S.f, s: S.s, so: [-6, 2], h: S.h, l: S.l, lw: LS });
    for (const k of [0, 1, 2]) line(g, [[bx - 30, by + 10 + k * 18], [bx + 30, by + 8 + k * 18]], mix(S.l, S.f, .35), LS * .8);
    cel(g, [[bx - 34, by + 4], [bx - 40, by - 50], [bx - 30, by - 70, 1], [bx - 14, by - 66], [bx - 12, by - 4]], { f: S.f, s: S.s, so: [-4, 0], h: S.h, l: S.l, lw: LS });
    line(g, [[bx - 34, by - 56], [bx - 18, by - 58]], mix(S.l, S.f, .4), LS * .7);
    g.restore();
  }
}

// ═════════════════════════ THÁM TỬ NHÍ ═════════════════════════
const KID_FACE = { front: [[-66, -40], [-68, 4], [-64, 34], [-56, 58], [-40, 80], [-20, 94], [0, 99], [20, 94], [40, 80], [56, 58], [64, 34], [68, 4], [66, -40], [36, -64], [-36, -64]],
  q: [[-64, -44], [-68, -4], [-67, 30], [-60, 56], [-44, 78], [-22, 94], [4, 100], [22, 94], [36, 82], [46, 66], [50, 54], [54, 40], [56, 28], [52, 14], [54, 0], [54, -40], [18, -64], [-36, -64]],
  side: [[60, -50], [72, -24], [76, -2], [72, 14], [76, 30], [80, 42, 1], [75, 48], [76, 56], [72, 62], [75, 68], [68, 80], [52, 94], [26, 92], [4, 80], [-8, 56], [-10, 20], [18, -52]] };
// deerstalker: dome + front/back visors + ear flaps tied on top (check pattern clipped in)
function deer(g, P, view, rim, tilt = 0) {
  const st = { f: P.deer.f, s: P.deer.s, so: SO(8), h: P.deer.h, l: P.deer.l, lw: LP, rim };
  const checks = gg => { gg.strokeStyle = rgba(P.check, .8); gg.lineWidth = 3 * LWK.k; for (let x = -120; x <= 120; x += 22) { gg.beginPath(); gg.moveTo(x, -140); gg.lineTo(x + 30, 20); gg.stroke(); } gg.strokeStyle = rgba(P.check, .55); for (let y = -130; y <= 20; y += 22) { gg.beginPath(); gg.moveTo(-120, y); gg.lineTo(120, y + 10); gg.stroke(); } };
  if (view === 'side') {
    cel(g, [[-88, -24], [-60, -18], [-56, -2, 1], [-96, -6]], { ...st, clipFn: checks });   // back visor
    cel(g, [[-68, -20], [-78, -64], [-50, -100], [0, -114], [50, -100], [72, -62], [70, -18], [0, -26]], { ...st, clipFn: checks });
    cel(g, [[62, -26], [104, -20], [110, -8, 1], [62, -8]], { ...st, clipFn: checks });   // front visor
    cel(g, [[-14, -40], [16, -40], [12, 16], [-8, 20]], { ...st, clipFn: checks });         // ear flap
  } else {
    const k = view === 'q' ? .86 : 1, dx = view === 'q' ? -6 : 0;
    cel(g, [[-80 * k + dx, -10], [-86 * k + dx, -60], [-56 * k + dx, -104], [dx, -118], [56 * k + dx, -104], [86 * k + dx, -60], [80 * k + dx, -10], [dx, -24]], { ...st, clipFn: checks });
    cel(g, [[-60 + dx, -22], [dx + (view === 'q' ? 14 : 0), -30], [60 + dx, -22], [70 + dx, -2, 1], [dx, -2], [-70 + dx, -2, 1]], { ...st, clipFn: checks, so: [0, -5] });   // front visor seen from front
    for (const s of [-1, 1]) cel(g, [[s * 70 * k + dx, -44], [s * 88 * k + dx, -40], [s * 86 * k + dx, 12], [s * 72 * k + dx, 16]], { ...st, clipFn: checks });   // ear flaps down at the sides
    // bow on top
    cel(g, [[dx, -116], [dx - 22, -128], [dx - 24, -112, 1]], { f: P.deer.s, l: P.deer.l, lw: LS }); cel(g, [[dx, -116], [dx + 22, -128], [dx + 24, -112, 1]], { f: P.deer.s, l: P.deer.l, lw: LS });
  }
}
// o: {view, expr:{open,lid,brow,mouth,look,sweat}, rim}
export function headKid(g, P, o = {}) {
  const S = sk(P, true), view = o.view || 'q', rim = o.rim ? { c: P.rimC, d: o.rim } : null;
  const E = { open: 1, lid: .2, brow: [7, -3, 1], mouth: 'set', male: true, ...(o.E || {}) };
  const Pk = { ...P, skin: S, lash: P.hairK.s, hair: P.hairK };
  const H = P.hairK, hst = { f: H.f, s: H.s, h: H.h, l: H.l, lw: LH, rim };
  // back hair tuft
  if (view !== 'side') cel(g, [[-70, 0], [-72, 30], [-56, 48], [56, 48], [72, 30], [70, 0]], { ...hst, f: H.s });
    if (view === 'side') cel(g, [[-14, 70], [28, 84], [30, 128], [-26, 128]], { f: S.f, s: S.s, sh: [[[-14, 70], [28, 84], [28, 104], [-20, 98]]], l: S.l, lw: LS });
  cel(g, KID_FACE[view], { f: S.f, s: S.s, h: S.h, l: S.l, lw: LS, rim,
    sh: view === 'side' ? [[[-12, 36], [6, 36], [20, 92], [0, 84]]] : [[[90, 26], [90, 120], [20, 98], [40, 84], [52, 64], [58, 44], [62, 26]]],
    clipFn: gg => { gg.fillStyle = mix(S.f, S.s, .6); gg.fillRect(-120, -120, 240, view === 'side' ? 40 : 46); } });
  // ears
  if (view === 'side') { const Ea = new Path2D(); Ea.ellipse(-2, 30, 12, 18, 0, 0, TAU); cel(g, Ea, { f: S.f, s: S.s, so: [3, 0], l: S.l, lw: LS }); }
  // cheeks
  const bl = view === 'side' ? [[56, 52, 10, 4]] : view === 'q' ? [[-30, 54, 14, 5], [42, 52, 7, 4]] : [[-42, 54, 13, 5], [42, 54, 13, 5]];
  for (const [x, y, rx, ry] of bl) { g.fillStyle = rgba(P.blush, .3); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); }
  // nose (small, button), mouth, eyes, brows
  if (view === 'side') { line(g, [[76, 44], [80, 46]], S.l, LS); }
  else { const nx = view === 'q' ? 40 : 2; g.fillStyle = S.s; g.beginPath(); g.moveTo(nx, 44); g.lineTo(nx + 4, 53); g.lineTo(nx - 3, 55); g.closePath(); g.fill(); }
  const mt = E.mouth;
  if (view === 'side') {
    if (mt === 'closed' || mt === 'set') line(g, [[64, 66], [72, 66]], S.l, LS);
    else { const MP = path([[62, 62, 1], [74, 60], [72, mt === 'shout' ? 82 : 74], [64, 76]]); g.fillStyle = '#5a1a2a'; g.fill(MP); g.strokeStyle = S.l; g.lineWidth = LS * LWK.k; g.stroke(MP); }
  } else {
    const mx = view === 'q' ? 22 : 0, my = 72;
    if (mt === 'shout') {
      const MP = path([[mx - 14, my - 4, 1], [mx, my - 6], [mx + 14, my - 4, 1], [mx + 10, my + 14], [mx, my + 18], [mx - 10, my + 14]]);
      g.save(); g.clip(MP); g.fillStyle = '#5a1a2a'; g.fill(MP); g.fillStyle = '#e0707a'; g.beginPath(); g.ellipse(mx, my + 18, 9, 6, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(mx - 20, my - 12, 40, 9); g.restore();
      g.strokeStyle = S.l; g.lineWidth = LS * LWK.k; g.stroke(MP);
    } else if (mt === 'gulp') { line(g, [[mx - 10, my + 2], [mx - 4, my - 2], [mx + 2, my + 2], [mx + 8, my - 2], [mx + 12, my + 2]], S.l, LS); }
    else mouth(g, Pk, mx, my, 20, mt, view === 'q' ? .7 : 1);
  }
  if (view === 'side') eyeSide(g, Pk, 54, 22, 30, 42, E);
  else if (view === 'q') { eye(g, Pk, -22, 20, 46, 44, -1, 1, E); eye(g, Pk, 36, 18, 28, 40, 1, .6, E); }
  else { eye(g, Pk, -36, 20, 44, 42, -1, 1, E); eye(g, Pk, 36, 20, 44, 42, 1, 1, E); }
  // fringe: short locks under the cap
  const fr = view === 'side' ? [[30, -40, 56, -36, 64, 2, 4], [44, -36, 70, -26, 76, 6, 4]] : view === 'q' ? [[-60, -40, -30, -44, -46, 0, -3], [-34, -44, -4, -46, -18, 4, 2], [-8, -46, 22, -44, 8, -2, 3], [16, -44, 46, -36, 34, 2, 4]] : [[-62, -40, -30, -46, -48, 0, -3], [-34, -46, -2, -48, -16, 4, 2], [0, -48, 32, -46, 18, 2, 3], [30, -46, 62, -40, 48, 0, 4]];
  for (const L of fr) { const [x0, y0, x1, y1, tx, ty, b] = L; cel(g, lock(x0, y0, x1, y1, tx, ty, b), { ...hst, so: SO(5) }); }
  // brows over the fringe
  const B = E.brow;
  if (view === 'side') brow(g, Pk, 44, 0, 66, -2, B);
  else if (view === 'q') { brow(g, Pk, 2, -2, -42, -4, B); brow(g, Pk, 26, -4, 50, -6, B); }
  else { brow(g, Pk, -12, -4, -56, -6, B); brow(g, Pk, 12, -4, 56, -6, B); }
  if (E.sweat) { const sx = view === 'side' ? 30 : -66; cel(g, [[sx, -14, 1], [sx + 8, 4], [sx, 12], [sx - 8, 4]], { f: '#e8f8ff', l: '#4a6a98', lw: LS, h: '#ffffff', hi: [[[sx - 3, 0], [sx - 1, -6], [sx - 4, 4]]] }); }
  if (o.noHat) {   // hat knocked off: messy short hair on top
    const top = view === 'side' ? [[-62, 10], [-70, -40], [-40, -88], [10, -98], [50, -84], [70, -50], [66, -24], [40, -40], [0, -40], [-30, -20]]
      : [[-72, 0], [-80, -50], [-50, -92], [0, -102], [50, -92], [80, -50], [72, 0], [40, -36], [0, -44], [-40, -36]];
    cel(g, top, { ...hst, so: SO(8) });
    for (const [x, y, a2] of view === 'side' ? [[0, -98, -.5], [30, -92, .2]] : [[-20, -100, -.4], [16, -102, .3]]) cel(g, [[x - 8, y + 6], [x + Math.sin(a2) * 26, y - 26, 1], [x + 10, y + 6]], { ...hst });
  } else deer(g, P, view, rim);
}
export function deerHat(g, P, view = 'side') { deer(g, P, view, null); }

// magnifying glass: centre (x,y), radius r, handle angle ang. Lens drawn translucent; emissive highlight via `e`
export function magnifier(g, e, P, x, y, r, ang, o = {}) {
  const hx = x + Math.cos(ang) * r, hy = y + Math.sin(ang) * r, ex = x + Math.cos(ang) * (r + r * 1.4), ey = y + Math.sin(ang) * (r + r * 1.4);
  cel(g, limb([hx, hy], [ex, ey], r * .26, r * .3), { f: P.handle.f, s: P.handle.s, so: [-3, -3], h: P.handle.h, l: P.handle.l, lw: LP });
  const L = new Path2D(); L.arc(x, y, r, 0, TAU);
  g.save(); g.fillStyle = rgba(P.lens.f, .32); g.fill(L); g.clip(L);
  g.fillStyle = rgba('#ffffff', .75); g.beginPath(); g.ellipse(x - r * .35, y - r * .4, r * .32, r * .14, -.6, 0, TAU); g.fill();
  g.fillStyle = rgba('#ffffff', .35); g.beginPath(); g.ellipse(x + r * .3, y + r * .4, r * .16, r * .07, -.6, 0, TAU); g.fill();
  g.restore();
  const R = new Path2D(); R.arc(x, y, r + r * .09, 0, TAU); R.arc(x, y, r - r * .02, 0, TAU, true);
  cel(g, R, { f: P.rim.f, s: P.rim.s, so: [r * .05, r * .05], h: P.rim.h, ho: [-r * .04, -r * .04], l: P.rim.l, lw: LP });
  if (e && o.glow) { const gr = e.createRadialGradient(x - r * .35, y - r * .4, 0, x - r * .35, y - r * .4, r * .7); gr.addColorStop(0, rgba('#ffffff', .6 * o.glow)); gr.addColorStop(1, rgba('#bfe8ff', 0)); e.fillStyle = gr; e.beginPath(); e.arc(x - r * .35, y - r * .4, r * .7, 0, TAU); e.fill(); }
}

// kid, waist-up, running toward camera (q view). Origin = cranium centre. ph = run phase 0..1 (4-drawing cycle), arm holding the glass up
export function kidRunBust(g, e, P, o = {}) {
  const S = sk(P, true), rim = o.rim ? { c: P.rimC, d: o.rim } : null, ph = o.ph || 0;
  const sw = Math.sin(ph * TAU), bob = Math.abs(Math.cos(ph * TAU)) * -8;
  g.save(); g.translate(0, bob);
  // coat body
  for (const k of [0, 1]) { const sp = flutter(60 + k * 14, 124, -.35 - k * .25, 130 - k * 30, 10, 14, 1.2, ph * TAU * 2 + k, -10); cel(g, ribbon(sp, u => (1 - u) * 40 + 10), { f: P.scarf.f, s: P.scarf.s, so: SO(4), l: P.scarf.l, lw: LS }); }
  cel(g, [[-116, 150], [-80, 112], [80, 112], [116, 150], [112, 300], [118, 420], [-118, 420], [-112, 300]], { f: P.coat.f, s: P.coat.s, so: SO(14), h: P.coat.h, l: P.coat.l, lw: LW, rim,
    sh: [[[-20, 130], [20, 130], [0, 420], [-40, 420]]] });
  line(g, [[-4, 170], [-10, 420]], P.coat.l, LS);
  for (const k of [0, 1]) { const b = new Path2D(); b.arc(18, 220 + k * 80, 6, 0, TAU); cel(g, b, { f: P.coat.s, l: P.coat.l, lw: LS * .8 }); }
  // swinging far arm (screen right)
  const fa = [96 + sw * 10, 250 - sw * 40];
  cel(g, limb([92, 150], fa, 54, 46), { f: P.coat.f, s: P.coat.s, so: SO(6), l: P.coat.l, lw: LW, rim });
  const fh = new Path2D(); fh.ellipse(fa[0], fa[1] + 20, 24, 22, 0, 0, TAU); cel(g, fh, { f: S.f, s: S.s, so: [4, -3], l: S.l, lw: LS });
  // neck + scarf (mustard, the accent), ends flying back
  cel(g, [[-22, 90], [22, 90], [24, 124], [-24, 124]], { f: S.f, s: S.s, sh: [[[-24, 90], [24, 90], [24, 110], [-24, 110]]], l: S.l, lw: LS });
  cel(g, [[-70, 108], [0, 98], [70, 108], [76, 136], [0, 146], [-76, 136]], { f: P.scarf.f, s: P.scarf.s, so: SO(6), h: P.scarf.h, ho: [0, 4], l: P.scarf.l, lw: LW, rim });
  // coat collar up
  for (const s of [-1, 1]) cel(g, [[s * 40, 130], [s * 100, 118], [s * 92, 190, 1], [s * 30, 200, 1]], { f: P.coat.f, s: P.coat.s, so: [s * -5, -5], h: P.coat.h, l: P.coat.l, lw: LW, rim });
  g.save(); g.translate(0, -8); headKid(g, P, { view: 'q', E: o.E, rim: o.rim }); g.restore();
  // near arm raised, holding the magnifier toward camera (screen left)
  const hand = [-176 - sw * 4, -10 + sw * 6];
  cel(g, limb([-108, 150], [-150, 60], 58, 50), { f: P.coat.f, s: P.coat.s, so: SO(6), l: P.coat.l, lw: LW, rim });
  cel(g, limb([-150, 60], hand, 50, 44), { f: P.coat.f, s: P.coat.s, so: SO(6), l: P.coat.l, lw: LW, rim });
  magnifier(g, e, P, hand[0] - 10, hand[1] - 120, 84, Math.PI * .45, { glow: o.glow ?? .6 });
  const hh = new Path2D(); hh.ellipse(hand[0], hand[1] - 8, 26, 24, 0, 0, TAU); cel(g, hh, { f: S.f, s: S.s, so: [4, -3], l: S.l, lw: LS });
  g.restore();
}

// kid full body side view, facing +x. Hips at (0,0). pose: 'skid' | 'run' (ph 0..1) | 'stand' | 'turn'
// forward kinematics: angles from vertical, positive = forward (+x)
const fk = (o, L, a) => [o[0] + Math.sin(a) * L, o[1] + Math.cos(a) * L];
export function kidSide(g, e, P, o = {}) {
  const S = sk(P, true), rim = o.rim ? { c: P.rimC, d: o.rim } : null, pose = o.pose || 'stand', ph = o.ph || 0;
  const Lt = 112, Ls = 108, Lu = 92, Lf = 86;
  let lean = 0, L = [[0, 0], [0, 0]], A = [[0, .3], [0, .3]], bob = 0;
  if (pose === 'run') {
    const f = ph * TAU; lean = .22; bob = -Math.abs(Math.sin(f)) * 16;
    for (const k of [0, 1]) { const q = f + k * Math.PI; L[k] = [.75 * Math.sin(q), .25 + 1.25 * Math.max(0, Math.sin(q + 1.1))]; A[k] = [-.9 * Math.sin(q), 1.5]; }
  } else if (pose === 'skid') { lean = -.34; L = [[.95, .05], [.2, .7]]; A = [[-2.3, .5], [-2.0, .7]]; }
  else if (pose === 'gulp') { lean = -.08; L = [[.1, .05], [-.05, .05]]; A = [[.25, 1.9], [.15, 1.7]]; }
  else { L = [[.06, .02], [-.06, .02]]; A = [[.1, .3], [-.1, .3]]; }
  g.save(); g.translate(0, bob); g.rotate(lean);
  const legPts = k => { const kn = fk([0, 0], Lt, L[k][0]), ft = fk(kn, Ls, L[k][0] - L[k][1]); return [kn, ft]; };
  const armPts = k => { const sh = [6, -178], el = fk(sh, Lu, A[k][0]), wr = fk(el, Lf, A[k][0] + A[k][1]); return [sh, el, wr]; };
  const dark = c => mix(c, '#1a1030', .3);
  const leg = (k, far) => {
    const [kn, ft] = legPts(k);
    cel(g, limb([0, 0], kn, 50, 42), { f: far ? dark(P.shorts.f) : P.shorts.f, s: P.shorts.s, so: SO(4), l: P.shorts.l, lw: LW });
    cel(g, limb(kn, ft, 32, 28), { f: far ? dark(P.sock.f) : P.sock.f, s: P.sock.s, so: SO(4), l: P.sock.l, lw: LS });
    const a = L[k][0] - L[k][1], c = Math.cos(a), s = Math.sin(a);   // shoe follows the shin
    g.save(); g.translate(ft[0], ft[1]); g.rotate(-a * .6);
    cel(g, [[-20, -8], [26, -8], [44, 8, 1], [40, 18], [-22, 18, 1]], { f: far ? dark(P.kshoe.f) : P.kshoe.f, s: P.kshoe.s, so: [0, -3], h: P.kshoe.h, l: P.kshoe.l, lw: LP });
    g.restore();
  };
  const arm = (k, far) => {
    const [sh, el, wr] = armPts(k);
    const st = { f: far ? dark(P.coat.f) : P.coat.f, s: P.coat.s, so: SO(5), l: P.coat.l, lw: LW, rim: far ? null : rim };
    cel(g, limb(sh, el, 40, 36), st); cel(g, limb(el, wr, 36, 32), st);
    const h = new Path2D(); h.ellipse(wr[0], wr[1], 17, 16, 0, 0, TAU); cel(g, h, { f: far ? dark(S.f) : S.f, s: S.s, so: [3, -3], l: S.l, lw: LS });
    return wr;
  };
  leg(1, true); arm(1, true);
  // scarf tail behind
  const tail = pose === 'skid' ? Math.PI * 1.35 : pose === 'gulp' ? Math.PI * .1 : Math.PI * 1.08;
  const sp = flutter(-30, -196, tail, 100, 9, 10, 1, ph * TAU * 2, pose === 'gulp' ? 0 : -8);
  cel(g, ribbon(sp, u => (1 - u) * 30 + 8), { f: P.scarf.f, s: P.scarf.s, so: SO(4), l: P.scarf.l, lw: LS, rim });
  leg(0, false);
  // coat: chubby torso + skirt (flares back when running)
  const fl = pose === 'run' ? -26 + Math.sin(ph * TAU * 2) * 8 : pose === 'skid' ? 22 : 0;
  cel(g, [[-60, -196], [46, -200], [70, -120], [70, -10], [66, 60], [-68 + fl, 74], [-76, -40], [-74, -140]], { f: P.coat.f, s: P.coat.s, so: SO(10), h: P.coat.h, l: P.coat.l, lw: LW, rim,
    sh: [[[-74 + fl, 20], [-10, 20], [-68 + fl, 74]]] });
  line(g, [[52, -180], [60, 56]], P.coat.l, LS);
  cel(g, [[-74, -30], [70, -34], [70, -14], [-74, -10]], { f: P.coat.s, l: P.coat.l, lw: LS });
  cel(g, [[-48, -212], [44, -214], [50, -186], [-52, -182]], { f: P.scarf.f, s: P.scarf.s, so: SO(4), h: P.scarf.h, l: P.scarf.l, lw: LW, rim });
  const wr = arm(0, false);
  if (o.glass) magnifier(g, e, P, wr[0] + 34, wr[1] - 50, 40, Math.PI * .7, { glow: 0 });
  g.save(); g.translate(14, -300); headKid(g, P, { view: 'side', E: o.E, rim: o.rim, noHat: o.noHat }); g.restore();
  g.restore();
}

// "tôi": POV forearms pumping at the bottom of the frame. ph = run phase
export function povArms(g, P, W, H, ph, o = {}) {
  const S = sk(P), s = Math.sin(ph * TAU);
  for (const side of [-1, 1]) {
    const k = side * s + .3; if (k < 0) continue;
    const fx = W / 2 + side * (330 - k * 80), fy = H - 90 - k * 300;
    cel(g, limb([W / 2 + side * 600, H + 320], [fx + side * 30, fy + 40], 330, 210), { f: P.hoodie.f, s: P.hoodie.s, so: [side * 18, 0], h: P.hoodie.h, l: P.hoodie.l, lw: LW * 1.8 });
    const F = new Path2D(); F.ellipse(fx, fy, 96, 104, side * .25, 0, TAU);
    cel(g, F, { f: S.f, s: S.s, so: [side * 12, 8], h: S.h, ho: [-side * 6, -8], l: S.l, lw: LS * 1.8 });
    for (const j of [0, 1, 2]) line(g, [[fx - side * 70, fy - 50 + j * 34], [fx + side * 34, fy - 56 + j * 34]], mix(S.l, S.f, .35), LS * 1.6);
    cel(g, [[fx + side * 40, fy - 70], [fx + side * 96, fy - 30], [fx + side * 90, fy + 10, 1], [fx + side * 40, fy - 20]], { f: S.f, s: S.s, so: [side * 4, 4], l: S.l, lw: LS * 1.6 });
  }
}
