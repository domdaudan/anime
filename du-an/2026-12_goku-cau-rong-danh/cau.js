// Tấm nền Cầu Rồng (Đà Nẵng) về đêm: trời, núi Sơn Trà, phố bên kia sông Hàn, mặt sông có bóng, cầu có thân rồng vàng uốn lượn, đầu rồng ở cuối.
// Vẽ một lần lúc tải; cảnh chỉ trượt (cel nền). Ảnh màu c + ảnh phát sáng e đi cặp.
import { canvas, W, H, TAU, rgba, vgrad, airbrush, rng, cel, poly } from './cel.js';
import { skylinePlate, reflectPlate } from './bg.js';
import { thanRong, dauRong, thanY } from './chieu.js';

export const LW = 3400, HS = .4;   // rộng tấm nền; tỉ lệ đầu rồng trên cầu
const DECK = 650, WATER = 760, Y0 = DECK - 65;   // mặt cầu; mép nước dưới chân trụ; thân rồng chạm mặt cầu ở đáy sóng
export const CAU = { x1: 820 * 3.5, y0: Y0, A: 95, lam: 820 };
// đầu rồng: cổ (local -260,250) nối vào cuối thân, thân đang đi lên ở x1
export const HEAD = { x: CAU.x1 + 255 * HS, y: thanY(CAU.x1, Y0, CAU.A, CAU.lam) - 245 * HS };

function bridge(LW) {
  const [c, g] = canvas(LW, H), [ec, e] = canvas(LW, H);
  // trụ cầu xuống nước
  for (let x = 140; x < LW; x += 410) {
    cel(g, poly([[x - 26, DECK + 20], [x + 26, DECK + 20], [x + 34, WATER + 6], [x - 34, WATER + 6]]), { f: '#2a2444', s: '#1a1630', sh: [[[x, DECK + 20], [x + 26, DECK + 20], [x + 34, WATER + 6], [x, WATER + 6]]], l: '#0a0818', lw: 2 });
  }
  // mặt cầu + lan can
  g.fillStyle = '#1c1834'; g.fillRect(0, DECK, LW, 24); g.fillStyle = '#3a3060'; g.fillRect(0, DECK, LW, 4);
  g.fillStyle = '#0a0818'; g.fillRect(0, DECK + 24, LW, 4);
  g.fillStyle = '#2a2448'; for (let x = 0; x < LW; x += 14) g.fillRect(x, DECK - 14, 3, 14);
  g.fillRect(0, DECK - 16, LW, 3);
  // cột đèn trên cầu
  for (let x = 60; x < LW; x += 200) {
    g.fillStyle = '#2a2448'; g.fillRect(x - 2, DECK - 70, 4, 70); g.fillRect(x - 2, DECK - 70, 18, 3);
    g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(x + 16, DECK - 66, 4, 0, TAU); g.fill();
    airbrush(e, x + 16, DECK - 66, 26, 26, '#ffd890', .7); airbrush(e, x + 16, DECK - 8, 40, 10, '#ffd890', .25);
  }
  // thân rồng và đầu rồng
  thanRong(g, e, -40, CAU.x1 + 6, Y0, CAU.A, CAU.lam, 1.1);
  g.save(); g.translate(HEAD.x, HEAD.y); g.scale(HS, HS); dauRong(g, 0, {}); g.restore();
  airbrush(e, HEAD.x + 40, HEAD.y - 10, 170, 120, '#ffb428', .45);
  return { c, e: ec, w: LW, h: H };
}

export function cauPlate() {
  const [c, g] = canvas(LW, H), [ec, e] = canvas(LW, H), R = rng(12);
  e.fillStyle = '#000'; e.fillRect(0, 0, LW, H);
  // trời đêm: chàm → tím, sao, trăng, mây phun mờ
  vgrad(g, 0, 0, LW, 600, [[0, '#04051a'], [.55, '#14104a'], [1, '#4a1a66']]);
  for (let i = 0; i < 420; i++) { const x = R() * LW, y = R() * 420; g.fillStyle = rgba('#ffffff', .25 + R() * .6); g.fillRect(x, y, R() < .1 ? 3 : 2, R() < .1 ? 3 : 2); }
  g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(2480, 150, 46, 0, TAU); g.fill();
  g.fillStyle = '#e8d8b0'; for (const [dx, dy, r] of [[-14, -8, 9], [12, 14, 7], [18, -16, 5]]) { g.beginPath(); g.arc(2480 + dx, 150 + dy, r, 0, TAU); g.fill(); }
  airbrush(e, 2480, 150, 160, 160, '#fff0c0', .5);
  for (let i = 0; i < 9; i++) airbrush(g, R() * LW, 180 + R() * 220, 260 + R() * 260, 30 + R() * 30, '#6a3a8a', .35);
  // núi Sơn Trà phía xa (bên phải), có đèn đỏ trên đỉnh
  g.fillStyle = '#1a1040'; g.beginPath(); g.moveTo(2300, 560);
  for (const [x, y] of [[2500, 470], [2680, 400], [2820, 330], [2960, 360], [3120, 300], [3260, 380], [3400, 420], [3400, 560]]) g.lineTo(x, y);
  g.fill(); e.fillStyle = '#ff2a2a'; e.beginPath(); e.arc(3120, 296, 5, 0, TAU); e.fill(); g.fillStyle = '#ff5050'; g.fillRect(3118, 294, 4, 4);
  // phố bên kia sông
  const sky = skylinePlate(LW, 420, 21, 'night');
  g.drawImage(sky.c, 0, 140); e.drawImage(sky.e, 0, 140);
  // sông Hàn
  vgrad(g, 0, 560, LW, H - 560, [[0, '#1a1048'], [.4, '#0c0a2e'], [1, '#05041a']]);
  const rf = reflectPlate(sky, 300, .7);
  g.drawImage(rf.c, 0, 560); e.save(); e.globalCompositeOperation = 'lighter'; e.drawImage(rf.e, 0, 560); e.restore();
  // cầu + bóng cầu dưới nước (lật quanh mép nước, mờ, gợn)
  const B = bridge(LW);
  for (const k of ['c', 'e']) {
    const x = k === 'c' ? g : e, [rc, r] = canvas(LW, H);
    r.filter = 'blur(4px)'; r.globalAlpha = k === 'c' ? .45 : .3;
    r.save(); r.translate(0, 2 * WATER); r.scale(1, -1); r.drawImage(B[k], 0, 0); r.restore();
    r.filter = 'none'; r.globalAlpha = 1; r.globalCompositeOperation = 'destination-out';
    for (let y = WATER; y < H; y += 7) { r.fillStyle = rgba('#000000', .35 + .25 * Math.sin(y * .41)); r.fillRect(0, y, LW, 3); }
    r.fillStyle = rgba('#000000', 1); r.fillRect(0, 0, LW, WATER);
    x.save(); if (k === 'e') x.globalCompositeOperation = 'lighter'; x.drawImage(rc, 0, 0); x.restore();
  }
  g.drawImage(B.c, 0, 0);
  e.save(); e.globalCompositeOperation = 'source-over';
  // cel phủ lên ánh sáng: phần cầu che đèn phía sau (đen trên e) rồi mới cộng ánh sáng của cầu
  const [mc, m] = canvas(LW, H); m.drawImage(B.c, 0, 0); m.globalCompositeOperation = 'source-in'; m.fillStyle = '#000'; m.fillRect(0, 0, LW, H);
  e.drawImage(mc, 0, 0); e.globalCompositeOperation = 'lighter'; e.globalAlpha = .55; e.drawImage(B.e, 0, 0); e.restore();
  return { c, e: ec, w: LW, h: H };
}

// phông nền mờ cho cảnh bán thân: cắt một vùng tấm nền, phóng to, làm mờ (máy quay gần, hậu cảnh ra khỏi nét)
export function moPlate(P, cx, cy, k = 1.8, blur = 6) {
  const out = {}, w = W + 200, sw = w / k, sh = H / k;
  for (const key of ['c', 'e']) {
    const [c, g] = canvas(w, H);
    g.filter = `blur(${blur}px)`; g.drawImage(P[key], cx - sw / 2, cy - sh / 2, sw, sh, 0, 0, w, H); g.filter = 'none';
    if (key === 'c') { g.fillStyle = rgba('#0a0620', .25); g.fillRect(0, 0, w, H); }
    out[key] = c;
  }
  return { ...out, w: W + 200, h: H };
}

// thân rồng chạy ngang đáy thẻ tựa
export function thanTuaPlate() {
  const [c, g] = canvas(W, H), [ec, e] = canvas(W, H);
  thanRong(g, e, -60, W + 60, 1010, 60, 760, 1.6);
  return (G, E) => { G.drawImage(c, 0, 0); E.save(); E.globalCompositeOperation = 'lighter'; E.drawImage(ec, 0, 0); E.restore(); };
}
