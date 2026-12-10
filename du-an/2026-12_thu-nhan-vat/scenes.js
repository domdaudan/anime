// Khuôn anime-pov: các cảnh của phim mẫu. Mỗi cảnh dùng đúng công cụ của bộ máy gốc, để thấy khuôn còn đủ bốn lớp của phong cách
// (nền vẽ sẵn, cel phẳng, ánh sáng xuyên qua, băng hình CRT) và các nước đi chuẩn: lia ngang nhiều lớp + nền ướt, mưa 3 hình,
// đèn + flare, tựa mạ crôm bật 12 hình/giây + vệt sáng + sao lóe, cận với dải sáng quét, chớp mắt 1 hình, nhép môi 8 hình/giây,
// khung tác động 2 hình trên nền tia, đường tốc độ.
// Phim thật: viết lại các cảnh theo TREATMENT.md của phim; giữ nguyên cách gọi celLayer / speedLines / flare / rain.
import { W, H, TAU, LWK, rgba, mix, vgrad, airbrush, hash, rng } from './cel.js';
import { PAL } from './pal.js';
import { head80 } from './head80.js';
import { drawLoop, NEON } from './bg.js';
import { rain, splashes, speedLines, flare, lamp } from './fx.js';
import { celLayer } from './layer.js';
import { T, q12, q8 } from './story.js';

const f12 = t => Math.floor(t * 12 + 1e-6);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (x, a, b) => clamp((x - a) / (b - a));
const ss = x => x * x * (3 - 2 * x);

// Nhân vật mẫu: dựng bằng head80 của gốc nhưng đổi bảng màu tóc và áo, bỏ đuôi tóc.
// Phim thật phải thiết kế nhân vật riêng (bảng mẫu nhân vật trước: index.html?test=model), không dùng lại nhân vật của demo.
const recolor = P => ({ ...P,
  hair: { f: mix(P.hair.f, '#7a4a2a', .7), s: mix(P.hair.s, '#4a2a1a', .7), h: mix(P.hair.h, '#c08a5a', .7), l: mix(P.hair.l, '#2a140a', .6) },
  jacket: { ...P.jacket, f: mix(P.jacket.f, '#3aa08a', .7), s: mix(P.jacket.s, '#1f6a5c', .7), h: mix(P.jacket.h, '#8ae0c8', .7) } });
const HERO = { night: recolor(PAL.night), day: recolor(PAL.day), backlit: recolor(PAL.backlit) };

// —— 1. lia ngang phố đêm mưa: trời + dãy nhà xa + mặt phố (vẽ một lần lúc tải, chỉ trượt) + nền ướt phản chiếu ——
export function pho(S) {
  const { g, e, A, t } = S, V = 900;
  const fx = -t * V * .6;
  vgrad(g, 0, 0, W, 720, [[0, '#0a0924'], [.55, '#261452'], [1, '#6b2a70']]);
  drawLoop(g, A.sky.c, A.sky.w, -t * 70, 700 - A.sky.h); drawLoop(e, A.sky.e, A.sky.w, -t * 70, 700 - A.sky.h);
  drawLoop(g, A.street.c, A.street.w, fx, 700 - A.street.h); drawLoop(e, A.street.e, A.street.w, fx, 700 - A.street.h);
  vgrad(g, 0, 700, W, 40, [[0, '#2a2240'], [1, '#1a1430']]);
  g.fillStyle = '#4a3d66'; g.fillRect(0, 738, W, 5);
  vgrad(g, 0, 743, W, H - 743, [[0, '#140d24'], [1, '#0b0716']]);
  drawLoop(g, A.refl.c, A.refl.w, fx, 743); drawLoop(e, A.refl.e, A.refl.w, fx, 743);
  speedLines(g, f12(t), { type: 'h', n: 20, col: '#8f7cc8', a: .2, hmax: 3, seed: 7 });
  rain(g, e, f12(t), { n: 160, ang: -.55, len: [30, 70], a: .22, w: .8, seed: 1 });
  // đèn đường trôi qua: lõi sáng trên hình, ánh sáng trên lớp phát sáng, flare (sao + vệt ngang + bóng ma lục giác)
  const lx = ((W + 300 - t * V * 1.1) % (W + 600) + W + 600) % (W + 600) - 300;
  g.fillStyle = '#0c0818'; g.fillRect(lx - 6, 180, 12, 560); g.fillRect(lx - 6, 180, 90, 10);
  lamp(g, e, lx + 80, 196, 16, '#ffd9a0');
  flare(e, lx + 80, 196, .55, '#ffd0a0', { streak: 1100, ghostA: .7 });
  rain(g, e, f12(t), { n: 70, ang: -.6, len: [90, 180], a: .3, w: 2.2, seed: 2 });
  splashes(g, f12(t) % 3, 760, 1070, 26, '#bfb0ff');
  return {};
}

// —— 2. tựa phim: chữ nghiêng đậm mạ crôm (trời → vạch trắng → tím → hồng → vàng), viền tối + neon, sáng xuyên qua lớp phát sáng,
//        bật nhấp nháy 12 hình/giây, một vệt sáng quét, sao lóe; nháy trắng 2 hình lúc vào ——
export function chromeTitle(g, e, text, x, y, size, lt, o = {}) {
  const k = Math.floor(lt * 12), flick = o.static ? 1 : k < 1 ? 0 : k === 2 ? .3 : k === 4 ? .6 : 1;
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
  const tw = size * text.length * .62, sx = x - tw / 2 - 200 + seg(lt, .15, 1.2) * (tw + 400);
  e.save(); e.globalCompositeOperation = 'lighter';
  const sg = e.createLinearGradient(sx - 120, 0, sx + 120, 0); sg.addColorStop(0, rgba('#ffffff', 0)); sg.addColorStop(.5, rgba('#ffffff', .75)); sg.addColorStop(1, rgba('#ffffff', 0));
  e.fillStyle = sg; e.fillRect(sx - 120, y - size * .9, 240, size); e.restore();
  const ga = Math.sin(seg(lt, 1.1, 1.6) * Math.PI);
  if (ga > 0) flare(e, x - tw * .42, y - size * .72, .6 * ga, '#bfe6ff', { ghosts: false, streak: 700 });
  if (lt < 2 / 24) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); }
}
export function tua(S) {
  const { g, e, t, lt } = S;
  vgrad(g, 0, 0, W, H, [[0, '#03021a'], [.55, '#0d0a36'], [1, '#2a0d3a']]);
  const R = rng(91); for (let i = 0; i < 180; i++) { g.fillStyle = rgba('#ffffff', .2 + R() * .5); g.fillRect(R() * W, R() * H, 2, 2); }
  speedLines(g, f12(t), { type: 'h', n: 30, col: '#6a8aff', a: .35, hmax: 4, seed: 4 });
  vgrad(g, 0, 720, W, 360, [[0, rgba('#ff3fa4', 0)], [1, rgba('#ff3fa4', .35)]]);
  const R2 = rng(12); g.fillStyle = '#07041a';
  for (let x = 0; x < W;) { const w = 40 + R2() * 110, h = 60 + R2() * 220; g.fillRect(x, H - h, w, h); x += w; }
  chromeTitle(g, e, 'TÊN PHIM', W / 2, 520, 230, lt);
  g.save(); g.textAlign = 'center'; g.font = '600 34px "Barlow SC"'; g.fillStyle = rgba('#e8e0ff', .85); g.letterSpacing = '12px';
  g.fillText('KHUÔN  80s  CEL  ANIME', W / 2, 640); g.letterSpacing = '0px'; g.restore();
  return {};
}

// —— 3. cận nhân vật: nền vệt neon kéo ngang, cel giữ yên, dải sáng màu quét qua cel (source-atop), chớp mắt 1 hình, nhép môi 8 hình/giây ——
export function can(S) {
  const { g, e, t, lt } = S, P = HERO.night;
  vgrad(g, 0, 0, W, H, [[0, '#0e0824'], [1, '#2a1034']]);
  const R = rng(61);
  for (let i = 0; i < 34; i++) {
    const y = R() * H, h = 6 + R() * 40, L = 400 + R() * 900, v = 1200 + R() * 1400, col = NEON[i % NEON.length];
    const x = ((R() * 4000 - lt * v) % 4400 + 4400) % 4400 - 1200;
    for (const [ctx, a] of [[g, .3], [e, .35]]) { const gr = ctx.createLinearGradient(x, 0, x + L, 0); gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(.5, rgba(col, a)); gr.addColorStop(1, rgba(col, 0)); ctx.fillStyle = gr; ctx.fillRect(x, y, L, h); }
  }
  const fr = f12(t), shx = (hash(fr * 2.1) - .5) * 3, shy = (hash(fr * 3.3) - .5) * 3;
  const blink = Math.floor(q8(t) * 8) === Math.floor((S.t - lt + .55) * 8);   // chớp mắt nhanh: đúng 1 hình nhắm
  const talking = S.vo && S.vo.who !== 'D';
  const mouth = talking ? ['talk', 'oh', 'talk', 'closed'][Math.floor(q8(t) * 8) % 4] : 'set';
  LWK.k = .75;
  celLayer(S, c => {
    c.translate(900 + shx, 500 + shy); c.scale(2.5, 2.5);
    head80(c, P, { view: 'q', expr: blink ? 'closed' : 'determined', mouth: blink ? 'closed' : mouth, ph: (fr % 4) / 4, wind: .4, ponytail: false, look: [.3, 0], reflect: '#35e7ff', rim: { c: '#ff6ad0', d: [1.6, 1.2] } });
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop';
    for (let k = 0; k < 3; k++) {
      const col = ['#ff3fa4', '#35e7ff', '#ffd23f'][k], x = W + 300 - ((lt * 1300 + k * 700) % 2600);
      const gr = c.createLinearGradient(x - 160, 0, x + 160, 0); gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(.5, rgba(col, k === 0 ? .16 : .24)); gr.addColorStop(1, rgba(col, 0));
      c.fillStyle = gr; c.beginPath(); c.moveTo(x - 160, 0); c.lineTo(x + 160, 0); c.lineTo(x + 40, H); c.lineTo(x - 280, H); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
  });
  LWK.k = 1;
  rain(g, e, fr, { n: 90, ang: -.9, len: [60, 150], a: .3, w: 1.8, seed: 12 });
  return {};
}

// —— 4. khung tác động: 2 hình bóng đơn sắc / âm bản trên nền tia, rồi kết quả: tia tốc độ quanh nhân vật bất ngờ, máy đẩy chậm ——
const sil = (S, fill, k = 1) => celLayer(S, c => {
  c.translate(900, 520); c.scale(2.5 * k, 2.5 * k); LWK.k = .75;
  head80(c, HERO.day, { view: 'q', expr: 'surprised', ponytail: false, wind: .4 });
  LWK.k = 1; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = fill; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'source-over';
});
export function tacdong(S) {
  const { g, e, t, lt } = S;
  if (lt < 1 / 24) {   // hình 1: nền trắng, tia đen, bóng đen
    g.fillStyle = '#f4f0ff'; g.fillRect(0, 0, W, H);
    speedLines(g, 2, { type: 'radial', cx: 900, cy: 480, n: 70, col: '#0a0612', a: .85, r0: 420, seed: 62 });
    sil(S, '#0a0612');
    return { bloom: .2 };
  }
  if (lt < 2 / 24) {   // hình 2: âm bản: nền tối, tia đỏ, bóng trắng
    g.fillStyle = '#0a0410'; g.fillRect(0, 0, W, H);
    speedLines(g, 1, { type: 'radial', cx: 900, cy: 480, n: 90, col: '#ff2a3a', a: .9, r0: 100, seed: 61 });
    sil(S, '#ffffff');
    return { bloom: .4 };
  }
  const push = 1 + ss(seg(lt, 0, 2.6)) * .06;
  vgrad(g, 0, 0, W, H, [[0, '#1a0a2a'], [1, '#3a1030']]);
  speedLines(g, f12(t), { type: 'radial', cx: 900, cy: 480, n: 80, col: '#ffd6f0', a: .55, r0: 520, seed: 9 });
  celLayer(S, c => {
    c.translate(900, 520); c.scale(2.5 * push, 2.5 * push); LWK.k = .75;
    head80(c, HERO.night, { view: 'q', expr: 'surprised', ponytail: false, ph: (f12(t) % 4) / 4, wind: .2, rim: { c: '#ffae5c', d: [-1.6, -1.2] } });
    LWK.k = 1;
  });
  airbrush(e, 1500, 140, 300, 220, '#ff6ad0', .35);
  return {};
}
