// Khuôn anime-pov: dòng thời gian của phim. Mọi điểm cắt rơi vào ô nhịp của nhạc (cùng cách làm của demo gốc: story.js).
// Phim mẫu 12 s chỉ để kiểm tra khuôn: lia ngang phố mưa → tựa mạ crôm → cận nhân vật nói → khung tác động → giữ hình.
// Phim thật: viết TREATMENT.md trước, rồi thay T, VO, SHOTS, DUR ở đây và các cảnh trong scenes.js.
export const BPM = 116;            // phải trùng BPM trong music/score.py
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const bar = n => n * BAR;
export const beat = n => n * BEAT;
export const DUR = 12.0;

// Hoạt hình hạn chế: nhân vật 12 hình/giây (vẽ hai khung một hình), chớp mắt / nhép môi 8 hình/giây (ba khung một hình)
export const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
export const q8 = t => Math.floor(t * 8 + 1e-6) / 8;
export const qc12 = t => Math.ceil(t * 12 - 1e-6) / 12;

export const T = {
  title: bar(2),            // 4.14 tựa phim + kèn đồng
  bust: bar(3),             // 6.21 cận nhân vật
  impact: bar(4),           // 8.28 khung tác động 2 hình
  play: bar(3),             // nhiễu băng (tracking) ở một cú cắt gắn với băng hình
  end: DUR - .45,           // tắt tivi
};

// Lời thoại. who = 'D' thì phụ đề kiểu bộ đàm (chữ lục lam + nhãn), chữ khác: vàng kem (hud.js của gốc).
// Giọng của từng who: voice/giong.json. Đọc: sh voice/run.sh
export const VO = [
  { id: 'a1', t: bar(3) + .3, who: 'A', text: 'Khuôn đã sẵn sàng.' },
];

// cảnh: [bắt đầu, kết thúc, tên hàm trong scenes.js]
export const SHOTS = [
  [0, bar(2), 'pho'],
  [bar(2), bar(3), 'tua'],
  [bar(3), bar(4), 'can'],
  [bar(4), DUR, 'tacdong'],
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
