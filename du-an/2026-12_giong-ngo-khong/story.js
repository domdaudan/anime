// Đêm Bến Thành: dòng thời gian (KICH-BAN.md §4). 116 BPM, 29 ô nhịp = 60 s; mọi điểm cắt rơi vào đầu ô nhịp của nhạc.
export const BPM = 116;            // phải trùng BPM trong music/score.py
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const bar = n => n * BAR;
export const beat = n => n * BEAT;
export const DUR = +bar(29).toFixed(3);   // 60.0

export const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
export const q8 = t => Math.floor(t * 8 + 1e-6) / 8;
export const qc12 = t => Math.ceil(t * 12 - 1e-6) / 12;

export const T = {
  duoi: bar(1) + beat(1.5),      // đuôi khỉ phất qua trăng
  roi: bar(4) + beat(.5),        // Ngộ Không đáp xuống mái sạp
  title: bar(5),
  chan: bar(7),                  // cháu bước lên chắn
  lao: bar(9),                   // trận 1: cháu lao vào (ô 9–10)
  phanThan: bar(12) + beat(2),   // thổi lông: bảy tiếng phụt
  pha: bar(13),
  xo: bar(14) + beat(1),         // bà bị xô ngã
  im: bar(15),                   // nhạc tắt
  tim: bar(16) + beat(1),
  nam: bar(17),
  lon: bar(18),                  // lớn bổng
  bung: bar(18) + beat(3),
  ggiong: bar(19),
  dau: bar(20),                  // trận 2 (ô 20–21)
  vay: bar(22),
  tre: bar(23),                  // đòn gánh hoá cây tre
  quet: bar(23) + beat(1.5),
  ep: bar(24),
  tra: bar(25),
  thua: bar(26),
  dongHo: bar(26) + beat(3),     // đồng hồ chạy lại 12:01
  om: bar(27),
  tiep: bar(28),
  end: DUR - .5,
  play: -9,
};

// Lời thoại (seed: đọc lại riêng một câu khi Whisper nghe sai). Giọng: voice/giong.json (C cháu, G Gióng, K Ngộ Không, B bà Tư). Đọc: sh voice/run.sh
export const VO = [
  { id: 'k0', t: bar(1) + .5, who: 'K', text: 'Hà hà hà!' },
  { id: 'b1', t: bar(3) + .3, who: 'B', seed: 67, text: 'Về thôi con, khuya rồi.' },
  { id: 'k1', t: bar(4) + .45, who: 'K', text: 'Đào ngon thế này, để lão Tôn nếm thử!' },
  { id: 'b2', t: bar(6) + .1, who: 'B', text: 'Trả đây! Đào để mai bán lấy tiền thuốc!' },
  { id: 'k2', t: bar(8) + .2, who: 'K', seed: 63, text: 'Nhóc câm mà cũng đòi cản lão Tôn à?' },
  { id: 'k3', t: bar(11) + .25, who: 'K', text: 'Chán! Chẳng ai đáng đánh cả!' },
  { id: 'k4', t: bar(12) + .2, who: 'K', text: 'Phân thân!' },
  { id: 'b3', t: bar(14) + .62, who: 'B', text: 'Ối!' },
  { id: 'c1', t: bar(17) + .5, who: 'C', text: 'Bà ơi… để cháu.' },
  { id: 'g1', t: bar(19) + .35, who: 'G', seed: 74, text: 'Ta là Gióng!' },
  { id: 'k5', t: bar(22) + .3, who: 'K', seed: 68, text: 'Lên hết!' },
  { id: 'g2', t: bar(25) + .6, who: 'G', text: 'Trả đào cho bà.' },
  { id: 'k6', t: bar(26) + .7, who: 'K', seed: 63, text: 'Lão Tôn thua.' },
  { id: 'b4', t: bar(27) + .45, who: 'B', text: 'Cháu bà nói được rồi…' },
];

// cảnh: [bắt đầu, kết thúc, tên hàm trong scenes.js]
const TEN = ['dongHo', 'maiCho', 'quangTruong', 'donSap', 'giatDao', 'tua', 'baDoi', 'chanBa', 'khinh', 'tran1', 'tran1b', 'cuoiTo',
  'phanThan', 'phaCho', 'xoNga', 'imLang', 'matChau', 'dungDay', 'lonBong', 'taLaGiong', 'tran2', 'tran2b', 'vayGiong', 'quetTre',
  'epThap', 'traDao', 'thua', 'omBa', 'conTiep'];
export const SHOTS = TEN.map((n, i) => [bar(i), i === TEN.length - 1 ? DUR : bar(i + 1), n]);
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
