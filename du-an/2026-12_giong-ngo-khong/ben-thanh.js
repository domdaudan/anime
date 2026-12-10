// Chợ Bến Thành ban đêm (riêng phim "Đêm Bến Thành"): nền vẽ một lần lúc tải (ảnh màu + ảnh phát sáng đi cặp, như bg.js của gốc),
// cộng các đạo cụ cel vẽ mỗi khung: mặt đồng hồ tháp (kim chạy), sạp trái cây, mâm đào, đòn gánh, cây tre.
// Mặt tiền: cổng Nam có tháp đồng hồ ở giữa, chữ BẾN THÀNH sáng đỏ dưới đồng hồ, hai cánh thấp có cửa vòm, mái ngói phía sau.
import { canvas, cel, poly, path, line, rgba, mix, vgrad, airbrush, rng, TAU, W, H } from './cel.js';

export const BT = { PW: 3000, PH: 820, TX: 1500, DH: [1500, 196], DR: 74 };   // bề ngang / cao ảnh, tâm tháp, tâm + bán kính đồng hồ (toạ độ ảnh)
const TUONG = { f: '#d9b48e', s: '#8c6a7c', top: '#6c5872', l: '#2a1c2a', h: '#ffe2b4' };

export function benThanhPlate() {
  const { PW, PH, TX } = BT;
  const [c, g] = canvas(PW, PH), [ce, e] = canvas(PW, PH);
  e.fillStyle = '#000'; e.fillRect(0, 0, PW, PH);
  const R = rng(77);
  // mái ngói sau (xám tím) kéo dài cả ảnh
  cel(g, poly([[0, 400], [220, 300], [PW - 220, 300], [PW, 400], [PW, PH], [0, PH]]), { f: '#3e3656', s: '#2a2440', l: '#120c1e', lw: 3 });
  for (let x = 60; x < PW; x += 46) line(g, [[x, 312], [x - 30, 400]], rgba('#1a1430', .6), 2);
  // tường có ánh đèn đường hắt từ dưới lên: tối ở trên, ấm ở dưới
  const tuong = (x0, x1, y0) => {
    const gr = g.createLinearGradient(0, y0, 0, PH); gr.addColorStop(0, TUONG.top); gr.addColorStop(.45, TUONG.s); gr.addColorStop(1, TUONG.f);
    g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, PH - y0);
    g.strokeStyle = TUONG.l; g.lineWidth = 3; g.strokeRect(x0, y0, x1 - x0, PH - y0);
    g.fillStyle = mix(TUONG.top, '#ffffff', .15); g.fillRect(x0 - 10, y0 - 14, x1 - x0 + 20, 18); g.strokeRect(x0 - 10, y0 - 14, x1 - x0 + 20, 18);   // gờ mái
  };
  tuong(220, PW - 220, 420);
  tuong(TX - 460, TX + 460, 330);
  // cửa vòm trên hai cánh: một số cửa sáng đèn vàng bên trong
  const vom = (x, y0, y1, w, sang) => {
    const P = path([[x - w, y1, 1], [x - w, y0 + w, 1], [x - w * .7, y0 + w * .3], [x, y0], [x + w * .7, y0 + w * .3], [x + w, y0 + w, 1], [x + w, y1, 1]], true);
    g.fillStyle = sang ? '#ffc870' : '#241a30'; g.fill(P); g.strokeStyle = TUONG.l; g.lineWidth = 3; g.stroke(P);
    if (sang) { e.fillStyle = rgba('#ffb050', .55); e.fill(P); }
    line(g, [[x, y0 + 4], [x, y1]], rgba(TUONG.l, .7), 2); line(g, [[x - w, y0 + w + 20], [x + w, y0 + w + 20]], rgba(TUONG.l, .7), 2);
  };
  for (let x = 300; x < PW - 240; x += 120) { if (Math.abs(x - TX) < 470) continue; vom(x, 500, 640, 32, R() < .3); g.fillStyle = rgba(TUONG.h, .25); g.fillRect(x + 50, 440, 10, PH - 440); }
  for (const x of [TX - 330, TX - 220, TX + 220, TX + 330]) vom(x, 470, 620, 36, R() < .5);
  // cổng lớn dưới tháp + hai cổng phụ: lòng chợ sáng đèn
  const cong = (x, w, y0) => {
    const P = path([[x - w, PH, 1], [x - w, y0 + w * .8, 1], [x - w * .6, y0 + w * .15], [x, y0], [x + w * .6, y0 + w * .15], [x + w, y0 + w * .8, 1], [x + w, PH, 1]], true);
    const gr = g.createLinearGradient(0, y0, 0, PH); gr.addColorStop(0, '#3a2440'); gr.addColorStop(1, '#ffb868');
    g.fillStyle = gr; g.fill(P); g.strokeStyle = TUONG.l; g.lineWidth = 4; g.stroke(P);
    const ge = e.createLinearGradient(0, y0, 0, PH); ge.addColorStop(0, rgba('#ff9040', .1)); ge.addColorStop(1, rgba('#ffb060', .7)); e.fillStyle = ge; e.fill(P);
  };
  cong(TX, 92, 590); cong(TX - 330, 56, 680); cong(TX + 330, 56, 680);
  // tháp đồng hồ: thân vuông, đỉnh mái nhọn, cột cờ
  const tx0 = TX - 120, tx1 = TX + 120;
  { const gr = g.createLinearGradient(0, 60, 0, 330); gr.addColorStop(0, '#5a4a66'); gr.addColorStop(1, TUONG.s); g.fillStyle = gr; g.fillRect(tx0, 70, 240, 270); g.strokeStyle = TUONG.l; g.lineWidth = 3; g.strokeRect(tx0, 70, 240, 270); }
  cel(g, poly([[tx0 - 16, 76], [TX, 18], [tx1 + 16, 76]]), { f: '#4a3e5c', s: '#2e2640', l: TUONG.l, lw: 3 });
  line(g, [[TX, 18], [TX, -60]], '#1a1222', 4);
  g.fillStyle = mix(TUONG.top, '#ffffff', .2); g.fillRect(tx0 - 14, 300, 268, 16);
  // vành đồng hồ (mặt + kim vẽ mỗi khung bằng dongHo)
  const [dx, dy] = BT.DH; g.fillStyle = '#2a1e2e'; g.beginPath(); g.arc(dx, dy, BT.DR + 12, 0, TAU); g.fill();
  // chữ BẾN THÀNH: đỏ sáng dưới đồng hồ, trải ngang khối giữa
  g.save(); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '700 78px "Barlow SC"'; g.letterSpacing = '14px';
  g.lineJoin = 'round'; g.strokeStyle = '#2a0608'; g.lineWidth = 10; g.strokeText('BẾN THÀNH', TX, 420); g.fillStyle = '#ff5a40'; g.fillText('BẾN THÀNH', TX, 420); g.restore();
  e.save(); e.textAlign = 'center'; e.font = '700 78px "Barlow SC"'; e.letterSpacing = '14px'; e.filter = 'blur(6px)'; e.fillStyle = rgba('#ff3020', .95); e.fillText('BẾN THÀNH', TX, 420);
  e.filter = 'none'; e.fillStyle = rgba('#ffb0a0', .8); e.fillText('BẾN THÀNH', TX, 420); e.restore();
  // đèn hắt chân tường
  for (let x = 260; x < PW - 200; x += 240) airbrush(e, x, PH - 20, 90, 140, '#ffb060', .25);
  return { c, e: ce, w: PW, h: PH };
}

// mặt đồng hồ: tâm (x, y), bán kính r, giờ h, phút m, kim giây s (giây, có thể lẻ). Mặt kem phát sáng nhẹ, số La Mã bằng vạch
export function dongHo(g, e, x, y, r, h, m, s, o = {}) {
  const C = new Path2D(); C.arc(x, y, r, 0, TAU);
  g.fillStyle = o.mat || '#f4ead0'; g.fill(C); g.strokeStyle = '#1a1222'; g.lineWidth = Math.max(2, r * .05); g.stroke(C);
  if (e) { airbrush(e, x, y, r * 1.5, r * 1.5, '#fff2c8', o.sang ?? .45); }
  g.save(); g.translate(x, y);
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * TAU, k = i % 5 === 0;
    g.strokeStyle = '#2a1e2a'; g.lineWidth = k ? r * .045 : r * .015;
    g.beginPath(); g.moveTo(Math.sin(a) * r * (k ? .78 : .86), -Math.cos(a) * r * (k ? .78 : .86)); g.lineTo(Math.sin(a) * r * .92, -Math.cos(a) * r * .92); g.stroke();
  }
  const kim = (a, L, w, col) => { g.save(); g.rotate(a); cel(g, poly([[-w, r * .1], [-w * .6, -L * .9], [0, -L], [w * .6, -L * .9], [w, r * .1]]), { f: col, l: '#0a060e', lw: Math.max(1, r * .012) }); g.restore(); };
  kim(((h % 12) + m / 60) / 12 * TAU, r * .5, r * .05, '#1a1222');
  kim(m / 60 * TAU, r * .74, r * .035, '#1a1222');
  g.save(); g.rotate(s / 60 * TAU); g.strokeStyle = '#c8241c'; g.lineWidth = Math.max(1.5, r * .012); g.beginPath(); g.moveTo(0, r * .16); g.lineTo(0, -r * .82); g.stroke(); g.restore();
  g.fillStyle = '#1a1222'; g.beginPath(); g.arc(0, 0, r * .05, 0, TAU); g.fill();
  g.restore();
}

// đào: quả tròn hồng cam, rãnh giữa, lá xanh
export const DAO = { f: '#ffb08c', s: '#e86470', h: '#fff0d8', l: '#5a1e24', la: '#4aa050', laS: '#2a6a34' };
export function quaDao(g, x, y, r, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot);
  cel(g, path([[0, -r * .8], [r * .9, -r * .5], [r, r * .3], [0, r], [-r, r * .3], [-r * .9, -r * .5]], true), { f: DAO.f, s: DAO.s, so: [r * .3, r * .3], h: DAO.h, ho: [-r * .3, -r * .3], l: DAO.l, lw: Math.max(1.2, r * .07) });
  line(g, [[0, -r * .78], [r * .12, 0], [0, r * .6]], rgba(DAO.l, .5), Math.max(1, r * .05));
  cel(g, path([[0, -r * .8], [r * .5, -r * 1.25], [r * .9, -r * 1.05], [r * .4, -r * .78]], true), { f: DAO.la, s: DAO.laS, l: '#0e2a12', lw: Math.max(1, r * .06) });
  g.restore();
}
// mâm (nia tre) có đào: tâm (x, y), bề ngang w, n quả
export function mamDao(g, x, y, w, n = 9, seed = 3) {
  const M = new Path2D(); M.ellipse(x, y, w / 2, w * .13, 0, 0, TAU);
  cel(g, M, { f: '#c8a064', s: '#8a6a3a', l: '#2e1e0c', lw: Math.max(1.5, w * .012) });
  const R = rng(seed), r = w * .1;
  const ch = []; for (let i = 0; i < n; i++) ch.push([x + (R() - .5) * w * .66, y - r * .4 - (R() * .3 + (i > n * .6 ? .7 : 0)) * r]);
  ch.sort((a, b) => a[1] - b[1]).forEach(([px, py], i) => quaDao(g, px, py, r, (R() - .5) * .6));
}
// đòn gánh tre (dài L, nằm nghiêng góc a) — có đốt
export function donGanh(g, x, y, L, a, w = 14) {
  g.save(); g.translate(x, y); g.rotate(a);
  cel(g, poly([[-L / 2, -w / 2], [L / 2, -w * .4], [L / 2, w * .4], [-L / 2, w / 2]]), { f: '#d8b866', s: '#9a7a34', so: [0, w * .25], l: '#3a2a0a', lw: 2 });
  for (let u = -L / 2 + L / 6; u < L / 2; u += L / 6) line(g, [[u, -w / 2], [u, w / 2]], '#6a4e1a', 2);
  g.restore();
}
// cây tre: gốc (x, y), cao L, góc a (0 = dựng đứng), dày w; ngọn có lá. k: mức "mọc" 0..1 (đòn gánh hoá cây tre)
export function cayTre(g, e, x, y, L, a, w, k = 1, drawing = 0) {
  const LL = L * (.15 + .85 * k), R = rng(410 + drawing);
  g.save(); g.translate(x, y); g.rotate(a);
  cel(g, poly([[-w / 2, 0], [-w * .38, -LL], [w * .38, -LL], [w / 2, 0]]), { f: '#7ab84a', s: '#3e7a2a', so: [w * .3, 0], h: '#c8f08a', ho: [-w * .2, 0], l: '#12300e', lw: 3 });
  const dot = Math.max(60, w * 4);
  for (let u = dot; u < LL; u += dot) { const ww = w / 2 - (w * .12) * u / LL; line(g, [[-ww - 3, -u], [ww + 3, -u]], '#1e4a14', 4); }
  if (k > .5) for (let i = 0; i < 14; i++) {   // lá tre: chùm lá dài nhọn ở ngọn và dọc thân trên
    const u = LL * (.55 + R() * .45), s = (R() < .5 ? -1 : 1), len = w * (2.4 + R() * 2) * (k - .5) * 2, an = s * (.6 + R() * .7) + Math.sin(drawing + i) * .08;
    g.save(); g.translate(0, -u); g.rotate(an);
    cel(g, poly([[0, 0], [len * .18, -len * .08], [len, 0], [len * .18, len * .08]].map(([p, q]) => [q, -p])), { f: '#8acc56', s: '#4a8a2e', l: '#12300e', lw: 2 });
    g.restore();
  }
  g.restore();
  if (e && k < 1) airbrush(e, x + Math.sin(a) * LL, y - Math.cos(a) * LL, 140, 140, '#c8ff9a', .5 * (1 - k));
}
// sạp trái cây: mép trước bàn ở (x, y), rộng w. Mái bạt sọc, bóng đèn treo, sọt trái cây. o.do (0..1): bị lật (mái nghiêng, đồ văng)
const BAT = [['#2a6ad0', '#f2eee0'], ['#d02a3a', '#f2eee0'], ['#2a9a5a', '#f2eee0'], ['#e0a020', '#3a2a1a']];
export function sap(g, e, x, y, w, seed = 1, o = {}) {
  const R = rng(seed), [c1, c2] = BAT[seed % BAT.length], hb = w * .42, lat = o.do || 0;
  // chân + mặt bàn gỗ
  g.fillStyle = '#2a1a12'; g.fillRect(x - w / 2 + 8, y, 10, w * .22); g.fillRect(x + w / 2 - 18, y, 10, w * .22);
  cel(g, poly([[x - w / 2, y - 14], [x + w / 2, y - 14], [x + w / 2, y + 10], [x - w / 2, y + 10]]), { f: '#8a5a34', s: '#5a3a1e', so: [0, 8], l: '#1e1008', lw: 2 });
  // sọt trái cây trên bàn (cam, xoài, dưa hấu…) — lật thì văng
  const qua = ['#ff9a2a', '#ffd23a', '#4aa83a', '#d83a4a', '#ffb08c'];
  for (let i = 0; i < 6; i++) {
    const px = x - w * .38 + i * w * .15, col = qua[(i + seed) % qua.length];
    const bx = px + lat * (R() - .3) * w * .8, by = y - 26 - lat * R() * w * .5;
    const C = new Path2D(); C.ellipse(bx, by, w * .055, w * .045, 0, 0, TAU); cel(g, C, { f: col, s: mix(col, '#2a1030', .4), so: [4, 4], l: '#1a0e12', lw: 1.5 });
  }
  // cột + mái bạt sọc
  g.fillStyle = '#1e1418'; g.fillRect(x - w / 2 + 4, y - hb, 8, hb); g.fillRect(x + w / 2 - 12, y - hb, 8, hb);
  g.save(); g.translate(x, y - hb); g.rotate(lat * .5);
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a = -w / 2 - 20 + i * (w + 40) / n, b = a + (w + 40) / n;
    cel(g, poly([[a + 10, -30], [b + 10, -30], [b, 10], [a, 10]]), { f: i % 2 ? c2 : c1, s: mix(i % 2 ? c2 : c1, '#2a1a3a', .35), so: [0, 10], l: '#1a1020', lw: 2 });
    cel(g, path([[a, 10, 1], [b, 10, 1], [(a + b) / 2, 26]], true), { f: i % 2 ? c2 : c1, l: '#1a1020', lw: 2 });
  }
  g.restore();
  // bóng đèn treo dưới mái
  if (!o.tat) { const bx = x + w * .1, by = y - hb + 60 + lat * 140; line(g, [[bx, y - hb + 12], [bx, by - 8]], '#120c10', 2); const B = new Path2D(); B.arc(bx, by, 9, 0, TAU); g.fillStyle = '#fff2c0'; g.fill(B); airbrush(e, bx, by, 160, 140, '#ffc070', .55); airbrush(g, bx, by + 30, w * .5, 60, '#ffb070', .12); }
}
// đèn lồng đỏ (treo hoặc rơi): tâm (x, y), cỡ r, góc
export function denLong(g, e, x, y, r, a = 0) {
  g.save(); g.translate(x, y); g.rotate(a);
  cel(g, path([[0, -r], [r * .8, -r * .6], [r, 0], [r * .8, r * .6], [0, r], [-r * .8, r * .6], [-r, 0], [-r * .8, -r * .6]], true), { f: '#e2302a', s: '#9a141a', so: [r * .3, 0], l: '#2a0406', lw: 2 });
  g.fillStyle = '#ffd040'; g.fillRect(-r * .4, -r - 6, r * .8, 8); g.fillRect(-r * .4, r - 2, r * .8, 8);
  for (const u of [-.4, 0, .4]) line(g, [[u * r, -r], [u * r * 1.3, 0], [u * r, r]], rgba('#2a0406', .5), 1.5);
  g.restore();
  airbrush(e, x, y, r * 2.2, r * 2.2, '#ff5030', .5);
}
