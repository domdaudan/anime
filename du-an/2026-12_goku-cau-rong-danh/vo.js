// Đánh nhau: thế võ cả người, nối thế theo nhịp 80s, điểm chạm (nắm đấm, mũi giày, đầu, ngực) ra màn hình. Thêm 09/12/2026.
// Trước đây phim chỉ có chiêu thức (một người đứng vận công, bắn tia); hai người lao vào nhau thì mỗi cảnh phải tự đặt tay, chân, khoảng cách.
// Nguyên tắc:
//   1. Thế võ (THE_VO) = tay + chân + thân nghiêng + biểu cảm, viết MỘT lần trong không gian thân như tu-the.js / chan.js.
//      Đánh nhau vẽ ở góc NGANG (side): hai người đối mặt, A quay phải, B quay trái (lat). Máy đứng vuông góc với đường nối hai người
//      (may.js may2NV), không vượt trục 180°. Chính diện chỉ dùng cho khoảnh khắc một người (vận công, chịu đòn vào máy).
//   2. Diễn bằng mốc (dien): mỗi mốc là một thế + chỗ đứng. Nhịp 80s: nhân vật vẽ "trên hai" (12 hình/giây), thế đánh đổi bằng CẮT
//      (không có hình trung gian, hình đầu sau cắt có vệt nhoè), dồn sức thì ÊM (nội suy có giảm tốc), trúng đòn thì DỪNG hình 2–4 hình.
//   3. Khoảng cách không đặt bằng mắt: khoangCham() tính chỗ đứng để nắm đấm / mũi giày của A chạm đúng chỗ trên người B.
//   4. Mỗi nhân vật đánh theo cách của mình. Thế lấy theo ba tầng, tầng trên đè tầng dưới (đè từng phần: chỉ ghi tay thì chân, thân giữ của tầng dưới):
//        nv/<tên>.js  export const vo = { the: { lao: {...} } }     thế riêng của nhân vật
//        KIEU_VO[NV.vo.kieu]                                       kiểu võ dùng chung cho nhiều nhân vật (võ sĩ anime, người thường…)
//        THE_VO                                                    thế chung, trung tính (người bình thường biết đánh)
//      Sở thích về dáng của MỘT nhân vật (ví dụ "Goku lao hai tay duỗi thẳng ra sau") ghi ở kiểu võ hoặc thế riêng của nhân vật đó, không sửa THE_VO.
// Thế mới cho mọi phim: thêm vào THE_VO; kiểu mới: thêm vào KIEU_VO. Duyệt trên index.html?test=vo&nv=<tên> (mỗi ô ghi thế lấy từ tầng nào),
// rồi xem chuyển động ở ?test=danh&a=<tên>&b=<tên>.
import { diemTay } from './tay.js';
import { diemChan, dayChan } from './chan.js';
import { DX, khoiThan } from './than.js';

// —— thư viện thế võ. tay/chan: { P, T } như tu-the.js / chan.js (P = tay/chân phải của nhân vật = phía GẦN máy ở góc ngang). z = phía trước mặt.
// nghieng: độ (+ chúi tới, − ngả ra sau, quanh khớp hông). expr: biểu cảm. bay: nhấc khỏi mặt đất (đơn vị cục bộ) khi nhảy / bị hất.
const NAM = 'nam';
export const THE_VO = {
  thu: {   // thủ thế: đứng nghiêng, chân gần bước trước; tay trước (cùng phía chân trước) vươn xa ngang cằm, tay sau thu sát cằm — hai tay khác nhau, không chụm
    tay: { P: { co: [60, 10, 370], ban: NAM, huong: [0, -.6, .8], pole: [-.3, 1, -.1] }, T: { co: [-110, -40, 170], ban: NAM, huong: [0, -.8, .6], pole: [.4, 1, -.3] } },
    chan: { P: { co: [-10, 640, 210], pole: [0, 0, 1], huong: [0, 0, 1] }, T: { co: [10, 655, -230], pole: [0, 0, 1], huong: [.4, 0, .9] } },
    nghieng: 5, expr: 'determined',
  },
  lao: {   // lao tới (chung): chúi người, chạy nước rút, tay ngược chân: tay gần vung ra sau, tay xa đưa ra trước, khuỷu gập ~90°
    tay: { P: { co: [-30, 300, -130], ban: NAM, huong: [0, .5, .85], pole: [0, -.2, -1] }, T: { co: [30, 60, 250], ban: NAM, huong: [0, -.6, .8], pole: [0, 1, .3] } },
    chan: { P: { co: [0, 470, 330], pole: [0, 0, 1], huong: [0, .2, 1] }, T: { co: [0, 610, -420], pole: [0, 0, 1], huong: [0, .6, .8] } },
    nghieng: 24, expr: 'determined',
  },
  'dam-thu': {   // lấy đà: tay gần rút về hông, tay xa đưa ra trước che, ngả nhẹ ra sau
    tay: { P: { co: [-30, 300, -70], ban: NAM, huong: [0, -.2, 1], pole: [-.2, .2, -1] }, T: { co: [-40, 60, 360], ban: NAM, huong: [0, -.5, .9], pole: [.4, 1, -.2] } },
    chan: { P: { co: [-10, 610, 260], pole: [0, 0, 1], huong: [0, 0, 1] }, T: { co: [10, 640, -280], pole: [0, 0, 1], huong: [.4, 0, .9] } },
    nghieng: -6, expr: 'determined',
  },
  dam: {   // đấm thẳng: tay gần duỗi hết, tay xa rút về ngực, chân trước khuỵu, chân sau đạp thẳng
    tay: { P: { co: [70, 50, 470], ban: NAM, huong: [0, 0, 1], pole: [-1, .4, 0] }, T: { co: [-60, 150, 110], ban: NAM, huong: [0, -.6, .8], pole: [.5, 1, -.3] } },
    chan: { P: { co: [-10, 560, 360], pole: [0, 0, 1], huong: [0, 0, 1] }, T: { co: [10, 630, -380], pole: [0, 0, 1], huong: [.4, .3, .9] } },
    nghieng: 16, expr: 'determined',
  },
  'da-thu': {   // co gối lấy đà đá: gối gần nâng ngang hông, cẳng gập
    tay: { P: { co: [70, 60, 300], ban: NAM, huong: [0, -.6, .8], pole: [-.3, 1, -.1] }, T: { co: [-100, -30, 180], ban: NAM, huong: [0, -.8, .6], pole: [.4, 1, -.3] } },   // giữ thủ trước người, không quặt tay ra sau
    chan: { P: { co: [0, 230, 300], pole: [0, -.3, 1], huong: [0, .5, .8] }, T: { co: [10, 690, -60], pole: [0, 0, 1], huong: [.3, 0, 1] } },
    nghieng: -10, expr: 'determined',
  },
  da: {   // đá thẳng: chân gần duỗi ngang hông, thân ngả ra sau giữ thăng bằng
    tay: { P: { co: [80, 90, 330], ban: NAM, huong: [0, -.5, .85], pole: [-.3, 1, -.1] }, T: { co: [-100, -20, 190], ban: NAM, huong: [0, -.8, .6], pole: [.4, 1, -.3] } },   // thân ngả sau, hai tay vẫn che trước
    chan: { P: { co: [0, -40, 690], pole: [0, -1, .2], huong: [0, -.9, .4] }, T: { co: [10, 695, -80], pole: [0, 0, 1], huong: [.3, 0, 1] } },
    nghieng: -24, expr: 'determined',
  },
  nhay: {   // lấy đà nhảy: khuỵu sâu hai gối, chúi tới, hai tay duỗi vung ra sau-xuống (hình giữ ngay trước khi bật lên)
    tay: { P: { co: [-40, 380, -320], ban: NAM, huong: [0, .7, -.7], pole: [0, -1, 0] }, T: { co: [40, 340, -360], ban: NAM, huong: [0, .6, -.8], pole: [0, -1, 0] } },
    chan: { P: { co: [-20, 470, 200], pole: [0, 0, 1], huong: [0, 0, 1] }, T: { co: [20, 490, -180], pole: [0, 0, 1], huong: [.3, .2, .9] } },
    nghieng: 18, expr: 'determined',
  },
  'song-phi': {   // song phi (nhảy đá bay hai chân): trên không, hai chân duỗi thẳng tới trước sát nhau, thân ngả sau, hai tay duỗi ra sau giữ thăng bằng.
                  // Độ cao trên không cho bằng y của mốc (dien) — tính bằng khoangCham(...).lechDoc để mũi giày trúng đúng chỗ
    tay: { P: { co: [-40, 260, -420], ban: NAM, huong: [0, .5, -.85], pole: [0, -1, 0] }, T: { co: [40, 200, -440], ban: NAM, huong: [0, .4, -.9], pole: [0, -1, 0] } },
    chan: { P: { co: [-20, 60, 700], pole: [0, -1, .1], huong: [0, -.9, .3] }, T: { co: [20, 130, 680], pole: [0, -1, .1], huong: [0, -.85, .4] } },
    nghieng: -32, expr: 'determined', mouth: 'pant', bay: 120,
  },
  'tiep-dat': {   // tiếp đất sau cú nhảy: khuỵu gối, chân trước chống, hai tay giữ thủ thấp
    tay: { P: { co: [60, 120, 300], ban: NAM, huong: [0, -.5, .85], pole: [-.3, 1, -.1] }, T: { co: [-100, 40, 200], ban: NAM, huong: [0, -.7, .7], pole: [.4, 1, -.3] } },
    chan: { P: { co: [-20, 500, 280], pole: [0, 0, 1], huong: [0, 0, 1] }, T: { co: [20, 520, -240], pole: [0, 0, 1], huong: [.3, .3, .9] } },
    nghieng: 14, expr: 'determined',
  },
  do: {   // đỡ: hai cẳng tay dựng đứng trước mặt, thụp thấp
    tay: { P: { co: [70, -60, 250], ban: NAM, huong: [0, -1, .1], pole: [-.3, 1, .4] }, T: { co: [-50, -30, 290], ban: NAM, huong: [0, -1, .1], pole: [.3, 1, .4] } },
    chan: { P: { co: [-10, 580, 230], pole: [0, 0, 1], huong: [0, 0, 1] }, T: { co: [10, 610, -280], pole: [0, 0, 1], huong: [.4, 0, .9] } },
    nghieng: 8, expr: 'panting',
  },
  trung: {   // trúng đòn: ngả ra sau, tay văng ra trước theo quán tính, mắt nhắm
    tay: { P: { co: [-20, 140, 330], ban: 'xoe', huong: [0, .2, 1], pole: [-.3, 1, -.4] }, T: { co: [20, 60, 360], ban: 'xoe', huong: [0, -.2, 1], pole: [.3, 1, -.4] } },
    chan: { P: { co: [-10, 660, 190], pole: [0, 0, 1], huong: [0, -.2, 1] }, T: { co: [10, 690, -120], pole: [0, 0, 1], huong: [.3, 0, 1] } },
    nghieng: -26, expr: 'closed',
  },
  bay: {   // bị hất bay: ngả hẳn ra sau, hai chân co lên trước
    tay: { P: { co: [0, 40, 380], ban: 'xoe', huong: [0, 0, 1], pole: [-.3, 1, -.4] }, T: { co: [20, -60, 380], ban: 'xoe', huong: [0, -.4, 1], pole: [.3, 1, -.4] } },
    chan: { P: { co: [0, 470, 380], pole: [0, 0, 1], huong: [0, -.4, 1] }, T: { co: [10, 560, 260], pole: [0, 0, 1], huong: [0, -.2, 1] } },
    nghieng: -42, expr: 'closed', bay: 180,
  },
};
// —— kiểu võ: bộ thế đè lên THE_VO, dùng chung cho các nhân vật cùng lối đánh. Chỉ ghi thế khác với thế chung, và chỉ ghi phần khác (tay | chan | nghieng…).
export const KIEU_VO = {
  'vo-thuat': {   // võ sĩ anime tay không (Goku…). Người dùng chốt 09/12/2026 cho Goku: lao thì hai tay DUỖI THẲNG ra sau, không gập khuỷu
    lao: {   // cổ tay đặt xa hơn tầm với (~494) để IK kéo thẳng hết; tay xa cao hơn một chút để ở góc ngang vẫn thấy cả hai tay
      tay: { P: { co: [-40, 250, -480], ban: NAM, huong: [0, .46, -.89], pole: [0, -1, 0] }, T: { co: [40, 170, -510], ban: NAM, huong: [0, .32, -.95], pole: [0, -1, 0] } },
    },
  },
};

// —— lấy thế của một nhân vật theo ba tầng (riêng → kiểu → chung), đè từng phần ——
const voCua = NV => ({ ...(NV?.vo || {}), the: { ...(NV?.thevo || {}), ...(NV?.vo?.the || {}) } });   // NV.thevo: tên cũ của NV.vo.the
const kieuCua = NV => [].concat(voCua(NV).kieu || []).map(k => KIEU_VO[k] || {});
function de(duoi, tren) {   // tầng trên đè tầng dưới: tay / chan đè theo từng bên P / T
  if (!duoi) return tren; if (!tren) return duoi;
  const r = { ...duoi, ...tren };
  for (const k of ['tay', 'chan']) if (tren[k] && duoi[k]) r[k] = { ...duoi[k], ...tren[k] };
  return r;
}
export function theVo(NV, ten) {
  if (typeof ten !== 'string') return ten;
  let T = THE_VO[ten];
  for (const K of kieuCua(NV)) T = de(T, K[ten]);
  return de(T, voCua(NV).the[ten]);
}
// thế lấy từ tầng nào (để bảng duyệt ghi rõ): 'riêng' | 'kiểu <tên>' | 'chung'
export function nguonVo(NV, ten) {
  const v = voCua(NV);
  if (v.the[ten]) return 'riêng';
  const k = [].concat(v.kieu || []).filter(k => KIEU_VO[k]?.[ten]);
  return k.length ? 'kiểu ' + k.join(' + ') : 'chung';
}
export const tenTheVo = NV => [...new Set([...Object.keys(THE_VO), ...kieuCua(NV).flatMap(Object.keys), ...Object.keys(voCua(NV).the)])];
// màu khí của nhân vật (ảnh dư khi lao, chớp va chạm khi đánh trúng): NV.vo.mau
export const mauVo = (NV, macDinh = '#ffd24a') => NV?.vo?.mau || macDinh;

// —— trộn hai thế (u 0 → 1): số thì nội suy, kiểu bàn tay / biểu cảm đổi ở giữa ——
const lerp = (a, b, u) => a + (b - a) * u;
const lerpV = (a, b, u) => a && b ? a.map((v, i) => lerp(v, b[i], u)) : (u < .5 ? a : b);
function tronChi(a, b, u) {
  if (!a || !b) return u < .5 ? a : b;
  const r = { ...(u < .5 ? a : b) };
  for (const k of ['co', 'huong', 'pole']) if (a[k] || b[k]) r[k] = lerpV(a[k], b[k], u);
  return r;
}
export function tron(NV, A, B, u) {
  A = theVo(NV, A); B = theVo(NV, B);
  if (u <= 0) return A; if (u >= 1) return B;
  const r = { ...(u < .5 ? A : B), tay: {}, chan: {} };
  for (const k of ['tay', 'chan']) for (const b of ['P', 'T']) r[k][b] = tronChi(A[k]?.[b], B[k]?.[b], u);
  r.nghieng = lerp(A.nghieng || 0, B.nghieng || 0, u);
  r.bay = lerp(A.bay || 0, B.bay || 0, u);
  return r;
}

// —— diễn theo mốc ——
// moc: [{ t, the: tên | thế, x: chỗ đứng (m, theo trục sân khấu), y: độ cao nhảy (m), vao: 'cat' | 'em' | 'giu', ...ghi đè (expr, nghieng…) }], xếp theo t.
//   cat: tới t là đổi thế ngay, hình đầu có vệt nhoè (nhoe → 1) · giu: đổi ngay, không nhoè · em: nội suy từ mốc trước tới mốc này, giảm tốc cuối.
//   x, y luôn nội suy êm giữa hai mốc (thân trượt đi), trừ khi mốc có nhay: true (dịch chuyển tức thì).
// t được làm tròn về 12 hình/giây (vẽ trên hai), như nhân vật của gốc. Trả { the, x, y, nhoe, i } (i = mốc đang diễn).
// Mốc được làm tròn về lưới 12 hình/giây (r12) để thế mới hiện đúng ở hình có mốc (không trễ một hình, dừng hình không kẹt ở thế lấy đà).
const ss = u => u * u * (3 - 2 * u);
const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
export const r12 = t => Math.round(t * 12) / 12;
export function dien(NV, moc, t, o = {}) {
  const tq = o.tren1 ? t : q12(t);
  let i = 0; while (i + 1 < moc.length && r12(moc[i + 1].t) <= tq + 1e-6) i++;
  const M = { ...moc[i], t: r12(moc[i].t) }, N = moc[i + 1] && { ...moc[i + 1], t: r12(moc[i + 1].t) };
  const goc = m => { const T = theVo(NV, m.the); const r = { ...T }; for (const k of ['expr', 'nghieng', 'bay', 'mouth']) if (m[k] != null) r[k] = m[k]; return r; };
  let the = goc(M), x = M.x ?? 0, y = M.y ?? 0;
  if (N) {
    const u = Math.max(0, Math.min(1, (tq - M.t) / (N.t - M.t)));
    if (N.vao === 'em') the = tron(NV, the, goc(N), ss(u));
    if (!N.nhay) { const v = N.vao === 'em' ? ss(u) : 1 - (1 - u) * (1 - u); x = lerp(M.x ?? 0, N.x ?? M.x ?? 0, v); y = lerp(M.y ?? 0, N.y ?? M.y ?? 0, v); }
  }
  const nhoe = M.vao === 'cat' && tq - M.t < 1 / 12 + 1e-6 ? 1 : 0;
  return { the, x, y, nhoe, i, M };
}

// —— dừng hình khi trúng đòn: thời gian thật → thời gian diễn. dung: [[t, giây dừng], …] ——
export function tDung(t, dung = []) {
  let lui = 0;
  for (const [a, d] of dung) { if (t > a + d) lui += d; else if (t > a) lui += t - a; }
  return t - lui;
}

// —— chỗ đặt (2D hoặc từ may.js datNV) và điểm trên người ra màn hình ——
// dat = { X, Y, s, lat, view } : gốc toạ độ cục bộ của nhanvat. Thế đánh luôn ở góc ngang.
// Sân khấu phẳng (không có thế giới 3D): san = { x0: px của x = 0, dat: y px của mặt đất, s: tỉ lệ, cao: m }.
export const donViVo = (NV, cao = 1.75) => (dayChan(NV, null) + 120) / cao;   // đơn vị cục bộ / m (cùng cách với may.js)
export function datSan(san, NV, the, x, y = 0, lat = false) {
  const T = theVo(NV, the), u = donViVo(NV, san.cao), s = san.s, view = 'side';
  const day = dayChan(NV, T.chan);
  const nang = (T.bay || 0) * s + y * u * s;
  return { X: san.x0 + x * u * s - DX[view] * s * (lat ? -1 : 1), Y: san.dat - day * s - nang, s, lat, view };
}
const xoayQuanh = (p, c, a) => a ? [c[0] + (p[0] - c[0]) * Math.cos(a) - (p[1] - c[1]) * Math.sin(a), c[1] + (p[0] - c[0]) * Math.sin(a) + (p[1] - c[1]) * Math.cos(a)] : p;
// cho: 'nam-P' | 'nam-T' (giữa nắm tay) · 'chan-P' | 'chan-T' (mũi giày) · 'goi-P' | 'goi-T' · 'dau' · 'nguc' · 'bung'
export function diemVo(NV, view, the, cho) {
  const T = theVo(NV, the), a = (T.nghieng || 0) * Math.PI / 180, H0 = [khoiThan(NV, view).dx || 0, 740];
  const [loai, ben] = cho.split('-');
  if (loai === 'chan') return diemChan(NV, view, T.chan, ben, 'M');
  if (loai === 'goi') return diemChan(NV, view, T.chan, ben, 'E');
  const p = loai === 'nam' ? diemTay(NV, view, T.tay, ben, 'L') : loai === 'dau' ? [10, 10] : loai === 'nguc' ? [H0[0] + 40, 380] : [H0[0] + 30, 600];
  return p && xoayQuanh(p, H0, a);
}
export const raManHinh = (dat, p) => [dat.X + p[0] * dat.s * (dat.lat ? -1 : 1), dat.Y + p[1] * dat.s];

// —— khoảng cách giữa hai chỗ đứng (m) để điểm `choA` của A (quay phải) chạm điểm `choB` của B (quay trái), cùng góc ngang ——
export function khoangCham(NVa, theA, choA, NVb, theB, choB, cao = 1.75) {
  const pa = diemVo(NVa, 'side', theA, choA), pb = diemVo(NVb, 'side', theB, choB);
  const ua = donViVo(NVa, cao), ub = donViVo(NVb, cao);
  // X_A + pa·s = X_B − pb·s, với X = chỗ đứng − DX·s (A) và chỗ đứng + DX·s (B).
  // lechDoc (m): điểm của A thấp hơn điểm của B bao nhiêu (đã tính độ nhấc `bay` của thế). Đòn trên không (song phi): cho A y = lechDoc ở mốc trúng
  const caoDat = (NV, the, p, u) => { const T = theVo(NV, the); return (dayChan(NV, T.chan) + (T.bay || 0) - p[1]) / u; };   // độ cao của điểm so với mặt đất (m)
  return { m: (pa[0] - DX.side) / ua + (pb[0] - DX.side) / ub, lechDoc: caoDat(NVb, theB, pb, ub) - caoDat(NVa, theA, pa, ua) };
}

// —— tham số vẽ cho nhanvat từ một thế ——
export const oVo = (the, them = {}) => ({ view: 'side', tay: the.tay, chan: the.chan, nghieng: the.nghieng || 0, expr: the.expr || 'determined', canhKhung: false, ...them });
