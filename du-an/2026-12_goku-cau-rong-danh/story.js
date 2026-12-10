// Goku đối đầu Trường Con ở Cầu Rồng, bản 3 (thêm đánh tay đôi + Thái Dương Quyền): dòng thời gian. Mọi điểm cắt rơi vào đầu ô nhịp của nhạc (TREATMENT.md §3).
export const BPM = 116;            // phải trùng BPM trong music/score.py
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const bar = n => n * BAR;
export const beat = n => n * BEAT;
export const DUR = +bar(21).toFixed(3);   // 43.448

export const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
export const q8 = t => Math.floor(t * 8 + 1e-6) / 8;
export const qc12 = t => Math.ceil(t * 12 - 1e-6) / 12;

export const T = {
  may: bar(0) + 2.2,        // Cân Đẩu Vân vụt qua
  title: bar(2), tt: bar(1) + beat(2),
  goku: bar(3),
  tc: bar(4),
  glint: bar(4) + .5,       // kính loé
  danh: bar(5),             // ô 5–7: đánh tay đôi trên mặt cầu (Goku đáp xuống, đấm; song phi; Trường Con phản đòn)
  songPhi: bar(6),
  phan: bar(7),
  thaiDuong: bar(8),        // Thái Dương Quyền: gồng ở nhịp 1–3, chớp loá ở nhịp 4
  loa: bar(8) + beat(3),
  choi: bar(9),             // Trường Con không chói (kính đen)
  charge: bar(10),          // bắt đầu gồng khí
  eyes: bar(11),
  hush: bar(11) + beat(3),  // một nhịp im trước cao trào
  fire: bar(12),            // HA! tia bắn
  push: bar(13) + beat(1.5), // đẩy kính
  hit: bar(14),             // tia trúng tròng kính, dội
  dragon: bar(15),          // rồng phun lửa
  boom: bar(16),            // trúng Goku
  burnt: bar(17),
  line: bar(18),
  end: bar(19),
  play: -9,                 // không dùng nhiễu dò băng
  off: DUR - .45,           // tắt tivi
};

// Lời thoại. Giọng của từng who: voice/giong.json (G = Goku, C = Trường Con). Đọc: sh voice/run.sh
export const VO = [
  { id: 'g1', t: bar(3) + .3, who: 'G', text: 'Nghe nói ở Đà Nẵng có người rất mạnh!' },
  { id: 't1', t: bar(4) + .35, who: 'C', text: 'Cháu tìm chú à?' },
  { id: 'g5', t: bar(8) + .2, who: 'G', text: 'Thái Dương Quyền!' },
  { id: 't3', t: bar(9) + .6, who: 'C', text: 'Chói gì đâu, cháu.' },
  { id: 'g2', t: bar(10) + .15, who: 'G', text: 'Ka mê ha mê!' },
  { id: 'g3', t: bar(12), who: 'G', text: 'Ha!' },
  { id: 'g4', t: bar(15) + .5, who: 'G', text: 'Ơ kìa!' },
  { id: 't2', t: bar(18) + .25, who: 'C', text: 'Kính chú mua ở chợ Hàn đấy, cháu ạ.' },
];

// cảnh: [bắt đầu, kết thúc, tên hàm trong scenes.js]
export const SHOTS = [
  [0, bar(2), 'cau'],
  [bar(2), bar(3), 'tua'],
  [bar(3), bar(4), 'goku'],
  [bar(4), bar(5), 'truongcon'],
  [bar(5), bar(6), 'daoDau'],     // đánh tay đôi: rộng ngang
  [bar(6), bar(7), 'songPhi'],    // song phi: trung ngang
  [bar(7), bar(8), 'phanDon'],    // Trường Con phản đòn: rộng ngang
  [bar(8), bar(9), 'thaiDuong'],  // Thái Dương Quyền: chính diện
  [bar(9), bar(10), 'khongChoi'], // Trường Con trong ánh loá: không hề hấn
  [bar(10), bar(11), 'tuKhi'],
  [bar(11), bar(12), 'matGoku'],
  [bar(12), bar(13), 'ban'],
  [bar(13), bar(14), 'dayKinh'],
  [bar(14), bar(15), 'doi'],
  [bar(15), bar(16), 'rongPhun'],
  [bar(16), bar(17), 'trung'],
  [bar(17), bar(18), 'chay'],
  [bar(18), bar(19), 'chot'],
  [bar(19), DUR, 'ket'],
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
