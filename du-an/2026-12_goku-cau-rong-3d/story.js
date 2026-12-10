// Goku đối đầu Trường Con ở Cầu Rồng: dòng thời gian. Mọi điểm cắt rơi vào đầu ô nhịp của nhạc (TREATMENT.md §3).
export const BPM = 116;            // phải trùng BPM trong music/score.py
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const bar = n => n * BAR;
export const beat = n => n * BEAT;
export const DUR = +bar(16).toFixed(3);   // 33.103

export const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
export const q8 = t => Math.floor(t * 8 + 1e-6) / 8;
export const qc12 = t => Math.ceil(t * 12 - 1e-6) / 12;

export const T = {
  may: bar(0) + 2.2,        // Cân Đẩu Vân vụt qua
  title: bar(2), tt: bar(1) + beat(2),
  goku: bar(3),
  tc: bar(4),
  glint: bar(4) + .5,       // kính loé
  charge: bar(5),           // bắt đầu gồng khí
  eyes: bar(6),
  hush: bar(6) + beat(3),   // một nhịp im trước cao trào
  fire: bar(7),             // HA! tia bắn
  push: bar(8) + beat(1.5), // đẩy kính
  hit: bar(9),              // tia trúng tròng kính, dội
  dragon: bar(10),          // rồng phun lửa
  boom: bar(11),            // trúng Goku
  burnt: bar(12),
  line: bar(13),
  end: bar(14),
  play: -9,                 // không dùng nhiễu dò băng
  off: DUR - .45,           // tắt tivi
};

// Lời thoại. Giọng của từng who: voice/giong.json (G = Goku, C = Trường Con). Đọc: sh voice/run.sh
export const VO = [
  { id: 'g1', t: bar(3) + .3, who: 'G', text: 'Nghe nói ở Đà Nẵng có người rất mạnh!' },
  { id: 't1', t: bar(4) + .35, who: 'C', text: 'Cháu tìm chú à?' },
  { id: 'g2', t: bar(5) + .15, who: 'G', text: 'Ka mê ha mê!' },
  { id: 'g3', t: bar(7), who: 'G', text: 'Ha!' },
  { id: 'g4', t: bar(10) + .5, who: 'G', text: 'Ơ kìa!' },
  { id: 't2', t: bar(13) + .25, who: 'C', text: 'Kính chú mua ở chợ Hàn đấy, cháu ạ.' },
];

// cảnh: [bắt đầu, kết thúc, tên hàm trong scenes.js]
export const SHOTS = [
  [0, bar(2), 'cau'],
  [bar(2), bar(3), 'tua'],
  [bar(3), bar(4), 'goku'],
  [bar(4), bar(5), 'truongcon'],
  [bar(5), bar(6), 'tuKhi'],
  [bar(6), bar(7), 'matGoku'],
  [bar(7), bar(8), 'ban'],
  [bar(8), bar(9), 'dayKinh'],
  [bar(9), bar(10), 'doi'],
  [bar(10), bar(11), 'rongPhun'],
  [bar(11), bar(12), 'trung'],
  [bar(12), bar(13), 'chay'],
  [bar(13), bar(14), 'chot'],
  [bar(14), DUR, 'ket'],
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
