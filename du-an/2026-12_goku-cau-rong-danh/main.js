// Khuôn anime-pov (80s Cel Anime gốc của lemo-opuscar, 1920×1080, 24 fps). Cấu trúc giống demo gốc: main.js nối story.js + scenes.js + bộ máy.
// Hợp đồng trang với core/render: window.render(t) tất định, DUR, EV (sự kiện âm thanh cho mix.py), READY.
import { canvas, W, H, hash } from './cel.js';
import { makePost } from './post.js';
import { DUR, shotAt, T, VO } from './story.js';
import { thanTuaPlate } from './cau.js';
import * as SC from './scenes.js';
import { hud, subSpans } from './hud.js';
import { dungCau } from './cau3d.js';

const qs = new URLSearchParams(location.search);
const [sc, g] = canvas(W, H), [gc, e] = canvas(W, H);
const post = makePost(document.getElementById('gl'));
const [ovc, ov] = canvas(W, H);   // lớp phụ đề (ghép vào băng trong lượt CRT, sau khi chỉnh màu)
const TEST = qs.get('test');
const testMod = TEST ? await import('./test.js') : null;

// nạp mọi phông trước khi vẽ (thiếu là canvas lặng lẽ dùng phông có chân)
await document.fonts.load('60px "Dela Gothic One"', 'VS 亀');
await document.fonts.load('italic 600 56px Kanit'); await document.fonts.load('italic 800 56px Kanit'); await document.fonts.load('italic 900 56px Kanit', 'GOKU TRƯỜNG CON THẮNG! ÀÁẢÃẠĂÂĐÊÔƠƯ');
await document.fonts.load('500 40px "Barlow SC"'); await document.fonts.load('600 40px "Barlow SC"', 'TRẬN CHIẾN CẦU RỒNG · ĐÀ NẴNG'); await document.fonts.load('700 40px "Barlow SC"', 'CÒN TIẾP…');

// —— nền vẽ một lần lúc tải (ảnh màu + ảnh phát sáng đi cặp), mỗi khung chỉ trượt ——
const A = {};
{
  A.thanTua = thanTuaPlate();
  A.c3 = dungCau();   // Cầu Rồng 3D: dựng một lần, mỗi khung đặt trạng thái (tinh) + máy quay rồi chụp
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
  const crt = { power: t < T.off ? Math.min(1, t / .6) : Math.max(0, 1 - (t - T.off) / .4), track: 0 };
  post.render(sc, gc, fr, ovc, qs.get('raw') ? { bloom: 0, halo: 0, soft: 0, flick: 0, lift: 0, contrast: 0, fade: 0, sat: 1, tint: [1, 1, 1], scan: 0, grille: 0, bleed: 1, rshift: 0, glow: 0, corner: 0, noiseA: 0, power: 1, track: 0, expo: 1 } : { ...crt, ...over });
}

// —— sự kiện âm thanh (mix.py đọc events.json do core/render/events.mjs ghi ra) ——
function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  add('crton', .02);
  for (const v of VO) { add('voice', v.t, { id: v.id, who: v.who }); if (v.who === 'D') { add('squelch', v.t - .18); add('squelch', v.t + (DURS[v.id] || 2) + .08, { v: .7 }); } }
  add('whoosh', T.may, { v: .8, d: 1.4 }); add('launch', T.tt - .9); add('impact', T.tt, { v: .6 }); add('whoosh', T.goku - .2, { v: .6 });
  add('glint', T.glint);
  // ô 5–7 đánh tay đôi: giờ trúng thật lấy từ tran() của scenes.js (đã tính dừng hình), nên tiếng đánh rơi đúng khung trúng
  { const D = SC.tran().don, [h1, h2, h3, h4] = D;
    add('whoosh', T.danh - .05, { v: .5, d: .3 }); add('impact', T.danh + .2, { v: .45 });            // Goku rơi xuống, đáp mặt cầu
    add('whoosh', h1.tr - .25, { v: .45, d: .25 }); add('whoosh', h2.tr - .14, { v: .35, d: .15 });
    add('whoosh', h3.tr - .42, { v: .6, d: .4 });                                                     // bật lên song phi
    add('whoosh', h4.tr - .32, { v: .5, d: .3 });                                                     // Trường Con lao phản đòn
    for (const h of D) add('impact', h.tr, { v: h.muc > 1 ? 1 : .55 });
    add('rubble', h3.tr + h3.d + .05, { v: .3 });                                                     // Trường Con trượt lùi trên mặt cầu
    add('impact', h3.tr + h3.d + .34, { v: .3 });                                                     // Goku tiếp đất sau song phi
    add('whoosh', h4.tr + h4.d + .1, { v: .8, d: 1.1 }); }                                            // Goku văng đi
  // ô 8 Thái Dương Quyền: gồng (nhịp 1–3) → chớp loá ở nhịp 4 · ô 9 kính đen loé lại
  add('charge', T.thaiDuong + .25, { d: +(T.loa - T.thaiDuong - .25).toFixed(3), v: .4 });
  add('glint', T.loa, { v: 1.5 }); add('impact', T.loa, { v: .4 }); add('glint', T.choi + .35, { v: .8 });
  add('charge', T.charge, { d: +(T.hush - T.charge).toFixed(3) });
  add('beam', T.fire, { d: 2 }); add('impact', T.fire);
  add('push', T.push); add('glint', T.push + .3, { v: 1.2 });
  add('reflect', T.hit); add('impact', T.hit, { v: .8 }); add('beamback', T.hit + .2);
  add('fire', T.dragon, { d: 2 });
  add('impact', T.boom); add('explode', T.boom + 3 / 24);
  // bối cảnh bị phá: đá nổi lên lúc gom khí, mặt cầu vỡ lúc dội, mảnh rơi xuống sông (gộp các lần chạm nước gần nhau)
  add('rubble', T.charge + .3, { v: .35 }); add('rubble', T.hit + .05, { v: .8 }); add('rubble', T.boom + .5, { v: .9 });
  let last = -9; for (const tn of A.c3.nuocRoi) if (tn - last > .18 && tn < DUR - 1) { add('splash', tn, { v: .5 + .4 * (tn < T.boom + 3) }); last = tn; }
  add('sizzle', T.burnt, { d: 1.8 }); add('puff', T.burnt + 1);
  add('whoosh', T.end, { v: .7 }); add('impact', T.end, { v: .7 }); add('crtoff', T.off);
  return ev.sort((a, b) => a.t - b.t);
}
window.EV = events();
// chữ trên hình cần đủ thời gian đọc (core/render/readcheck.mjs): mọi chữ thấy được ở giây t, kèm khung chữ nhật; biển hiệu lướt qua: pass: true
window.TEXTS = t => {
  const out = [];
  if (t >= T.tt && t < T.goku) out.push({ id: 'title', text: 'GOKU VS TRƯỜNG CON', x0: 380, y0: 220, x1: 1540, y1: 740 }, { id: 'sub', text: 'TRẬN CHIẾN CẦU RỒNG · ĐÀ NẴNG', x0: 520, y0: 796, x1: 1400, y1: 840 });
  if (t >= T.end) out.push({ id: 'win', text: 'TRƯỜNG CON THẮNG!', x0: 120, y0: 260, x1: 1160, y1: 700 }, { id: 'tiep', text: 'CÒN TIẾP…', x0: 460, y0: 790, x1: 820, y1: 850 });
  return out;
};
window.render = render; window.DUR = testMod?.DUR?.[TEST] || DUR; window.POST = post;
render(parseFloat(qs.get('t') ?? '5'));
window.READY = true;
