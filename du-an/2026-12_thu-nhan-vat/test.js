// Bảng mẫu nhân vật (theo test.js của demo gốc, bỏ phần xe máy). Vẽ mọi nhân vật trong nv/:
//   index.html?test=model&nv=<tên>   3 góc + 4 biểu cảm      ?test=close&nv=<tên>   cận 3/4
//   index.html?test=light&nv=<tên>   4 bộ màu theo ánh sáng (ngày, đêm, bình minh, ngược sáng có viền)
//   &cu=1: vẽ bằng head80.js của gốc (để so: nv=mau phải ra giống từng điểm ảnh)
import { W, H, LWK } from './cel.js';
import { PAL } from './pal.js';
import { head80 } from './head80.js';
import { nhanvat } from './nhanvat.js';

const qs = new URLSearchParams(location.search), TEN = qs.get('nv') || 'mau';
const NV = await import(`./nv/${TEN}.js`);
const draw = (g, P, o) => qs.get('cu') ? head80(g, P, o) : nhanvat(g, NV, P, o);
const pal = k => qs.get('cu') ? PAL[k] : NV.mau[k];
const BC = NV.bangmau_bieucam || [['DETERMINED', 'determined'], ['PANTING', 'panting'], ['SMILE', 'smileopen'], ['SURPRISED', 'surprised']];

function cell(g, x, y, w, h, label, fn, bg = '#e4e0e8') {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = bg; g.fillRect(x, y, w, h);
  fn(); g.restore();
  g.strokeStyle = '#8a8494'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2);
  g.fillStyle = parseInt(bg.slice(1, 3), 16) < 96 ? '#e8e4f0' : '#3a3448'; g.font = '600 26px "Barlow SC"'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(label, x + 16, y + 12);
}
function title(g, sub) {
  g.fillStyle = '#2a2436'; g.font = 'italic 800 40px Kanit'; g.textAlign = 'left'; g.textBaseline = 'top';
  g.fillText((NV.ten || TEN).toUpperCase() + ' — BẢNG MẪU v' + (qs.get('v') || '1'), 24, 14);
  g.font = '500 22px "Barlow SC"'; g.fillText(sub, 640, 30);
}
export function test(g, glow, t, name) {
  g.fillStyle = '#cfcad6'; g.fillRect(0, 0, W, H);
  const base = { wind: .15, ...(NV.bangmau_o || {}) };
  if (name === 'model') {
    title(g, '80s cel anime · ánh sáng trung tính · ' + (qs.get('cu') ? 'head80 của gốc' : 'nhanvat.js + nv/' + TEN + '.js'));
    const top = [['3/4  (determined)', 'q', BC[0][1]], ['PROFILE', 'side', BC[0][1]], ['FRONT', 'front', BC[0][1]]];
    top.forEach(([lab, view, expr], i) => cell(g, i * 640, 70, 640, 560, lab, () => { g.translate(i * 640 + 330, 70 + 270); g.scale(1.5, 1.5); draw(g, pal('day'), { ...base, view, expr }); }));
    BC.forEach(([lab, expr], i) => cell(g, i * 480, 630, 480, 450, lab, () => { g.translate(i * 480 + 250, 630 + 225); g.scale(1.35, 1.35); draw(g, pal('day'), { ...base, view: 'q', expr }); }));
  }
  if (name === 'close') {
    [['3/4  ' + BC[0][0], BC[0][1]], ['3/4  ' + BC[2][0], BC[2][1]]].forEach(([lab, expr], i) => cell(g, i * 960, 0, 960, 1080, lab, () => { g.translate(i * 960 + 500, 520); g.scale(3.9, 3.9); LWK.k = .7; draw(g, pal('day'), { ...base, view: 'q', expr, detail: true }); LWK.k = 1; }));
  }
  if (name === 'light') {
    title(g, 'bộ màu theo ánh sáng (色指定) · cùng một bản vẽ');
    const L = [['NGÀY', 'day', '#e4e0e8', {}], ['ĐÊM · viền neon', 'night', '#2a2250', { rim: { c: '#ff6ad0', d: [1.6, 1.2] } }], ['BÌNH MINH', 'dawn', '#f0c8a8', {}], ['NGƯỢC SÁNG · viền ấm', 'backlit', '#ffb86a', { rim: { c: '#ffae5c', d: [-1.6, -1.2] }, skinRim: '#ffae5c' }]];
    L.forEach(([lab, k, bg, o], i) => cell(g, i * 480, 70, 480, 1010, lab, () => { g.translate(i * 480 + 250, 70 + 420); g.scale(1.6, 1.6); draw(g, pal(k), { ...base, view: 'q', expr: BC[0][1], ...o }); }, bg));
  }
}
