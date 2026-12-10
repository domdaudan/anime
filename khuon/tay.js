// Cánh tay cho nhanvat.js: vai → khuỷu → cổ tay → bàn tay, nối từ vai của thân đã vẽ, đúng ở cả ba góc (front | q | side).
// Theo cách gốc vẽ tay người lái xe (goc/demo/rider.js: bắp tay + cẳng tay + cổ tay áo + găng, mọc từ vai), thêm:
//   - tư thế viết MỘT lần trong "không gian thân" (nhìn thẳng: x sang phải màn hình, y xuống, z về phía máy), rồi xoay theo góc
//     nhìn (front 0°, q 50°, side 90°) → một tư thế đúng ở cả ba góc, không vẽ tay riêng cho từng cảnh;
//   - khuỷu tự tính (IK hai khớp, theo hướng gập `pole`);
//   - co ngắn phối cảnh: điểm nào gần máy (z lớn) thì to ra và dạt khỏi tâm → tay chĩa vào máy có bàn tay to, cẳng tay ngắn lại;
//   - tay áo, cổ tay áo, băng cổ tay lấy từ bảng màu nhân vật (NV.tay), đổ bóng theo hướng sáng của nhanvat (k.SO).
// Đơn vị: đơn vị cục bộ của nhanvat (mặt head80 cao ~240: đỉnh sọ -110 → cằm 130; thân (than.js) tới đùi, y 900).
// Tỉ lệ (QUY-TRINH bước 6): bắp tay 262 ≈ 1,1 đầu · cẳng tay 232 ≈ 1 đầu · bàn tay 150 (hình vẽ 170 × kb .86) ≈ 2/3 mặt.
import { cel, path, poly, line, mix } from './cel.js';
import { YAW, khoiThan } from './than.js';
export { YAW };

const LW = 1.5, LS = LW * .78;   // như nhanvat.js
export const TL = { L1: 262, L2: 232, HL: 150, kb: .86, w: [100, 86, 80, 62] };   // độ dài bắp tay, cẳng tay, bàn tay; bề ngang: vai, khuỷu (bắp), khuỷu (cẳng), cổ tay
// khớp vai: lấy từ khối thân chung (than.js khoiThan().vai): ở ~86% nửa rộng vai của dáng nhân vật (NV.dang), xoay theo góc nhìn,
// nên vai luôn nằm trên thân đã vẽ ở cả ba góc. P = vai bên trái màn hình khi nhìn thẳng (tay phải của nhân vật; ở góc q và side
// là tay GẦN máy), T = vai bên phải (tay XA máy ở q, side). NV.vai = { view: { P: [x,y], T: [x,y] } } đè được.
// điểm neo trên mặt head80 (giống nhau với mọi nhân vật vì mặt giữ nguyên head80): đầu ngón tay chạm vào đây
export const MOC = {
  mui: { front: [0, 24, 80], q: [8, 22, 80], side: [76, 24, 40] },     // sống mũi / cầu kính
  cam: { front: [0, 120, 70], q: [14, 118, 70], side: [64, 118, 40] },  // cằm
  thai: { front: [-74, -10, 20], q: [-70, -10, 10], side: [10, -14, 60] },  // thái dương phía gần
};

// ——— toán 3D nhỏ ———
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = a => Math.hypot(a[0], a[1], a[2]);
const nor = a => { const l = len(a) || 1; return mul(a, 1 / l); };
const rot = (a, th) => [a[0] * Math.cos(th) + a[2] * Math.sin(th), a[1], -a[0] * Math.sin(th) + a[2] * Math.cos(th)];
const lerp2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
// ống có bắp: từ a tới b, bề ngang wa → wb, phình `ph` ở vị trí `at` (bắp tay, bắp cẳng tay); đầu tròn hoặc bằng (miệng tay áo)
export function ong(a, b, wa, wb, o = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, px = -uy, py = ux;
  const ph = o.ph ?? 0, at = o.at ?? .4, N = 6, L = [], R = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, w = (wa + (wb - wa) * t) * (1 + ph * Math.exp(-((t - at) ** 2) / .06)) / 2;
    const cx = a[0] + dx * t, cy = a[1] + dy * t;
    L.push([cx + px * w, cy + py * w]); R.push([cx - px * w, cy - py * w]);
  }
  const cap = (c, r, s, bang) => bang ? [] : [[c[0] + ux * s * r * .7 + px * r * .7 * -s, c[1] + uy * s * r * .7 + py * r * .7 * -s], [c[0] + ux * s * r, c[1] + uy * s * r], [c[0] + ux * s * r * .7 - px * r * .7 * -s, c[1] + uy * s * r * .7 - py * r * .7 * -s]];
  const endA = cap(a, wa / 2, -1, o.dauBang), endB = cap(b, wb / 2, 1, o.cuoiBang);
  const pts = [...L, ...endB.reverse(), ...R.reverse(), ...endA.reverse()];
  if (o.cuoiBang) { pts[N][2] = 1; pts[N + 1][2] = 1; }
  if (o.dauBang) { pts[0][2] = 1; pts[pts.length - 1][2] = 1; }
  return pts;
}

// IK hai khớp: vai S, đích cổ tay W (với không tới thì duỗi thẳng về phía đích), khuỷu gập về phía pole
export function ik(S, Wt, L1, L2, pole) {
  let d = sub(Wt, S), dl = len(d);
  const mx = (L1 + L2) * .995, mn = Math.abs(L1 - L2) + 2;
  if (dl > mx) { d = mul(d, mx / dl); dl = mx; }
  if (dl < mn) { d = mul(nor(d), mn); dl = mn; }
  const u = mul(d, 1 / dl), a = (L1 * L1 - L2 * L2 + dl * dl) / (2 * dl), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  let pp = sub(pole, mul(u, dot(pole, u)));
  if (len(pp) < 1e-3) pp = Math.abs(u[1]) < .9 ? [0, 1, 0] : [0, 0, -1];
  return { S, E: add(add(S, mul(u, a)), mul(nor(pp), h)), W: add(S, d) };
}

// ——— bàn tay: hệ toạ độ riêng, cổ tay ở (0,0), ngón tay chĩa +x, phía ngón cái là -y; dài ~170 ———
const PALM = [[0, -30], [46, -38], [92, -40, 1], [100, 0], [92, 40, 1], [46, 38], [0, 30]];
const nam = (g, st) => {   // nắm tay: khối ngón cuộn, vạch đốt, ngón cái ốp ngang
  cel(g, PALM, st);
  cel(g, [[62, -42], [112, -40, 1], [126, -18], [126, 22], [112, 42, 1], [62, 40]], st);
  for (const y of [-20, 0, 20]) line(g, [[108, y], [126, y + 1]], st.l, LS);
  cel(g, ong([34, -30], [106, -12], 32, 24), st);
};
const ngon = (g, st, ds) => { for (const [a, b, w1, w2] of ds) cel(g, ong(a, b, w1, w2 * .9, { ph: .06, at: .3 }), st); };
export const BAN_TAY = {
  nam,
  chi: (g, st) => { cel(g, PALM, st); ngon(g, st, [[[106, -28], [188, -32], 22, 18]]); cel(g, [[62, -20], [112, -18, 1], [126, 0], [126, 22], [112, 42, 1], [62, 40]], st); line(g, [[110, 10], [126, 11]], st.l, LS); cel(g, ong([34, -30], [104, -4], 32, 24), st); },
  kinh: (g, st) => {   // hai ngón trỏ + giữa khép, duỗi (đẩy gọng kính; hai ngón để không thành cử chỉ thô)
    cel(g, PALM, st); ngon(g, st, [[[108, -10], [180, -14], 21, 18], [[106, -30], [186, -34], 21, 18]]);
    cel(g, [[62, 2], [110, 6, 1], [124, 22], [110, 42, 1], [62, 40]], st); cel(g, ong([34, -30], [96, 8], 30, 22), st);
  },
  xoe: (g, st) => {   // bàn tay duỗi, ngón khép
    ngon(g, st, [0, 1, 2, 3].map(i => { const y = -27 + i * 18, L = [66, 74, 70, 56][i]; return [[90, y], [90 + L, y + (i - 1.5) * 3], 20, 16]; }));
    cel(g, PALM, st); cel(g, ong([28, -30], [84, -60], 27, 20), st);
  },
  mo: (g, st) => {   // xoè rộng (bung chiêu): ngón toả quạt
    ngon(g, st, [0, 1, 2, 3].map(i => { const y = -27 + i * 18, L = [68, 78, 74, 60][i], a = [-.42, -.14, .12, .38][i]; return [[88, y], [88 + Math.cos(a) * L, y + Math.sin(a) * L], 20, 16]; }));
    cel(g, PALM, st); cel(g, ong([30, -32], [66, -84], 27, 20), st);
  },
  khum: (g, st) => {   // khum như vuốt (ôm cầu khí): hai đốt, đốt sau gập về phía lòng bàn tay
    ngon(g, st, [0, 1, 2, 3].flatMap(i => { const y = -28 + i * 18, L = 92 - Math.abs(i - 1.3) * 12; return [[[90, y], [90 + L * .55, y + 6], 21, 19], [[90 + L * .55, y + 6], [90 + L * .72, y + 36], 19, 16]]; }));
    cel(g, PALM, st); cel(g, ong([28, 30], [92, 66], 28, 22), st);
  },
};
// vẽ một bàn tay ở (x,y), hướng ang, co theo trục ngón sx, cỡ sy, ngua: lật (ngón cái sang +y)
export function banTay(g, kieu, st, x, y, ang, sx, sy, ngua = false) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(sx, ngua ? -sy : sy);
  (BAN_TAY[kieu] || nam)(g, { ...st, lw: (st.lw || LS) / Math.sqrt(Math.abs(sx * sy)) });
  g.restore();
}

// ——— màu tay áo của nhân vật: NV.tay = { ao: khoá màu áo, dai: độ dài tay áo tính từ vai (0 cụt · ~140 ngắn · 530 dài), vien: khoá màu cổ tay áo, bang: khoá màu băng cổ tay } ———
const AO_MAC_DINH = ['shirt', 'jacket', 'coat', 'gi', 'ao'];
function kieuAo(NV, P) {
  const t = NV.tay || {};
  const ao = t.ao || AO_MAC_DINH.find(k => P[k] && typeof P[k] === 'object');
  return { ao: ao && P[ao], dai: t.dai ?? 530, vien: t.vien && P[t.vien], bang: t.bang && P[t.bang], gang: t.gang && P[t.gang] };
}

// tính hình chiếu của một cánh tay. a: { co: [dx,dy,dz] cổ tay so với vai (không gian thân) | moc: 'mui' + lech, ban, huong, ngua, pole, lop }
export const PF = 1500;   // khoảng cách máy (đơn vị cục bộ); o.tayK > 1 = phối cảnh mạnh hơn (ống kính rộng, tay chĩa vào máy to hơn)
function tinhTay(NV, view, ben, a, K, dy = 0) {
  const th = YAW[view], F = PF / K, vs = NV.vai?.[view]?.[ben], kv = khoiThan(NV, view, dy).vai(ben);
  const S = vs ? [vs[0], vs[1], kv[2]] : kv;
  let huong = a.huong ? nor(rot(a.huong, th)) : null, Wt;
  if (a.moc) {
    const m = MOC[a.moc][view], l = a.lech || [0, 0, 0];
    huong = huong || [0, -1, 0];
    Wt = sub(add(m, l), mul(huong, TL.HL * 1.12));   // đầu ngón (dài ~1,15 HL) chạm điểm neo
  } else Wt = add(S, rot(a.co, th));
  const pole = rot(a.pole || [ben === 'P' ? -.5 : .5, .7, -.4], th);
  const J = ik(S, Wt, TL.L1, TL.L2, pole);
  const fore = nor(sub(J.W, J.E));
  huong = huong || fore;
  const pr = p => { const z = Math.min(p[2], F * .7), f = F / (F - z); return [p[0] * f, 200 + (p[1] - 200) * f, f, p[2]]; };
  const tip = add(J.W, mul(huong, TL.HL));
  return { S: pr(J.S), E: pr(J.E), W: pr(J.W), T: pr(tip), huong, a, ben };
}

// vẽ các phần (bắp tay, cẳng tay, bàn tay) của các cánh tay trong một lớp, xa trước gần sau
function vePhan(g, NV, P, k, arms) {
  const A = kieuAo(NV, P), rim = k.hairSt?.rim;
  const da = { f: P.skin.f, s: P.skin.s, so: k.SO(9), h: P.skin.h, l: P.skin.l, lw: LS, rim };
  const ao = A.ao && { f: A.ao.f, s: A.ao.s, so: k.SO(11), h: A.ao.h, l: A.ao.l, lw: LW, rim };
  const parts = [];
  for (const { R, chi } of arms) {
    const { S, E, W, T, huong, a } = R, w = TL.w;
    const L = TL.L1 + TL.L2, dai = A.ao ? A.dai : 0;
    // bắp tay: da, rồi tay áo phủ từ vai tới `dai`
    if (chi.bap) parts.push({ z: (S[3] + E[3]) / 2, fn: () => {
      cel(g, ong(S, E, w[0] * S[2], w[1] * E[2], { ph: .14, at: .38 }), da);
      if (dai > 0) {
        const u = Math.min(1, dai / TL.L1), M = lerp2(S, E, u), fm = S[2] + (E[2] - S[2]) * u;
        cel(g, ong(S, M, w[0] * 1.14 * S[2], (w[0] + (w[1] - w[0]) * u) * 1.2 * fm, { ph: .08, at: .35, cuoiBang: u < 1 }), ao);
        if (dai < TL.L1 && A.vien) cel(g, ong(lerp2(S, E, Math.max(0, u - .1)), M, w[1] * 1.22 * fm, w[1] * 1.22 * fm, { dauBang: true, cuoiBang: true }), { ...ao, f: A.vien.f, s: A.vien.s, l: A.vien.l });
      }
    } });
    // cẳng tay: da, tay áo nếu dài quá khuỷu, cổ tay áo, băng cổ tay
    if (chi.cang) parts.push({ z: (E[3] + W[3]) / 2 + 1, fn: () => {
      cel(g, ong(E, W, w[2] * E[2], w[3] * W[2], { ph: .16, at: .26 }), da);
      if (dai > TL.L1) {
        const u = Math.min(1, (dai - TL.L1) / TL.L2), M = lerp2(E, W, u), fm = E[2] + (W[2] - E[2]) * u;
        cel(g, ong(E, M, w[2] * 1.16 * E[2], (w[2] + (w[3] - w[2]) * u) * 1.24 * fm, { ph: .1, at: .3, cuoiBang: true }), ao);
        const vc = A.vien || { f: mix(A.ao.f, A.ao.s, .5), s: A.ao.s, l: A.ao.l };
        if (u > .9) cel(g, ong(lerp2(E, W, .84), lerp2(E, W, .97), w[3] * 1.34 * fm, w[3] * 1.34 * fm, { dauBang: true, cuoiBang: true }), { ...ao, f: vc.f, s: vc.s, l: vc.l });
      }
      if (A.bang) cel(g, ong(lerp2(E, W, .72), lerp2(E, W, .98), w[3] * 1.36 * W[2], w[3] * 1.32 * W[2], { dauBang: true, cuoiBang: true }), { f: A.bang.f, s: A.bang.s, so: k.SO(8), h: A.bang.h, l: A.bang.l, lw: LS, rim });
    } });
    // bàn tay: hướng trên màn hình = hình chiếu của `huong`; co theo trục ngón khi ngón chĩa vào máy
    const dx = T[0] - W[0], dy = T[1] - W[1], pl = Math.hypot(dx, dy) / (TL.HL * W[2]);   // HL = bàn tay 170 × kb
    const fa = pl > .18 ? Math.atan2(dy, dx) : Math.atan2(W[1] - E[1], W[0] - E[0]);
    const st = A.gang ? { f: A.gang.f, s: A.gang.s, so: k.SO(8), h: A.gang.h, l: A.gang.l, lw: LS, rim } : da;
    if (chi.ban) parts.push({ z: (W[3] + T[3]) / 2 + 2, fn: () => banTay(g, a.ban || 'nam', st, W[0], W[1], fa, TL.kb * W[2] * Math.max(.38, Math.min(1, pl)), TL.kb * W[2], a.ngua) });
  }
  parts.sort((p, q) => p.z - q.z).forEach(p => p.fn());
}

// o.tay: tên tư thế (tu-the.js, NV.tuthe đè), hoặc { P: {...}, T: {...} }. Trả về hàm ve(lop) cho nhanvat gọi ở ba chỗ:
//   'sau' (trước thân: tay xa máy), 'than' (sau cổ áo, trước mặt), 'mat' (sau cùng: tay đưa lên mặt, đè lên kính, tóc).
import { TU_THE } from './tu-the.js';
export function chuanBiTay(g, NV, P, k, o) {
  const def = typeof o.tay === 'string' ? (NV.tuthe?.[o.tay] || TU_THE[o.tay]) : o.tay;
  if (!def) return () => {};
  const K = o.tayK || 1, view = k.view, lop = { sau: [], than: [], mat: [] };
  for (const ben of ['P', 'T']) {
    const a = def[ben]; if (!a) continue;
    const R = tinhTay(NV, view, ben, a, K, k.E?.shoulders || 0);
    const l = a.lop || (a.moc ? 'mat' : (R.S[3] < -20 && R.W[3] < 60) ? 'sau' : 'than');
    // tay xa máy vươn ra trước thân (góc q, side): vai và bắp tay vẫn nằm SAU thân (khớp vai ở phía khuất), chỉ cẳng tay + bàn tay ra trước
    if (l !== 'sau' && !a.lop && R.S[3] < -20 && R.E[3] < 80) { lop.sau.push({ R, chi: { bap: 1 } }); lop[l].push({ R, chi: { cang: 1, ban: 1 } }); }
    else lop[l].push({ R, chi: { bap: 1, cang: 1, ban: 1 } });
  }
  return l => { if (lop[l].length) vePhan(g, NV, P, k, lop[l]); };
}
// khung xương (để soi tỉ lệ ở ?test=pose&xuong=1)
export function xuong(g, NV, view, o) {
  const def = typeof o.tay === 'string' ? (NV.tuthe?.[o.tay] || TU_THE[o.tay]) : o.tay; if (!def) return;
  for (const ben of ['P', 'T']) {
    if (!def[ben]) continue;
    const R = tinhTay(NV, view, ben, def[ben], o.tayK || 1);
    line(g, [R.S, R.E, R.W, R.T].map(p => [p[0], p[1]]), '#e0206a', 2);
    for (const p of [R.S, R.E, R.W]) { g.fillStyle = '#e0206a'; g.beginPath(); g.arc(p[0], p[1], 5, 0, 7); g.fill(); }
  }
}

// —— điểm trên tay ra toạ độ đầu (head-local, cùng hệ với nhanvat): gắn hiệu ứng vào tay (cầu khí giữa hai lòng bàn tay, gốc tia, tia lửa ở ngón).
// tay: tên tư thế hoặc {P,T}; ben: 'P' | 'T'; cho: 'W' cổ tay | 'T' đầu ngón | 'L' giữa lòng bàn tay. Trả [x, y] (đã chiếu phối cảnh như lúc vẽ).
// Ra màn hình: [X + x * s * (lat ? -1 : 1), Y + y * s] với X, Y, s, lat là chỗ đặt nhân vật.
export function diemTay(NV, view, tay, ben = 'P', cho = 'L', K = 1) {
  const def = typeof tay === 'string' ? (NV.tuthe?.[tay] || TU_THE[tay]) : tay;
  if (!def?.[ben]) return null;
  const R = tinhTay(NV, view, ben, def[ben], K);
  if (cho === 'W') return [R.W[0], R.W[1]];
  if (cho === 'T') return [R.T[0], R.T[1]];
  return [(R.W[0] + R.T[0]) / 2, (R.W[1] + R.T[1]) / 2];
}
