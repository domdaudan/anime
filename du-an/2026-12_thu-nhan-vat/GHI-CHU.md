# Thử cách làm nhân vật (09/12/2026)

Chép từ `khuon/`. Mục đích: sửa cách xưởng làm nhân vật, thử trên nhân vật của `2026-12_vong-quay-test`.

## Nhận xét nhân vật cũ (Vòng quay, ảnh ở `bang-mau/*-CU.jpg`)

Gốc rễ: khuôn không có bộ vẽ nhân vật dùng lại được, nên `engine/chars.js` (494 dòng) chép lại mặt, mắt, miệng từ head80, tự ghép mũ và tóc theo từng góc. Từ đó sinh ra các lỗi:

| Nhân vật | Lỗi | Luật bị lệch (`goc/STYLE.md`) |
|---|---|---|
| Thám tử nhí | góc 3/4 dùng mũ của góc thẳng, mũ không quay theo mặt | dựng mọi cảnh từ cùng một hàm đầu |
| | góc nghiêng: không có tóc gáy, mũ lơ lửng trên đầu | |
| | tai mũ thả xuống trông như tai nghe; thiếu vành trước ở góc thẳng | |
| | hầu như không thấy tóc: không lọn nhọn, không lớp tối bên dưới | tóc thành lọn chồng nhau, ngọn nhọn, có lớp tối |
| | thân là bao tải, tay là ống tròn, bàn tay là quả bóng | |
| Trường Con | mặt thẳng gần như không có bóng: mặt như mặt nạ giấy | lỗi "a face like a paper mask" |
| | góc nghiêng: cổ là khối trụ rời, mũi lõm, râu dê lơ lửng ngoài mặt | |
| | sơ mi trắng phẳng, ít bóng cạnh cứng; người đứng thẳng đơ, đối xứng | cel: nền phẳng + bóng cứng + sáng cứng |
| Cả hai | tỉ lệ lệch nhau: Trường Con ~8 đầu, thám tử ~3 đầu, không có bảng chiều cao | |

## Cách làm mới

- `nhanvat.js`: bộ vẽ chung (mặt, mắt, lông mày, miệng, mũi, cổ, các lớp tóc, bóng mái lên trán). Phần chung chép nguyên head80.
  **Đã kiểm:** `nv/mau.js` (nhân vật demo viết lại thành file thiết kế) vẽ ra giống head80 đúng từng điểm ảnh (độ lệch 0) ở `?test=model` và `?test=close`.
- **Luật (người dùng chốt 09/12/2026): nhân vật vẽ theo dạng head80, giống "Tàu đêm"** (`phim-phong-cach/du-an/2026-12_anime-tau-dem/engine/head.js`).
  Mặt, mắt, mũi, miệng, cổ, tỉ lệ đầu giữ nguyên head80. Nhân vật chỉ khác ở: tóc, màu, áo, phụ kiện (mũ, kính, ria…), kiểu mi (`nam`/`nu`).
  Không đè hình mặt (`mat.views`) để làm mặt dài, mặt trẻ con, mắt to; cách đó đã thử và bị loại.
- `nv/<tên>.js`: một file cho mỗi nhân vật: `mau` (bảng màu ngày qua `bangMau(BASE, riêng)`, ra đủ ngày, đêm, bình minh, bóng, ngược sáng),
  `mat` (`mi: 'nu' | 'nam'`; `mi: 'nam'` bỏ 3 sợi mi vểnh ở mắt thẳng/3/4 và sợi mi sau ở mắt nghiêng), `toc` (hình khối tóc theo góc), `bieucam`, `mieng`, các móc
  `sau` (đuôi tóc) · `than` (áo) · `co` (khăn, cổ áo, tai) · `giua` (sau mũ tóc) · `truoc` (mũ, kính, phụ kiện).
- Bảng mẫu chung: `index.html?test=model&nv=<tên>` (3 góc + 4 biểu cảm), `?test=light&nv=<tên>` (4 bộ ánh sáng), `?test=close&nv=<tên>`.
  `&cu=1` vẽ bằng head80 của gốc để so.

```sh
X=~/Developer/1-xuong/video/anime-pov; D=$X/du-an/2026-12_thu-nhan-vat
cd $X/lib && node core/render/still.mjs $D 1 --q "test=model&nv=tham-tu" --out /tmp/bm
```

## Đã làm (ảnh `bang-mau/<tên>-model.jpg`, `<tên>-light.jpg`; ảnh cũ `*-CU.jpg`)

- **Thám tử nhí** (`nv/tham-tu.js`): mặt head80 nguyên, mi con trai. Mũ thợ săn quay đúng theo góc, ngồi trên đầu, tai mũ gập lên, nơ trên đỉnh, vành trước và sau;
  mái nhọn dưới vành; tóc mai và gáy ngắn có ngọn nhọn; áo khoác ve nhọn; khăn vàng mù tạt là màu nhấn, nổi ở cả bốn bộ ánh sáng.
- **Trường Con** (`nv/truong-con.js`): mặt head80 nguyên, mi con trai. Mũ lưỡi trai trắng (mặt dưới lưỡi trai xanh rêu) quay theo góc;
  kính đen có dải sáng cạnh cứng, `E.kinh` 0..1 cho kính trễ xuống mũi lộ mắt; ria gọn rủ qua khoé miệng, chòm râu; tóc mai, gáy ngắn;
  sơ mi trắng phanh cổ trên khung vai head80 (vai y 138, cổ áo đứng sau gáy nên cổ không lơ lửng ở góc nghiêng); dây chuyền vàng là màu nhấn.
- **Tóc ngắn ở góc nghiêng:** cổ head80 hở sau gáy (tóc dài của demo và Tàu đêm che kín chỗ này). Nhân vật tóc ngắn đặt `toc.side.neck = CO_TOC_NGAN.side`
  (cổ nối lên tận chân sọ, hơi đổ về trước) và `toc.side.gay` = hình chân tóc gáy, vẽ đè lên cổ, dưới mặt và tai.
- **Khoa** (`nv/khoa.js`, ~110 dòng, nhân vật mới tự thiết kế để thử bộ vẽ): không đội mũ nên dùng đủ phần tóc head80 (mũ tóc, 7 lọn mái hất sang phải qua hàm `hat`,
  tóc hai bên ngắn tới dái tai, sợi lẻ, vầng sáng tóc, gáy tóc ngắn); áo khoác dạ ô liu có mũ trùm sau gáy, khuy gỗ; áo len cổ lọ đỏ rượu (màu nhấn).
  Làm từ đầu đến bảng mẫu duyệt được trong 2 lượt vẽ.
- Bài học khi làm phụ kiện: đặt toạ độ theo mốc head80 (mắt y 22, chân mũi 54, miệng 74, cằm 114, đỉnh sọ -80); áo phải bắt đầu ở y 138 hoặc có cổ áo che chân cổ.

## Chưa làm

- Thân toàn người (đứng, chạy, ra chiêu): bộ vẽ chung mới lo phần bán thân; cần bảng chiều cao và cách dựng thân, tay.

## Đã đưa vào khuôn (09/12/2026)

`nhanvat.js`, `nv/` (mau, khoa, tham-tu, truong-con), `test.js` đã chép vào `khuon/`; `CLAUDE.md`, `QUY-TRINH.md` (bước 3), skill `anime-80s` đã ghi cách làm.
Đã kiểm trên khuôn: `nv=mau` giống head80 từng điểm ảnh (model, close); bảng mẫu của 3 nhân vật và phim mẫu 12 s vẫn vẽ được.

## Thử nhân vật nổi tiếng: Son Goku (09/12/2026)

`nv/goku.js` (Dragon Ball, 1986), ảnh `bang-mau/goku-model.jpg`, `goku-light.jpg`. 5 lượt vẽ. Mặt head80 nguyên, mi con trai, mắt đen; nhận ra Goku nhờ tóc, áo, miếng vá.
- **Tóc gai:** hàm `crown(đỉnh gai, tâm, bán kính chân gai, …)` dựng mũ tóc từ danh sách đỉnh gai; `lopSau` mọc gai tối giữa hai gai trước cho dày.
  Lỗi đã sửa (v5): chân gai lấy trung bình cộng hai góc thì sai khi hai đỉnh gai nằm hai bên ±180° (sau gáy ở góc nghiêng, bên trái ở góc thẳng):
  chân gai nhảy sang phía mặt, tóc tự cắt chéo và khuyết một mảng. Dùng `giuaGoc` (cộng hai vector đơn vị).
  Bài học: chân gai phải là góc nhọn (`[x, y, 1]`); để điểm cong thì Catmull-Rom bóp gai thành kim. Ít gai to (7–8) ra Goku, nhiều gai đều ra con nhím.
- **Áo:** áo võ cam vai rộng, cổ V lộ áo lót xanh, hai ve áo; miếng vá tròn chữ 亀 vẽ bằng Dela Gothic One (có sẵn chữ Hán), bẹt theo góc.
- Còn yếu: mặt head80 là mặt nữ chính của demo nên Goku trông trẻ và mềm hơn bản gốc (đúng luật xưởng).
