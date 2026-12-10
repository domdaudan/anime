// Khuôn anime-pov (80s Cel Anime gốc của lemo-opuscar, 1920×1080, 24 fps). Cấu trúc giống demo gốc: main.js nối story.js + scenes.js + bộ máy.
// Hợp đồng trang với core/render: window.render(t) tất định, DUR, EV (sự kiện âm thanh cho mix.py), READY.
import { canvas, W, H, hash } from './cel.js';
import { makePost } from './post.js';
import { DUR, shotAt, T, VO } from './story.js';
import { streetPlate, skylinePlate, smear, reflectPlate, SIGNS_H, SIGNS_V } from './bg.js';
import * as SC from './scenes.js';
import { hud, subSpans } from './hud.js';

const qs = new URLSearchParams(location.search);
const [sc, g] = canvas(W, H), [gc, e] = canvas(W, H);
const post = makePost(document.getElementById('gl'));
const [ovc, ov] = canvas(W, H);   // lớp phụ đề (ghép vào băng trong lượt CRT, sau khi chỉnh màu)
const TEST = qs.get('test');
const testMod = TEST ? await import('./test.js') : null;

// nạp mọi phông trước khi vẽ (thiếu là canvas lặng lẽ dùng phông có chân)
await document.fonts.load('60px "Dela Gothic One"', 'KARAOKE BIA GAME VIDEO TAXI 24H');
await document.fonts.load('italic 600 56px Kanit'); await document.fonts.load('italic 800 56px Kanit'); await document.fonts.load('italic 900 56px Kanit', 'TÊN PHIM ÀÁẢÃẠĂÂĐÊÔƠƯ');
await document.fonts.load('500 40px "Barlow SC"'); await document.fonts.load('600 40px "Barlow SC"', 'Khuôn đã sẵn sàng.'); await document.fonts.load('700 40px "Barlow SC"');

// chữ biển hiệu (đổi tuỳ phim)
SIGNS_H.splice(0, SIGNS_H.length, 'BIA HƠI', 'CÀ PHÊ', 'KARAOKE', 'KHÁCH SẠN', 'TẠP HOÁ', '24H', 'VIDEO', 'TAXI', 'BÚN CHẢ', 'GAME', 'SỬA XE', 'NHÀ NGHỈ');
SIGNS_V.splice(0, SIGNS_V.length, 'KARAOKE', 'BIA', 'GAME', 'VIDEO', 'TAXI', '24H', 'BI-A', 'HOTEL');

// —— nền vẽ một lần lúc tải (ảnh màu + ảnh phát sáng đi cặp), mỗi khung chỉ trượt ——
const A = {};
{
  const st = streetPlate(4800, 700, 3, 'night'); A.street = smear(st, 16, 8); A.refl = reflectPlate(A.street, 340, .8);
  A.sky = skylinePlate(3840, 560, 9, 'night');
}
let DURS = {}; try { const r = await fetch('voice/dur.json'); if (r.ok) DURS = await r.json(); } catch (x) { }
const SPANS = subSpans(DURS);

function render(t) {
  for (const x of [g, e]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; }
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
  const fr = Math.round(t * 24);
  let over = {};
  if (testMod) testMod.test(g, e, t, TEST);
  else {
    const [t0, t1, name] = shotAt(t);
    const fn = SC[qs.get('shot') || name];
    const vo = SPANS.find(s => t >= s.a && t < s.b);
    if (fn) over = fn({ t, lt: t - t0, u: (t - t0) / (t1 - t0), g, e, A, name, vo }) || {};
  }
  if (qs.get('nosub') || testMod) ov.clearRect(0, 0, W, H); else hud(ov, t, SPANS);
  const crt = { power: t < T.end ? Math.min(1, t / .6) : Math.max(0, 1 - (t - T.end) / .4),
    track: !testMod && t >= T.play - 1 / 48 && t < T.play + 8 / 24 ? 1 - .5 * ((t - T.play) * 24 / 8) : 0 };
  post.render(sc, gc, fr, ovc, qs.get('raw') ? { bloom: 0, halo: 0, soft: 0, flick: 0, lift: 0, contrast: 0, fade: 0, sat: 1, tint: [1, 1, 1], scan: 0, grille: 0, bleed: 1, rshift: 0, glow: 0, corner: 0, noiseA: 0, power: 1, track: 0, expo: 1 } : { ...crt, ...over });
}

// —— sự kiện âm thanh (mix.py đọc events.json do core/render/events.mjs ghi ra) ——
function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  add('crton', .02);
  for (const v of VO) { add('voice', v.t, { id: v.id, who: v.who }); if (v.who === 'D') { add('squelch', v.t - .18); add('squelch', v.t + (DURS[v.id] || 2) + .08, { v: .7 }); } }
  add('launch', T.title - .9); add('whoosh', T.bust - .2, { v: .6 }); add('tapenoise', T.play - 1 / 48, { d: 8 / 24 + .05 });
  add('impact', T.impact); add('crtoff', T.end);
  return ev.sort((a, b) => a.t - b.t);
}
window.EV = events();
// chữ trên hình cần đủ thời gian đọc (core/render/readcheck.mjs): mọi chữ thấy được ở giây t, kèm khung chữ nhật; biển hiệu lướt qua: pass: true
window.TEXTS = t => {
  const out = [];
  if (t >= T.title && t < T.bust) out.push({ id: 'title', text: 'TÊN PHIM', x0: 440, y0: 330, x1: 1480, y1: 560 }, { id: 'sub', text: 'KHUÔN 80s CEL ANIME', x0: 600, y0: 610, x1: 1320, y1: 650, pass: true });
  if (t < T.title) out.push({ id: 'signs', text: 'biển hiệu', x0: 0, y0: 0, x1: W, y1: 700, pass: true });
  return out;
};
window.render = render; window.DUR = testMod?.DUR?.[TEST] || DUR; window.POST = post;
render(parseFloat(qs.get('t') ?? '5'));
window.READY = true;
