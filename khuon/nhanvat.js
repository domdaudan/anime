// Bộ vẽ nhân vật chung (80s cel; thân tới đùi bằng than.js): mặt, mắt, lông mày, miệng, mũi, cổ, các lớp tóc. Thiết kế riêng của từng nhân vật nằm trong nv/<tên>.js.
// Phần chung chép nguyên từ head80.js của gốc (lemo-opuscar @ 439b98a, MIT); khác gốc: kiểu mi ('nu' | 'nam') lấy từ thiết kế, hình khối tóc và đồ trên người lấy từ thiết kế.
// Toạ độ cục bộ giống head80: tâm hộp sọ (0,0), bán kính 80; đỉnh đầu -80, tâm mắt +22, chân mũi +54, miệng +74, cằm +114. Mặt nhìn sang phải màn hình.
import { cel, path, poly, ribbon, flutter, line, TAU, rgba, mix, LWK } from './cel.js';
import { khoiThan, canhKhung } from './than.js';   // thân: khối 3D chung (NV.dang), móc than vẽ áo lên k.K; cảnh báo khi khung lộ mép dưới thân
import { chuanBiTay } from './tay.js';
import { veChan, tuChan } from './chan.js';   // chân: o.chan = tên tư thế chân (chan.js TU_THE_CHAN: dung | tan | buoc-toi) hoặc { P, T }   // cánh tay: o.tay = tên tư thế (tu-the.js) hoặc { P, T }; o.tayK = độ phối cảnh

const LW = 1.5;                  // base line width (local units)
const LS = LW * .78, LH = LW * 1.05, LP = LW * 1.25;   // skin / hair / props

// ——— expression presets ———  brow: [inner-end dy, outer-end dy, arch] (positive = down)
export const EXPR = {
  neutral: { open: 1, lid: 0, brow: [0, 0, 2], mouth: 'closed' },
  determined: { open: .95, lid: .34, brow: [6, -3, 1], mouth: 'set', look: [.3, 0] },
  panting: { open: .55, lid: .5, brow: [-6, 5, 1.5], mouth: 'pant', look: [0, .25], sweat: true, blush: .45, shoulders: -10 },
  smile: { open: .72, lid: .1, brow: [-3, -1, 3], mouth: 'smile', smileEyes: true },
  smileopen: { open: .74, lid: .08, brow: [-4, -2, 3.5], mouth: 'smileopen', smileEyes: true },
  surprised: { open: 1.12, lid: -.25, brow: [-9, -7, 4.5], mouth: 'oh', iris: .78 },
  talk: { open: 1, lid: .1, brow: [0, 0, 2], mouth: 'talk' },
  closed: { open: 0, lid: 0, brow: [0, 0, 2], mouth: 'closed' },
};

// mi: thiết kế đặt mat.mi = "nam" thì mi đuôi mắt ngắn, không có 3 sợi mi vểnh
// ——— eyes ———
function eye(g, P, cx, cy, w, h, dir, fs, E, detail) {
  const nam = E.mi === 'nam';
  const open = Math.max(0, E.open ?? 1), lid = E.lid || 0, W2 = w / 2, lash = P.lash || P.hair.l;
  const X = u => cx + dir * u * W2;                    // u: -1 inner corner → +1 outer corner
  const inY = cy + h * .1, outY = cy - h * .08 - (E.smileEyes ? h * .06 : 0);
  const topY = cy - h * .5 * open + lid * h * .32;
  const botY = cy + h * .47 * Math.min(1, open + .25) - (E.smileEyes ? h * .3 : 0);
  if (open > .08) {
    const WP = path([[X(-1), inY, 1], [X(-.4), topY + h * .05], [X(.3), topY], [X(1), outY, 1], [X(.45), botY], [X(-.4), botY - h * .02]], true);
    g.save(); g.clip(WP);
    g.fillStyle = P.white_eye; g.fill(WP);
    g.fillStyle = mix(P.white_eye, P.skin.s, .55); g.fillRect(cx - w, topY - 6, w * 2, h * .22 + 6);   // upper-eyelid cast shadow
    const sc = E.iris || 1, iw = w * .25 * sc * (fs < 1 ? .92 : 1), ih = h * .46 * sc;
    const ix = cx + dir * W2 * .04 + (E.look?.[0] || 0) * w * .15, iy = cy + h * .08 + (E.look?.[1] || 0) * h * .14;
    const IR = new Path2D(); IR.ellipse(ix, iy, iw, ih, 0, 0, TAU);
    g.fillStyle = P.eye.f; g.fill(IR);
    g.save(); g.clip(IR);
    g.fillStyle = P.eye.s; g.fillRect(ix - iw, iy - ih, iw * 2, ih * .95);                 // dark upper part
    g.fillStyle = mix(P.eye.s, lash, .5); g.fillRect(ix - iw, iy - ih, iw * 2, ih * .38);     // darkest band at the top
    g.fillStyle = mix(P.eye.l, lash, .3); g.beginPath(); g.ellipse(ix, iy - ih * .02, iw * .46, ih * .52, 0, 0, TAU); g.fill();   // pupil
    g.fillStyle = P.eye.h; g.beginPath(); g.ellipse(ix, iy + ih * .9, iw * 1.05, ih * .52, 0, 0, TAU); g.fill();                    // bright crescent at the bottom
    g.fillStyle = mix(P.eye.h, '#ffffff', .45); g.beginPath(); g.ellipse(ix, iy + ih * 1.05, iw * .7, ih * .32, 0, 0, TAU); g.fill();
    if (E.reflect) { g.strokeStyle = rgba(E.reflect, .85); g.lineWidth = iw * .18; g.beginPath(); g.arc(ix, iy, ih * .72, .3, 1.3); g.stroke(); }
    g.restore();
    g.strokeStyle = mix(P.eye.l, lash, .5); g.lineWidth = LW * .75 * LWK.k; g.stroke(IR);
    g.fillStyle = '#ffffff';   // highlights: large ellipse top-left + small circle bottom-right
    g.beginPath(); g.ellipse(ix - dir * iw * .34, iy - ih * .34, iw * .42, ih * .27, -.5 * dir, 0, TAU); g.fill();
    g.beginPath(); g.arc(ix + dir * iw * .42, iy + ih * .34, iw * .2, 0, TAU); g.fill();
    g.restore();
    // lower lid: a short thin line on the outer side + one faint lower lash
    line(g, [[X(.95), outY + h * .12], [X(.5), botY + 1], [X(.05), botY + 1.5]], mix(P.skin.l, P.skin.f, .35), LS * .8);
  }
  const t = h * .19;
  if (open > .08) {   // thick upper lash line, thickened and flicked up at the outer corner
    cel(g, [[X(-1.03), inY + 1, 1], [X(-.4), topY + h * .05 - t * .6], [X(.3), topY - t * .75], [X(.95), outY - t], [X(nam ? 1.08 : 1.25), outY - t * (nam ? 1.1 : 2.1), 1],
      [X(1.03), outY + t * .5], [X(.3), topY + t * .45], [X(-.4), topY + h * .05 + t * .35], [X(-.98), inY + t * .6, 1]], { f: lash });
    if (!nam) for (let k = 0; k < 3; k++) {   // 3 lashes flicking out at the outer corner
      const u = .55 + k * .2, bx = X(u), by = topY + (outY - topY) * ((u - .3) / .7) - t * .5;
      cel(g, [[bx - dir * 2, by, 1], [bx + dir * (4 + k * 3), by - h * (.16 + k * .05), 1], [bx + dir * 3, by + 1, 1]], { f: lash });
    }
    line(g, [[X(-.25), topY - h * .22], [X(.45), topY - h * .25], [X(1), outY - h * .3]], mix(P.skin.l, P.skin.f, .3), LS * .85);   // double eyelid crease
  } else {   // closed eye (the single drawing of a quick blink)
    cel(g, [[X(-1), inY, 1], [X(0), cy + h * .22], [X(1.05), outY + h * .04], [X(1.22), outY - t, 1], [X(1), outY + t * .8], [X(0), cy + h * .22 + t * .8], [X(-.98), inY + t * .5, 1]], { f: lash });
  }
}
function eyeSide(g, P, cx, cy, w, h, E) {   // full profile: wedge-shaped eye
  const open = Math.max(0, E.open ?? 1), lid = E.lid || 0, lash = P.lash || P.hair.l, nam = E.mi === 'nam';
  const topY = cy - h * .5 * open + lid * h * .32, front = cx + w * .5, back = cx - w * .5;
  const botY = cy + h * .46 - (E.smileEyes ? h * .26 : 0);
  if (open > .08) {
    const WP = path([[back, cy - h * .12, 1], [cx - w * .1, topY], [front, cy + h * .06, 1], [cx, botY]], true);
    g.save(); g.clip(WP); g.fillStyle = P.white_eye; g.fill(WP);
    const ix = cx + w * .2, iy = cy + h * .1, iw = w * .24, ih = h * .46;
    g.fillStyle = P.eye.f; g.beginPath(); g.ellipse(ix, iy, iw, ih, 0, 0, TAU); g.fill();
    g.fillStyle = P.eye.s; g.fillRect(ix - iw, iy - ih, iw * 2, ih * .95);
    g.fillStyle = mix(P.eye.s, lash, .5); g.fillRect(ix - iw, iy - ih, iw * 2, ih * .38);
    g.fillStyle = P.eye.h; g.beginPath(); g.ellipse(ix, iy + ih * .9, iw, ih * .5, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - iw * .15, iy - ih * .32, iw * .45, ih * .24, 0, 0, TAU); g.fill();
    g.restore();
    const t = h * .17;
    cel(g, [[back - w * (nam ? .12 : .35), cy - h * (nam ? .18 : .3) - t * (nam ? .5 : 1), 1], [cx - w * .1, topY - t * .6], [front + w * .04, cy + h * .02, 1], [cx - w * .1, topY + t * .5], [back, cy - h * .06, 1]], { f: lash });
    if (!nam) cel(g, [[back - w * .1, cy - h * .2, 1], [back - w * .5, cy - h * .45, 1], [back - w * .05, cy - h * .12, 1]], { f: lash });
    line(g, [[cx - w * .15, botY], [front - w * .1, cy + h * .26]], mix(P.skin.l, P.skin.f, .3), LS * .8);
    line(g, [[back + w * .05, topY - h * .12], [cx + w * .2, topY - h * .2]], mix(P.skin.l, P.skin.f, .3), LS * .8);
  } else cel(g, [[back - w * .3, cy - h * .12, 1], [cx, cy + h * .2], [front, cy + h * .08, 1], [cx, cy + h * .28], [back, cy + h * .02, 1]], { f: lash });
}
function brow(g, P, ix, iy, ox, oy, B) {   // long thin brow: inner end → outer end, B = [inner dy, outer dy, arch]
  const a = [ix, iy + B[0]], c = [ox, oy + B[1]], m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 - B[2]];
  const col = P.lash || P.hair.l;
  cel(g, [[a[0], a[1] - 1.4, 1], [m[0], m[1] - 1.6], [c[0], c[1] - .2, 1], [m[0], m[1] + 1.2], [a[0], a[1] + 1.4, 1]], { f: col });
}

// ——— mouth (lip shape + inside-of-mouth colour) ———
function mouth(g, P, cx, cy, w, type, fs = 1) {
  const L = cx - w / 2, R = cx + w / 2 * fs;
  const lc = P.skin.l, lip = rgba(P.mouth, .22);
  const lowerLip = (y, ww) => { line(g, [[cx - ww * .6, y], [cx + ww * .5, y]], mix(lc, P.skin.f, .5), LS * .75); };
  if (type === 'closed' || type === 'set') {
    const dn = type === 'set' ? 1.6 : 0;
    line(g, [[L, cy + dn], [cx - w * .12, cy - .6], [cx + w * .06, cy + .2], [R, cy + dn]], lc, LS * 1.05);
    lowerLip(cy + 5.5, w * .2);
  } else if (type === 'smile') {
    line(g, [[L - 1, cy - 3], [cx - w * .15, cy + 1.6], [cx + w * .1, cy + 1.6], [R + 1, cy - 3]], lc, LS * 1.05);
    lowerLip(cy + 6.5, w * .16);
  } else {
    let pts, teeth = 0, tongue = 0, bot;
    if (type === 'smileopen') { pts = [[L - 1, cy - 3, 1], [cx, cy - 2], [R + 1, cy - 3, 1], [cx + w * .2, cy + 6], [cx, cy + 10], [cx - w * .22, cy + 6]]; teeth = 1; tongue = 1; bot = cy + 10; }
    else if (type === 'pant') { pts = [[L + 1, cy + 1, 1], [cx, cy - 2], [R - 1, cy + 1, 1], [cx + w * .2, cy + 14], [cx, cy + 17], [cx - w * .22, cy + 14]]; teeth = 1; tongue = 1; bot = cy + 17; }
    else if (type === 'oh') { pts = [[cx - w * .24, cy + 3], [cx, cy - 4], [cx + w * .22, cy + 3], [cx + w * .16, cy + 14], [cx - w * .16, cy + 14]]; bot = cy + 14; }
    else { pts = [[L + 3, cy, 1], [cx, cy - 1], [R - 3, cy, 1], [cx + w * .08, cy + 7], [cx - w * .1, cy + 7]]; tongue = .8; bot = cy + 7; }   // talk
    const MP = path(pts, true);
    g.save(); g.clip(MP); g.fillStyle = '#5a1a2a'; g.fill(MP);
    if (tongue) { g.fillStyle = '#e0707a'; g.beginPath(); g.ellipse(cx, bot + 1, w * .28, 6, 0, 0, TAU); g.fill(); }
    if (teeth) { g.fillStyle = '#ffffff'; g.fillRect(cx - w, cy - 8, w * 2, 10.5); }
    g.restore();
    g.strokeStyle = lc; g.lineWidth = LS * 1.05 * LWK.k; g.lineJoin = 'round'; g.stroke(MP);
    lowerLip(bot + 4.5, w * .14);
  }
}

// hair lock: two root points → tip; bend curves it to one side
function lock(x0, y0, x1, y1, tx, ty, bend = 0) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = tx - mx, dy = ty - my, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return [[x0, y0], [x0 + dx * .55 + nx * bend, y0 + dy * .55 + ny * bend], [tx, ty, 1], [x1 + dx * .5 + nx * bend * .7, y1 + dy * .5 + ny * bend * .7], [x1, y1]];
}
// Angel ring (天使の輪, hair sheen): one continuous jagged highlight band following the cranium curve (smooth arc on top, zigzag below)
function halo(g, P, cx, cy, rx, ry, a0, a1, th, teeth, tilt = 0) {
  const up = [], dn = [];
  for (let i = 0; i <= teeth * 2; i++) {
    const u = i / (teeth * 2), a = a0 + (a1 - a0) * u;
    const env = Math.sin(u * Math.PI) * .7 + .3;
    up.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry + Math.sin(a) * tilt]);
    const depth = th * env * (i % 2 ? 1.9 : .55);
    dn.push([cx + Math.cos(a) * (rx - depth * .15), cy + Math.sin(a) * ry + depth + Math.sin(a) * tilt]);
  }
  g.fillStyle = mix(P.hair.h, '#ffffff', .3);
  g.beginPath(); up.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); for (let i = dn.length - 1; i >= 0; i--) g.lineTo(dn[i][0], dn[i][1]); g.closePath(); g.fill();
}

// ——— outlines per angle ———
const VIEWS = {
  front: {
    face: [[-66, -40], [-67, 4], [-64, 36], [-57, 64], [-44, 88], [-24, 105], [0, 114], [24, 105], [44, 88], [57, 64], [64, 36], [67, 4], [66, -40], [36, -64], [-36, -64]],
    neck: [[-27, 76], [27, 76], [30, 138], [-30, 138]],
    chinShadow: [[-40, 74], [40, 74], [40, 92], [24, 105], [0, 115], [-24, 105], [-40, 92]],
    farShade: [[90, 26], [90, 120], [26, 108], [44, 92], [54, 70], [60, 46], [64, 26]],
    eyes: [{ x: -38, y: 22, w: 40, h: 36, dir: -1, fs: 1 }, { x: 38, y: 22, w: 40, h: 36, dir: 1, fs: 1 }],
    brows: [[-16, -6, -56, -4], [16, -6, 56, -4]],
    nose: P => g => { g.fillStyle = P.skin.s; g.beginPath(); g.moveTo(3, 40); g.lineTo(7, 53); g.lineTo(1, 55); g.closePath(); g.fill(); line(g, [[-3, 55], [3, 55.5]], P.skin.l, LS); },
    mouth: { x: 0, y: 74, w: 24, fs: 1 },
    blush: [[-42, 48, 13, 4.5], [42, 48, 13, 4.5]],
    cup: [-72, 26],
  },
  q: {
    face: [[-64, -44], [-67, -4], [-66, 30], [-60, 60], [-46, 86], [-24, 104], [4, 114], [24, 108], [38, 94], [46, 78], [48, 64], [53, 46], [55, 30], [50, 16], [53, 0], [54, -40], [18, -64], [-36, -64]],
    neck: [[-36, 66], [12, 90], [16, 138], [-40, 138]],
    chinShadow: [[-46, 64], [20, 64], [20, 96], [4, 115], [-24, 104], [-46, 86]],
    farShade: [[90, 30], [90, 120], [18, 112], [34, 98], [41, 82], [44, 68], [47, 54], [51, 42], [55, 30]],
    eyes: [{ x: -21, y: 22, w: 44, h: 38, dir: -1, fs: 1 }, { x: 35, y: 20, w: 26, h: 35, dir: 1, fs: .6 }],
    brows: [[0, -4, -42, -2], [24, -6, 48, -1]],
    nose: P => g => { g.fillStyle = P.skin.s; g.beginPath(); g.moveTo(42, 42); g.lineTo(45, 51); g.lineTo(39, 55); g.lineTo(39, 49); g.closePath(); g.fill(); line(g, [[38, 55.5], [44, 53]], P.skin.l, LS); },
    mouth: { x: 24, y: 75, w: 22, fs: .7 },
    blush: [[-30, 48, 14, 4.5], [44, 46, 6, 3.5]],
    cup: [-60, 26],
  },
  side: {
    face: [[60, -50], [72, -24], [75, -2], [70, 14], [75, 30], [83, 47, 1], [77, 52], [78, 59], [80, 64], [75, 69], [78, 74], [72, 84], [76, 98, 1], [62, 111], [30, 106], [4, 90], [-8, 60], [-10, 20], [18, -52]],
    neck: [[-12, 60], [16, 100], [12, 126], [-36, 126]],
    chinShadow: [[-20, 58], [50, 58], [62, 111], [30, 106], [4, 90]],
    farShade: [[-40, -60], [8, -60], [2, 0], [-4, 40], [0, 70], [-40, 90]],
    eyes: [{ x: 58, y: 22, w: 26, h: 36, side: true }],
    brows: [[52, -4, 72, -3]],
    nose: P => g => { line(g, [[72, 49], [76, 50]], P.skin.l, LS); },
    mouth: null,
    blush: [[58, 50, 9, 3.5]],
    cup: [-4, 26],
  },
};

export { VIEWS, LW, LS, LH, LP, lock, eye, eyeSide, brow, mouth };

// ——— bảng màu theo ánh sáng (色指定) cho một nhân vật: nhận bảng màu ban ngày, đổi sang đêm / bình minh / bóng / ngược sáng như pal.js ———
// rieng: { night: { skin: {...}, blush }, ... } là màu chỉ định tay cho từng ánh sáng (đè lên kết quả nhân tự động)
import { LIGHTS } from './pal.js';
const mul = (c, m) => '#' + [1, 3, 5].map((i, k) => Math.max(0, Math.min(255, Math.round(parseInt(c.substr(i, 2), 16) * m[k])))).map(x => x.toString(16).padStart(2, '0')).join('');
export function bangMau(base, rieng = {}) {
  const out = {};
  for (const [ten, L] of Object.entries(LIGHTS)) {
    const P = {};
    for (const [k, v] of Object.entries(base)) {
      if (typeof v === 'string') { P[k] = mul(v, L.lit); continue; }
      P[k] = {}; for (const [kk, c] of Object.entries(v)) P[k][kk] = mul(c, kk === 's' ? L.shade : kk === 'l' ? L.line : L.lit);
    }
    for (const [k, v] of Object.entries(rieng[ten] || {})) P[k] = typeof v === 'string' ? v : { ...P[k], ...v };
    out[ten] = P;
  }
  return out;
}

// ——— vẽ một nhân vật ———
// NV: thiết kế (nv/<tên>.js): mau (bảng màu theo ánh sáng), mat ({ mi, views: { front|q|side: đè hình mặt, mắt, miệng, mũi, cổ của VIEWS } }), toc ({ front|q|side: back, cap, locks, strays, side, halo, fringeShade }), bieucam (biểu cảm riêng), mieng (kiểu miệng riêng: { ten: (g, P, k) => … }), móc sau / than / co / giua / truoc.
// P: bảng màu đã chọn ánh sáng (NV.mau.night...). o: giống head80 (view, expr, E, look, open, mouth, lid, ph, wind, rim, skinRim, light, body, neck, neckEnd, blush, detail, reflect)
// Thứ tự lớp (giống head80): NV.sau → tóc sau → [tay xa] → NV.than → cổ → NV.co → mặt, má, mũi, miệng, mắt → mũ tóc → NV.giua → tóc hai bên → lớp tối giữa các lọn → lọn mái → sợi lẻ → vầng sáng tóc → lông mày → mồ hôi → NV.truoc → [tay lên mặt]. Tay trước ngực vẽ ngay sau NV.co
// Mỗi móc nhận (g, P, k) với k = { view, V (hình mặt theo góc), T (tóc theo góc), E (biểu cảm), o, ph, wind, lx, ly, SO, hairSt, tai: [x,y], K: khối thân than.js (vien, F, dai, cx, hw) }
// Cổ cho tóc ngắn ở góc nghiêng: cổ head80 hở sau gáy (tóc dài che), tóc ngắn thì cổ phải nối lên tận chân sọ.
// Dùng trong thiết kế: toc.side.neck = CO_TOC_NGAN.side, kèm toc.side.gay = hình chân tóc gáy phủ lên cổ.
export const CO_TOC_NGAN = { side: [[-12, 60], [16, 100], [12, 126], [-40, 126], [-44, 100], [-51, 66], [-58, 28], [-20, 22]] };

export function nhanvat(g, NV, P, o = {}) {
  const view = o.view || 'q', V = { ...VIEWS[view], ...(NV.mat?.views?.[view] || {}) }, Hh = NV.toc[view];
  const E = { ...(NV.bieucam?.[o.expr] || EXPR[o.expr || 'neutral']), mi: NV.mat?.mi, ...(o.E || {}) };
  if (o.reflect) E.reflect = o.reflect;
  if (o.look) E.look = o.look;
  if (o.open != null) E.open = o.open;
  if (o.mouth) E.mouth = o.mouth;
  if (o.lid != null) E.lid = o.lid;
  const ph = o.ph || 0, wind = o.wind ?? .4, rim = o.rim;
  const hairSt = { f: P.hair.f, s: P.hair.s, h: P.hair.h, l: P.hair.l, lw: LH, rim };
  const lx = o.light?.[0] ?? -1, ly = o.light?.[1] ?? -.8;
  const SO = k => [lx * k, ly * k];
  const k = { view, V, T: Hh, E, o, ph, wind, lx, ly, SO, hairSt, tai: V.cup, K: khoiThan(NV, view, E.shoulders || 0) };
  const lf = Math.sin(ph * TAU) * 2 * wind;
  const locks = Hh.locks || [], sides = Hh.side || [], strays = Hh.strays || [];
  // o.nghieng (độ): thân trên nghiêng quanh khớp hông trong mặt phẳng hình, chân vẫn đứng yên (vẽ ngược lại góc nghiêng).
  // Góc ngang: nghiêng tới (+) / ngả ra sau (−), đúng 3D vì trục nghiêng vuông góc với mặt hình. Góc chính diện: nghiêng sang bên (né đòn).
  const ngh = (o.nghieng || 0) * Math.PI / 180, HONG = [k.K.dx || 0, 740];
  k.nghieng = ngh; k.hong = HONG;
  g.save();
  if (ngh) { g.translate(HONG[0], HONG[1]); g.rotate(ngh); g.translate(-HONG[0], -HONG[1]); }
  // 1 tóc sau
  NV.sau?.(g, P, k);
  if (Hh.back) cel(g, Hh.back, { ...hairSt, f: P.hair.s, so: SO(10), s: mix(P.hair.s, '#000000', .25) });
  // 2 thân + cổ + đồ quanh cổ
  const tay = o.tay && o.body !== false ? chuanBiTay(g, NV, P, k, o) : () => {};
  tay('sau');   // tay xa máy: sau thân
  if (o.body !== false && NV.than) {
    // chân (chan.js) vẽ trước thân: thân dừng ở k.K.chan (ngay dưới đai nếu mặc quần) và phủ lên mép trên của quần
    let day = null;
    if (o.chan) { g.save(); if (ngh) { g.translate(HONG[0], HONG[1]); g.rotate(-ngh); g.translate(-HONG[0], -HONG[1]); } day = veChan(g, NV, P, k, o); g.restore(); }
    if (day) k.K.chan = tuChan(NV);
    NV.than(g, P, k);
    if (o.canhKhung !== false) canhKhung(g, NV.ten || '?', view, day || undefined);
  }
  if (o.neck !== false) cel(g, poly((Hh.neck || V.neck).map(([x, y]) => [x, Math.min(y, o.neckEnd ?? 999)])), { f: P.skin.f, s: P.skin.s, l: P.skin.l, lw: LS, sh: [V.chinShadow] });
  // tóc ngắn: chân tóc gáy phủ lên cổ (head80 không cần vì tóc dài che kín sau gáy)
  if (Hh.gay) cel(g, Hh.gay, { ...hairSt, f: P.hair.s, so: SO(10), s: mix(P.hair.s, '#000000', .25) });
  if (o.body !== false) NV.co?.(g, P, k);
  tay('than');   // tay trước ngực
  // 3 mặt
  cel(g, V.face, { f: P.skin.f, s: P.skin.s, l: P.skin.l, lw: LS, h: P.skin.h, sh: o.light ? [] : [V.farShade], so: o.light ? SO(12) : null,
    rim: o.skinRim ? { c: o.skinRim, d: [-lx * 2.5, -ly * 2] } : null,
    clipFn: gg => {   // bóng mái đổ lên trán (theo mép dưới của mái)
      gg.fillStyle = mix(P.skin.f, P.skin.s, .7);
      for (const L of locks) { const [x0, y0, x1, y1, tx, ty, b] = L; gg.fill(path(lock(x0 - 4, y0 + 8, x1 + 6, y1 + 8, tx + 3, ty + 9, b))); }
      gg.fillRect(-120, -120, 240, Hh.fringeShade ?? (view === 'side' ? 58 : 62));
    } });
  for (const [x, y, rx, ry] of V.blush) { g.fillStyle = rgba(P.blush, (o.blush ?? E.blush ?? .2)); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); }
  // 4 nét mặt
  V.nose(P)(g);
  if (NV.mieng?.[E.mouth]) NV.mieng[E.mouth](g, P, k);   // kiểu miệng riêng của nhân vật
  else if (V.mouthFn) V.mouthFn(g, P, E.mouth, k);   // thiết kế tự vẽ miệng ở góc này (mặt dài, ria che…)
  else if (V.mouth) mouth(g, P, V.mouth.x, V.mouth.y, V.mouth.w, E.mouth, V.mouth.fs);
  else sideMouth(g, P, E.mouth);
  for (const ey of V.eyes) { if (ey.side) eyeSide(g, P, ey.x, ey.y, ey.w, ey.h, E); else eye(g, P, ey.x, ey.y, ey.w, ey.h, ey.dir, ey.fs, E, o.detail); }
  // 5 tóc: mũ tóc → (móc giữa) → tóc hai bên → lớp tối giữa các lọn → lọn mái → sợi lẻ → vầng sáng
  cel(g, Hh.cap, { ...hairSt, so: SO(10) });
  NV.giua?.(g, P, k);
  for (const L of sides) { const [x0, y0, x1, y1, tx, ty, b] = L; const sw = Math.sin(ph * TAU) * 4 * wind; cel(g, lock(x0, y0, x1, y1, tx - 10 * wind + sw, ty, b), { ...hairSt, so: SO(7) }); }
  g.save(); g.fillStyle = P.hair.s; for (const L of locks) { const [x0, y0, x1, y1, tx, ty, b] = L; g.fill(path(lock(x0 - 10, y0, x1 + 10, y1, tx, ty + 3 + lf, b))); } g.restore();
  const lockSt = { ...hairSt, l: mix(P.hair.l, P.hair.s, .45), lw: LH * .6 };
  for (const L of locks) { const [x0, y0, x1, y1, tx, ty, b] = L; cel(g, lock(x0, y0, x1, y1, tx, ty + lf, b), { ...lockSt, so: SO(6) }); }
  for (const [x0, y0, tx, ty, b] of strays) cel(g, lock(x0 - 2, y0, x0 + 2, y0, tx, ty + lf, b), { f: P.hair.f, l: mix(P.hair.l, P.hair.s, .3), lw: LH * .6 });
  const hz = Hh.halo;
  if (hz) {
    g.save(); const HC = new Path2D(); HC.addPath(path(Hh.cap)); for (const L of locks) { const [x0, y0, x1, y1, tx, ty, b] = L; HC.addPath(path(lock(x0, y0, x1, y1, tx, ty + lf, b))); }
    g.clip(HC); halo(g, P, hz[0], hz[1], hz[2], hz[3], hz[4], hz[5], hz[6], hz[7]);
    g.restore();
  }
  // lông mày vẽ đè lên mái (quy ước "mái trong suốt" để luôn thấy cảm xúc)
  for (const b of V.brows) brow(g, P, b[0], b[1], b[2], b[3], E.brow || [0, 0, 2]);
  if (E.sweat) { const sx = view === 'side' ? 40 : view === 'q' ? -58 : -62; cel(g, [[sx, -16, 1], [sx + 7, 0], [sx, 6], [sx - 7, 0]], { f: '#e8f8ff', l: '#4a6a98', lw: LS, h: '#ffffff', hi: [[[sx - 3, -2], [sx - 1, -6], [sx - 4, 2]]] }); }
  // 6 đồ đeo trên đầu (kính, tai nghe, kẹp tóc, mũ…)
  NV.truoc?.(g, P, k);
  tay('mat');   // tay đưa lên mặt: đè lên kính, tóc
  g.restore();
}
function sideMouth(g, P, type) {
  const lc = P.skin.l;
  if (type === 'closed' || type === 'set') { line(g, [[69, 69], [77, 69]], lc, LS * 1.05); }
  else if (type === 'smile') line(g, [[67, 66], [71, 70], [77, 69]], lc, LS * 1.05);
  else { const MP = path([[69, 67, 1], [78, 66], [76, type === 'pant' ? 79 : 75], [70, 74]], true); g.fillStyle = '#5a1a2a'; g.fill(MP); g.strokeStyle = lc; g.lineWidth = LS * LWK.k; g.stroke(MP); }
}
