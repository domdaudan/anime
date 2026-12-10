// Khuôn anime-pov (80s Cel Anime gốc của lemo-opuscar, 1920×1080, 24 fps). Cấu trúc giống demo gốc: main.js nối story.js + scenes.js + bộ máy.
// Hợp đồng trang với core/render: window.render(t) tất định, DUR, EV (sự kiện âm thanh cho mix.py), READY.
import { canvas, W, H, hash } from './cel.js';
import { makePost } from './post.js';
import { DUR, shotAt, T, VO, bar, beat, BEAT } from './story.js';
import { reflectPlate } from './bg.js';
import { benThanhPlate } from './ben-thanh.js';
import { tiengTran } from './tran.js';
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
await document.fonts.load('italic 600 56px Kanit'); await document.fonts.load('italic 800 56px Kanit'); await document.fonts.load('italic 900 56px Kanit', 'ĐÊM BẾN THÀNH CÒN TIẾP… ÀÁẢÃẠĂÂĐÊÔƠƯ');
await document.fonts.load('500 40px "Barlow SC"'); await document.fonts.load('600 40px "Barlow SC"', 'Khuôn đã sẵn sàng.'); await document.fonts.load('700 40px "Barlow SC"', 'BẾN THÀNH GIÓNG · TÔN NGỘ KHÔNG');

// —— nền vẽ một lần lúc tải (ảnh màu + ảnh phát sáng đi cặp): mặt tiền chợ Bến Thành + bóng phản chiếu trên quảng trường ướt ——
const A = {};
A.bt = benThanhPlate(); A.btR = reflectPlate(A.bt, 420, .85);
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
  for (const v of VO) add('voice', v.t, { id: v.id, who: v.who });
  for (let i = 1; i < 4; i++) add('tapeclick', beat(i), { v: .5 });          // ô 0: kim giây giật mà không đi
  add('whoosh', T.duoi - .1, { v: .5, d: .5 });                              // đuôi khỉ qua trăng
  add('land', T.roi, { v: .8 }); add('whoosh', T.roi + .4, { v: .4, d: .2 }); // đáp mái sạp, giật mâm
  add('launch', SC.TUA0 - .9, { v: .6 }); add('impact', SC.TUA0, { v: .8 }); // tựa đập xuống lúc cắn đào (phách 4 ô 4)
  for (const TR of [SC.TRAN1, SC.TRAN2, SC.TRAN3]) for (const x of tiengTran(TR)) ev.push(x);
  add('splash', SC.T1.nuoc, { v: .9 });                                       // cháu ngã xuống vũng nước
  SC.PUFF.forEach((_, i) => add('puff', T.phanThan + .15 + i * .12, { v: .7 }));   // bảy tiếng phụt
  add('rubble', T.pha + .3, { v: .7 }); add('rubble', T.pha + 1.2, { v: .6 }); add('rubble', bar(14) - .4, { v: .5 });
  add('rubble', T.xo + .5, { v: .5 });                                        // sạp đổ theo bà
  add('splash', bar(15) + 1.2, { v: .3 });                                    // quả đào lăn vào vũng
  add('impact', T.tim, { v: .5 });                                            // nhịp tim
  add('charge', T.lon + .1, { d: T.bung - T.lon - .1, v: .9 }); add('fire', T.lon + .4, { d: T.bung - T.lon - .2, v: .6 });
  add('explode', T.bung, { v: 1 });                                           // giáp hiện
  add('whoosh', T.tre - .05, { v: .5, d: .4 }); add('whoosh', T.quet, { v: 1, d: 1 });   // tre mọc, quét
  for (let i = 0; i < 7; i++) add('puff', T.quet + .08 + i * .06, { v: .6 });
  add('impact', T.ep, { v: 1 }); add('glint', T.ep + .1, { v: .5 });          // ép vào chân tháp
  add('tapeclick', T.dongHo, { v: .9 }); add('glint', T.dongHo + .15, { v: .4 });   // 12:01
  add('glint', T.tiep + 1.1, { v: .6 });                                      // mắt đỏ trên đỉnh tháp
  add('crtoff', T.end);
  return ev.sort((a, b) => a.t - b.t);
}
window.EV = events();
// chữ trên hình cần đủ thời gian đọc (core/render/readcheck.mjs); chữ lướt qua / phản chiếu: pass: true
window.TEXTS = t => {
  const out = [];
  if (t >= SC.TUA0 && t < T.title + bar(1)) out.push({ id: 'title', text: 'ĐÊM BẾN THÀNH', x0: 330, y0: 470, x1: 1590, y1: 620 });
  if (t >= T.tiep) out.push({ id: 'tiep', text: 'CÒN TIẾP…', x0: 1170, y0: 540, x1: 1830, y1: 660 });
  if (t >= bar(15) && t < bar(16)) out.push({ id: 'vung', text: 'BẾN THÀNH (phản chiếu)', x0: 420, y0: 570, x1: 1660, y1: 870, pass: true });
  return out;
};
window.render = render; window.DUR = testMod?.DUR?.[TEST] || DUR; window.POST = post;
render(parseFloat(qs.get('t') ?? '5'));
window.READY = true;
