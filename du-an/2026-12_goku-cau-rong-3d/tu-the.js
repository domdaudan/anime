// Thư viện tư thế tay dùng chung (tay.js vẽ). Viết MỘT lần trong không gian thân, đúng ở cả ba góc front | q | side.
// Không gian thân = nhân vật nhìn thẳng vào máy: x sang phải màn hình (phía tay trái nhân vật), y xuống, z về phía máy (= hướng mặt).
// Ở góc q / side nhân vật quay sang phải màn hình nên z (phía trước mặt) thành sang phải; P là tay gần máy, T là tay xa.
// Mỗi tay: co: [dx,dy,dz] cổ tay so với vai · hoặc moc: 'mui' | 'cam' | 'thai' (đầu ngón chạm điểm neo trên mặt) + lech
//          ban: nam | chi | kinh | xoe | mo | khum (tay.js BAN_TAY) · huong: hướng ngón tay · ngua: lật bàn tay · pole: hướng khuỷu
//          lop: 'sau' | 'than' | 'mat' (mặc định tự chọn theo độ sâu)
// Nhân vật thêm tư thế riêng ở nv/<tên>.js: export const tuthe = { ten: {...} }. Tư thế mới cho mọi phim: thêm vào đây,
// rồi duyệt trên index.html?test=pose&nv=<tên> (QUY-TRINH bước 3) trước khi dựng.
const BUONG_P = { co: [-20, 430, 40], ban: 'xoe', huong: [0, 1, .1] };
const BUONG_T = { co: [20, 430, 40], ban: 'xoe', huong: [0, 1, .1], ngua: true };

export const TU_THE = {
  buong: { P: BUONG_P, T: BUONG_T },                                       // tay buông xuôi (phần lớn ra khỏi khung bán thân)
  khoanh: {                                                                // khoanh tay trước ngực
    P: { co: [250, 120, 150], ban: 'nam', huong: [1, -.1, 0], pole: [-.4, 1, 0] },
    T: { co: [-250, 100, 120], ban: 'nam', huong: [-1, -.1, 0], pole: [.4, 1, 0] },
  },
  chi: { P: { co: [70, 20, 500], ban: 'chi', huong: [.1, 0, 1] }, T: BUONG_T },   // chỉ về phía trước mặt
  'thu-the': {                                                             // thủ thế: hai nắm tay trước ngực
    P: { co: [90, 20, 250], ban: 'nam', huong: [0, -.75, .65], pole: [-.4, 1, -.2] },
    T: { co: [-70, 0, 300], ban: 'nam', huong: [0, -.75, .65], pole: [.4, 1, -.2] },
  },
  vay: { P: BUONG_P, T: { co: [80, -290, 60], ban: 'xoe', huong: [.1, -1, 0], pole: [.8, .5, -.2] } },   // giơ tay vẫy
  'kame-tu': {                                                             // gom khí bên hông phải (ngang eo, cạnh sườn): hai bàn tay khum ôm cầu, ngón chĩa ra sau
    P: { co: [-40, 330, -80], ban: 'khum', huong: [0, .15, -1], pole: [-.6, .3, .5] },
    T: { co: [-290, 350, -40], ban: 'khum', huong: [0, -.15, -1], ngua: true, pole: [.2, .5, .6] },
  },
  'kame-ban': {                                                            // bung chiêu: hai tay đẩy thẳng ra trước, cổ tay chạm nhau, bàn tay xoè
    P: { co: [140, 40, 480], ban: 'mo', huong: [0, -.6, .8], pole: [-.3, .9, 0] },
    T: { co: [-145, 52, 480], ban: 'mo', huong: [0, .6, .8], ngua: true, pole: [.3, .9, 0] },
  },
  'day-kinh-len': { P: { co: [70, 60, 260], ban: 'kinh', huong: [.1, -1, .25], pole: [-.6, 1, .2] }, T: BUONG_T },   // nhấc tay lên giữa chừng (hình giữa trước day-kinh)
  'day-kinh': { P: { moc: 'mui', ban: 'kinh', huong: [.1, -1, .3], pole: [-.6, 1, .2] }, T: BUONG_T },   // đẩy gọng kính bằng hai ngón
};
