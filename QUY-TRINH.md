# Quy trình xưởng anime POV

Đi theo quy trình của Lemo-Opuscar (`lib/AGENTS.md`, mục Workflow), với phong cách cố định là `goc/STYLE.md`.

1. **Brief.** Hỏi một lần:
   - đề tài, nhân vật (mô tả ngoại hình, hoặc tên nhân vật có sẵn từ phim, truyện, game), tên hay chữ bắt buộc xuất hiện;
   - giọng: clone từ file mẫu nào hay thiết kế giọng mới; nhạc, ảnh, logo có sẵn;
   - khổ hình (mặc định 16:9 như gốc), độ dài;
   - có muốn duyệt storyboard trước không (mặc định không).
2. **Kịch bản** (thêm 10/12/2026, người dùng chốt: phim phải kịch tích, hồi hộp, có ý nghĩa để người xem theo dõi). Chép khuôn: `cp -R khuon du-an/<năm-tháng>_<tên>`,
   viết `KICH-BAN.md` theo mẫu `khuon/KICH-BAN.md`, **dừng chờ người dùng duyệt** rồi mới sang Treatment và vẽ. Kịch bản phải có:
   - **câu móc** trong 3 giây đầu (một câu hỏi người xem muốn biết lời đáp: điều lạ, mối đe doạ, lời hứa);
   - **thông điệp** một câu, nói bằng hành động của nhân vật, không để nhân vật giảng;
   - **nhân vật chính muốn gì, sợ mất gì**; phản diện muốn gì; có một **người / vật để bảo vệ** (cái được mất cụ thể người xem nhìn thấy);
   - **mạch căng dần:** mở → biến cố → dồn ép (ít nhất hai lần, lần sau nặng hơn) → lúc tưởng thua → bước ngoặt (do lựa chọn của nhân vật, không do may) → cao trào → kết (giải quyết thông điệp) → **móc sang tập sau**;
   - bảng cảnh: ô nhịp, hình, lời thoại, nhịp cảm xúc (căng / chùng / bùng); chiêu thức phục vụ chuyện (mỗi chiêu đổi thế trận), không chêm chiêu cho đẹp.
   Độ dài: chuyện có kịch tích cần ~60 s (29 ô nhịp ở 116 BPM); 20 s chỉ đủ một cú đùa hay bản thử bộ máy.
3. **Treatment.** Viết `TREATMENT.md` theo kịch bản đã duyệt: ba cấu trúc rồi chọn một, danh sách cảnh, nhịp từng giây, bản đồ nhạc, bảng âm thanh, chữ, bảng màu. Mở `goc/DEMO.md` và code demo lúc nào cũng được.
4. **Nhìn.** Thiết kế nhân vật, duyệt bảng mẫu, render khung mẫu với code vẽ thật, đối chiếu từng mục của `goc/STYLE.md`.
   - **Nhân vật vẽ theo dạng head80, như phim "Tàu đêm":** mặt, mắt, mũi, miệng, cổ giữ nguyên head80; mỗi nhân vật chỉ khác tóc, màu, áo, phụ kiện, kiểu mi (`nam`/`nu`). Không làm mặt riêng.
   - Mỗi nhân vật một file `nv/<tên>.js`, vẽ bằng `nhanvat(g, NV, P, o)` của `nhanvat.js`. Chép một file có sẵn gần giống nhất rồi sửa:
     `mau.js` (nhân vật demo, tóc dài), `khoa.js` (tóc ngắn, không mũ), `tham-tu.js` (mũ che tóc), `truong-con.js` (mũ lưỡi trai, kính, ria).
   - Phụ kiện đặt theo mốc head80: đỉnh sọ y −80, mắt y 22, chân mũi 54, miệng 74, cằm 114; áo bắt đầu ở vai y 138 hoặc có cổ áo che chân cổ.
   - **Thân là khối chung `than.js`, không tự vẽ đa giác thân** (sửa 09/12/2026, lỗi "thân hộp" ở giây 11 phim Goku): chọn dáng `export const dang = 'rong' | 'gay' | 'tre'`
     (hoặc mảng lát riêng), rồi trong móc `than` mặc đồ lên khối thân `k.K`: `veThan(g, K, màu áo, { y0, y1 })` tô thân (vai → đùi, y 900), `K.dai(y0, y1)` cho thắt lưng/đai,
     `matTruoc(K, [[u, y], …])` cho đồ trên mặt trước (cổ V, ve áo, khuy, túi, phù hiệu) viết như nhìn thẳng và tự quay theo góc (khuất thì trả `null`), `K.F(u, y)` cho một điểm (kèm độ quay mặt `k` để co phù hiệu).
     Đồ quanh cổ (cổ áo sau gáy) lấy bề ngang theo `K.hw(140)`, tâm `K.cx(140)`. Thân có bề dày thật: góc nghiêng hẹp hơn nhìn thẳng; vai của tay lấy từ cùng khối thân.
   - **Chân là `chan.js`, không tự vẽ chân rời** (thêm 09/12/2026, để Goku đứng tấn quay mặt ra máy): `nhanvat(…, { chan: '<tư thế chân>' })` với `dung` (đứng thẳng), `tan` (đứng tấn), `buoc-toi`;
     chân mọc từ khớp hông của khối thân (y 740), IK hai khớp như tay, viết một lần trong không gian thân, đúng cả front / q / side. Tư thế riêng của phim: `export const tuthechan` trong `nv/<tên>.js`.
     Kiểu chân trong `nv/<tên>.js`: `export const chan = { quan, giay, vien, rong, boc, tu }` (khoá màu quần / giày / viền giày trong `PAL`, `rong` độ phồng ống quần, `boc` quần nhét trong ủng,
     `tu` = chỗ thân dừng khi có chân: đặt **trùng mép dưới thắt lưng/đai** để đai che mép áo; áo dài phủ đùi (măng tô, áo khoác dài) đặt `tu: 900`).
     Mặc quần: quần là MỘT hình gộp (eo + hai khớp hông + hai ống đùi), không vẽ mảnh hông riêng, không có gấu áo cắt ngang đùi. Đồ vẽ trên thân ở vùng đùi (ly quần) bọc trong `if (!K.chan)` để không lơ lửng giữa hai chân.
     Tóc ngắn: `toc.side.neck = CO_TOC_NGAN.side` và `toc.side.gay` (chân tóc gáy) để góc nghiêng không hở sau gáy.
   - Duyệt bảng mẫu: `index.html?test=model&nv=<tên>` (3 góc + 4 biểu cảm), `?test=light&nv=<tên>` (ngày, đêm, bình minh, ngược sáng), `?test=close&nv=<tên>`.
   - **Duyệt bảng tư thế tay**: `?test=pose&nv=<tên>` (mọi tư thế × 3 góc), `&tu=<tư thế>` (một tư thế, 3 góc lớn), `&xuong=1` (vẽ khung xương). `&chan=<tư thế chân>` (mặc định `dung`). Bảng vẽ cả người từ tóc tới bàn chân: tay gắn đúng vai ở cả 3 góc, bàn tay chống hông / gom khí nằm sát thân đã vẽ, góc nghiêng không rộng như nhìn thẳng, ống tay đúng áo (`export const tay = { ao, dai, vien, bang, gang }` trong `nv/<tên>.js`).
     Nhân vật có đánh nhau: chọn **cách đánh** ngay khi thiết kế (`export const vo = { kieu, the, mau }`, xem mục "Cảnh đánh nhau"), duyệt `?test=vo&nv=<tên>` cùng các bảng khác.
     Phim cần tư thế mới (chiêu thức, cử chỉ): thêm vào `khuon/tu-the.js` nếu phim sau dùng lại được, không thì `export const tuthe` trong `nv/<tên>.js`; duyệt trên bảng này trước khi dựng.
5. **Storyboard**, chỉ khi người dùng yêu cầu. Dừng chờ duyệt.
6. **Dựng.** Mỗi thứ nằm ở đây:

   | Muốn đổi | Sửa ở |
   |---|---|
   | Nhịp (BPM), độ dài, mốc thời gian, lời thoại, danh sách cảnh | `story.js` (`DUR` phải trùng `music/score.py`) |
   | Cảnh | `scenes.js`, mỗi cảnh một hàm `(S) => over`, tên hàm trùng `SHOTS` |
   | Nền vẽ sẵn (phố, dãy nhà, nền ướt, cảnh cẩu cao), chữ biển hiệu | `main.js` (khối `A`), công cụ trong `bg.js` |
   | Mưa, bọt nước, tia tốc độ, flare, đèn, vệt sáng | `fx.js` |
   | Nhân vật: tóc, màu theo ánh sáng (ngày, đêm, bình minh, bóng, ngược sáng), áo, phụ kiện, biểu cảm | `nv/<tên>.js` (bộ vẽ chung `nhanvat.js`) |
   | Tay nhân vật | `nhanvat(…, { tay: '<tư thế>' })`; tư thế ở `tu-the.js`, bộ vẽ `tay.js` (hai đốt, phối cảnh, 6 kiểu bàn tay). **Cảnh không tự vẽ tay rời cạnh thân.** Gắn hiệu ứng vào tay: `diemTay(NV, view, tư thế, 'P'\|'T', 'L'\|'W'\|'T')`. Ngoại lệ: tay POV cận cảnh (người xem là nhân vật) vẫn dùng `hands.js` |
   | Đánh nhau (hai người lao vào nhau, đấm, đá, đỡ, trúng đòn) | `vo.js` (thế võ cả người, nối thế, điểm chạm) + `danh-fx.js` (chớp va chạm, sóng, ảnh dư, vệt nhoè, khung tác động, rung). Xem mục "Cảnh đánh nhau" dưới. Mẫu chạy được: `test.js` hàm `danh` |
   | Bối cảnh 3D (máy đi trong không gian, bối cảnh bị chiêu thức phá) | `the-gioi.js` (three.js + twoTone của xưởng podcast); mỗi phim một file dựng thế giới + hàm `tinh(t)` đặt trạng thái theo giây. Mẫu: `du-an/2026-12_goku-cau-rong-3d/cau3d.js` |
   | Phụ đề trên băng (vàng kem; người nói `D` kiểu bộ đàm lục lam) | `hud.js` |
   | Tivi bật / tắt, nhiễu dò băng, chỉnh màu từng cảnh | `main.js` (`crt`) và giá trị trả về của mỗi cảnh |
   | Hiệu ứng chiêu thức (cầu khí, tia, lửa, nổ, khói, đá bay, chớp loá Thái Dương Quyền) | `chieu.js`; mẫu dùng: `du-an/2026-12_goku-cau-rong-danh/scenes.js` |
   | Tiếng động khớp hình | `main.js`, `events()`; âm thanh của từng loại trong `mix.py` (tên sự kiện có sẵn ở đầu khối `for e in E['ev']`; tên sai thì `mix.py` in "bỏ qua sự kiện"). Trận đánh: `tiengTran(TR)` của `tran.js` |
   | Nhạc | `music/score.py`, khối "KHUÔN" (hợp âm `CH`, `build()` theo ô nhịp; giữ khoá `CH[28]`, hàm của gốc lấy làm mặc định). Câu hô tên chiêu: không đặt stab kèn hay tiếng gồng to dưới câu, để tiếng hô nghe rõ; cú loá / cú nổ đặt ngay sau câu |
   | Giọng từng người nói | `voice/giong.json` |
   | Chữ cần đủ thời gian đọc | `main.js`, `window.TEXTS(t)` |

   Thứ tự: `sh voice/run.sh` (đọc giọng, Whisper nghe lại từng câu, ghi `dur.json`; câu nghe sai thì thêm `seed: <số>` vào câu đó trong `VO` rồi `sh voice/run.sh <id>`, thử vài seed tới khi nghe đúng) → `sh build.sh` (nhạc → sự kiện → hoà âm → .srt → kiểm tra đọc chữ → hình → ghép tiếng −14 LUFS → ảnh bìa).
7. **Tự kiểm tra rồi giao** (`lib/DIRECTOR.md` §11):
   - khung có tay: tay gắn vai, dài vừa thân, ống tay đúng màu áo, không thò ra khỏi chỗ vô lý;
   - bảng khung 2 hình/giây; đối chiếu với `goc/STYLE.md` (đủ bốn lớp, cel phẳng có bóng cạnh cứng, viền có màu, bóng nhân vật khoét lớp phát sáng, nhân vật 12 hình/giây, chớp mắt và nhép môi 8 hình/giây);
   - vân sóng ở bản thu nhỏ 720p;
   - `readcheck` OK; Whisper nghe từng câu **trong bản hoà âm** (`voicestudio/.venv-test/bin/python khuon/voice/nghe-mix.py <phim>`: in câu viết và câu nghe; tự đổi về 16 kHz và cắt từ 0,5 s trước câu, vì đưa 48 kHz vào hay cắt sát đầu câu là Whisper nghe sai dù giọng rõ); độ to −14 LUFS; không có khung đen ngoài ý muốn;

   Giao `phim.mp4`, `poster.jpg`, `subtitles_vi.srt` (thêm `CREDITS` nếu người dùng muốn).

## Khi nào dùng bối cảnh 3D

Mặc định giữ đúng gốc: nền vẽ một lần lúc tải, mỗi khung chỉ trượt (`bg.js`). Dùng 3D (`the-gioi.js`) khi phim cần một trong ba thứ:
máy quay đi vòng quanh một địa điểm có thật, nhiều góc trong cùng một bối cảnh phải khớp nhau, hoặc chiêu thức làm bối cảnh đổi (vỡ, đổ, cháy).
Đó là lệch khỏi `goc/STYLE.md` ("painted once at load, then only slid"), phải ghi trong `TREATMENT.md`. Giữ chất 80s bằng cách:
trời và phố xa là tranh 2D dán vào thế giới; bóng hai tông cạnh cứng; nhân vật, đầu con vật, hiệu ứng chiêu thức vẫn là cel 2D vẽ đè ở điểm chiếu (`W3.chieu(p)` trả toạ độ màn hình và số px trên 1 m);
nhân vật cận / trung cảnh đặt theo khung, nhân vật trong cú máy rộng vẽ hình nhỏ toàn thân đúng chỗ đứng.
**Canh khung nhân vật:** không có chân (`o.chan` bỏ trống) thì thân vẽ tới đùi (y 900 cục bộ), mép dưới thân phải ra ngoài khung: `Y + 900·s ≥ 1080`.
Có chân thì canh toàn thân (đế giày ~y 1510 khi đứng thẳng, ~1370 khi đứng tấn).

**Góc máy theo nhân vật (`may.js`, bối cảnh 3D)** (thêm 09/12/2026: cảnh vận chiêu phim Goku đổi sang chính diện mà máy 3D vẫn ở bên hông, nên nền chạy ngang, Goku quay lưng với đối thủ, chân đặt bằng mắt).
Không chọn góc nhân vật và đặt máy 3D riêng rẽ. Thứ tự:
1. Cho nhân vật chỗ đứng và hướng mặt thật trong thế giới: `{ chan: [x,y,z] (giữa hai bàn chân, trên mặt đứng), nhin: điểm nhìn tới, cao: 1.75 }`.
2. Chọn **góc nhân vật** (`front` / `q` / `side`, `lat`) theo câu chuyện, rồi **cỡ cảnh** (`toan` / `trung` / `can` hoặc `khung` = số mét thấy theo chiều dọc).
   `mayNV(nv, { view, lat, co, khung, lech, fov, NV, chan })` đặt máy đúng phía đó của nhân vật: nền phía sau tự là thứ nằm sau lưng nhân vật.
   Máy ngang ngực, gần như nhìn ngang (khớp phối cảnh vẽ sẵn của thân / tay / chân). `lech` đẩy nhân vật sang trái / phải khung.
   **Máy chỉ đứng đúng ba góc nhân vật được vẽ**: chính diện, chéo (3/4), ngang, mỗi góc hai phía. Không xoay máy lệch giữa các góc để né vật cản hay lấy bố cục:
   nhân vật vẽ chuẩn ở đúng ba góc đó, lệch đi là lệch nền. Vật 3D che hoặc mọc sau đầu (gai, cột) thì dời chỗ đứng hoặc dọn bối cảnh quanh chỗ đứng.
   **Chọn góc làm nhân vật đẹp nhất** cho khoảnh khắc đó: cảnh đọc góc bằng `gocThu('<góc mặc định>')`, chạy `sh thu-goc.sh <giây> <tên>` trong thư mục phim
   → `bang-mau/goc-<tên>.jpg` ghép 5 góc của cùng khoảnh khắc; chọn rồi ghi góc đó làm mặc định của cảnh.
   Góc đã chốt theo khoảnh khắc (người dùng duyệt, phim Goku 09/12/2026): **vận công / gom khí → chính diện** (mặt và thân ra máy, đứng tấn, người xem ở chỗ đối thủ);
   **bắn chiêu ra → ngang** (tia đi ngang khung, thấy rõ hướng đánh). Khoảnh khắc khác chưa chốt thì thử 5 góc rồi chọn.
3. Đặt máy (`nen(S, M.pos, M.look, M.fov, { rung })`), rồi `datNV(W3, nv, { view, lat, NV, chan })` trả `X, Y, s`: chân chạm đúng mặt đứng, cỡ người đúng số px trên 1 m. Rung máy đi theo cả nền lẫn nhân vật, không cộng rung riêng cho nhân vật.
Kiểm: nhìn khung hình, nhân vật quay mặt về đúng đối thủ / mục tiêu trong thế giới, đường chân trời ngang ngực, không có vật 3D (gai, cột) mọc ra từ đầu nhân vật (dời chỗ đứng hoặc dọn bối cảnh, không xoay máy).
`nhanvat` tự kiểm (`than.js canhKhung`): khung nào lộ mép thì trình duyệt in cảnh báo `[than.js] lộ mép dưới thân…`, `still.mjs` in ra `[page] …`. Khi chụp khung kiểm tra mà thấy dòng này thì hạ nhân vật, phóng to, hoặc che bằng tiền cảnh.
Cảnh cần thấy bàn tay ở hông (gom khí, chống hông) thì để trung cảnh (s ≈ 0,9–1, đầu ở 1/4 trên khung), không cận đến mức tay ra khỏi khung.
Thử góc máy: thêm cảnh gỡ lỗi kiểu `xem3d` (`?shot=xem3d&cam=x,y,z,nhìnx,nhìny,nhìnz,fov&t=…`) rồi chụp khung.

## Cảnh đánh nhau (`vo.js`, `danh-fx.js`)

Thêm 09/12/2026 (phim Goku mới có chiêu thức một người; hai người lao vào nhau thì mỗi cảnh phải tự đặt tay, chân, khoảng cách). Luật:
1. **Góc:** đánh nhau vẽ ở **góc ngang**, hai người đối mặt: A trái màn hình quay phải (`side`), B phải quay trái (`side` + `lat`).
   **Luật 180°:** máy luôn ở một phía đường nối hai người suốt trận; đổi phía chỉ khi có cú máy chuyển tiếp cho người xem thấy máy đi qua.
   Bối cảnh 3D: `may2NV(a, b, { phia, khung, le, fov })` đặt máy vuông góc với đường nối (ống kính dài fov 30 để hai người gần đúng góc ngang), trả luôn góc vẽ của A và B.
   Máy tự do có nhiều người: `gocNhin(nv, máy)` trả góc vẽ gần nhất, `lung: true` = máy đang sau lưng (chưa có góc lưng) → dời máy.
   Chính diện chỉ cho khoảnh khắc một người (vận công, chịu đòn thẳng vào máy) như mục góc máy ở trên.
2. **Thế võ cả người**: `thu` (thủ thế), `lao`, `dam-thu` (lấy đà), `dam`, `da-thu` (co gối), `da`, `nhay` (khuỵu lấy đà nhảy), `song-phi` (nhảy đá bay hai chân), `tiep-dat`, `do` (đỡ), `trung` (trúng đòn), `bay` (bị hất bay).
   Luật tay: **tay không bao giờ quặt ra sau lưng khi đánh**. Thủ thế: tay trước (cùng phía chân trước) vươn xa ngang cằm, tay sau sát cằm, hai tay không chụm song song. Đá: hai tay vẫn che trước người. Chỉ khi lao / nhảy / bay trên không mới duỗi tay ra sau (giữ thăng bằng).
   Mỗi thế = tay + chân (viết trong không gian thân như `tu-the.js` / `chan.js`) + `nghieng` (độ, thân trên nghiêng quanh khớp hông, chân vẫn bám đất) + `expr` + `bay` (nhấc khỏi đất).
   **Mỗi nhân vật đánh theo cách của mình.** Thế lấy theo ba tầng, tầng trên đè tầng dưới từng phần (chỉ ghi tay thì chân và thân giữ của tầng dưới):
   | Tầng | Ở đâu | Dùng khi |
   |---|---|---|
   | thế riêng | `nv/<tên>.js`: `export const vo = { the: { lao: { tay: {...} } } }` | dáng chỉ nhân vật này có |
   | kiểu võ | `vo.js` `KIEU_VO`, nhân vật chọn bằng `vo = { kieu: 'vo-thuat' }` (được ghi nhiều kiểu) | lối đánh nhiều nhân vật dùng chung. `vo-thuat` = võ sĩ anime tay không (Goku): lao hai tay duỗi thẳng ra sau |
   | thế chung | `vo.js` `THE_VO` | người bình thường biết đánh: lao = chạy nước rút, tay gập ngược chân |
   Người dùng góp ý dáng của **một** nhân vật thì sửa ở thế riêng hoặc kiểu võ của nhân vật đó, **không sửa thế chung** (thế chung đổi là mọi nhân vật đổi theo).
   Màu khí của nhân vật (ảnh dư khi lao, chớp va chạm khi đánh trúng): `vo = { mau: '#ffb040' }`.
   Vẽ: `nhanvat(c, NV, P, oVo(theVo(NV, 'lao'), {...}))`. **Duyệt** `?test=vo&nv=<tên>`: mỗi ô ghi thế lấy từ tầng nào (`chung` / `kiểu …` / `riêng`); `&the=<thế>` một thế ở 3 góc cỡ lớn (`&xuong=1` khung xương tay); `&goc=q|front` cả bảng ở góc khác.
3. **Diễn bằng mốc** (`dien(NV, moc, t)`): `[{ t, the, x (m), y (m), vao: 'cat' | 'em' | 'giu', don: 'nam-P' | 'chan-P'…, mouth }]`.
   Nhịp 80s: nhân vật 12 hình/giây; **đòn đánh đổi thế bằng CẮT** (không hình trung gian, hình đầu có vệt nhoè `vetNhoe` từ chỗ tay/chân cũ tới chỗ mới);
   lấy đà / thu thế về bằng **ÊM**; thân trượt (x) luôn nội suy giữa hai mốc. Mốc tự làm tròn về lưới 12 hình/giây.
4. **Khoảng cách không đặt bằng mắt:** `khoangCham(NVa, thếA, 'nam-P', NVb, thếB, 'bung')` trả `m` = số mét giữa hai chỗ đứng để nắm đấm / mũi giày của A chạm đúng chỗ trên người B, và `lechDoc` = điểm của A thấp hơn điểm của B bao nhiêu mét (đã tính `bay` của thế).
   **Đòn trên không** (song phi, đá bay): ở mốc trúng cho A `y: lechDoc`. Chuỗi mẫu trong `test.js` hàm `danh`: `nhay` (giữ 2 hình) → `song-phi` bật lên (y ×0,8) → `song-phi` trúng (y đủ) → nảy lại rồi rơi (`giu`) → `tiep-dat` (y 0) → `thu` êm.
   Điểm chạm: `diemVo(NV, view, thế, 'nam-P' | 'nam-T' | 'chan-P' | 'chan-T' | 'goi-P' | 'dau' | 'nguc' | 'bung')` (đã tính thân nghiêng), ra màn hình bằng `raManHinh(dat, p)`.
   Chỗ đặt: sân khấu phẳng `datSan(san, NV, thế, x, y, lat)`; bối cảnh 3D `datNV` của `may.js` (truyền `chan: the.chan`).
5. **Trúng đòn:** dừng hình (`tDung(t, [[t thật, giây dừng]])`): đòn nhẹ 3 khung, đòn nặng 6 khung. Trong lúc dừng: rung máy (`rung`), chớp va chạm (`vaCham`) và vòng sóng (`vongSong`) ở điểm chạm.
   Đòn nặng: thêm **khung tác động hai hình** (`khungTacDong`: nền trắng + bóng đen, rồi nền đen + bóng trắng, tia hướng tâm vào điểm chạm) ngay đầu lúc dừng.
   Lao tới: hai **ảnh dư** đơn sắc ở vị trí 1 và 2 hình trước (`bongDon`) + tia tốc độ ngang. Người đang đánh vẽ trên người bị đánh. Bóng đổ dưới chân nhỏ lại khi bay lên.
6. **Vẽ trận bằng `tran.js`, không viết lại trong cảnh:** `lapTran({ NA, NB, A, B, don, t0 })` (mốc phải tăng dần, lệch thứ tự là báo lỗi), mỗi khung `trangTran(TR, t)` rồi `veTran(g, e, TR, st, dat)`:
   bóng đổ, ảnh dư, khung tác động, vệt nhoè, chớp va chạm, vòng sóng, người tấn công vẽ trên. Cảnh chỉ lo nền, máy và hàm `dat(ai, NV, thế, x, y)` → chỗ đặt + điểm mặt đất dưới chân:
   sân khấu phẳng dùng `datSan` (mẫu: `test.js` hàm `danh`); hai người **khác tỉ lệ** (trẻ con đấu người lớn) thì `datPx(F, st.td)` với x của mốc tính bằng px, khoảng chạm `chamPx`, độ nhấc khi song phi `caoChamPx` (mẫu: `du-an/2026-12_giong-ngo-khong/scenes.js`, TRAN1–3); bối cảnh 3D dùng `datNV` với chỗ đứng `[x, mặt đất + y + bay, z]` và máy `may2NV` (mẫu: `du-an/2026-12_goku-cau-rong-danh/scenes.js` hàm `datDanh`, `canhDanh`).
   Tiếng: `for (const x of tiengTran(TR)) ev.push(x)` trong `events()` (vút khi lao / nhảy, bụp đúng giây trúng thật đã cộng dừng hình, tiếp đất, văng đi); tiếng riêng của cảnh (trượt, đá vụn) thêm tay. Mốc trong `A`, `B` là giây diễn, đừng lấy thẳng làm giờ tiếng động.
   Đòn rơi đúng phách: `dienTu(giây thật, [mức các đòn trước])` trừ thời gian dừng hình của những đòn trước. Máy theo trận: `tamTran(TR, st.td)`; rung máy 3D theo `st.bien`.
7. **Kiểm:** dựng `?test=danh&a=<tên>&b=<tên>` thành video (lệnh dưới), xem bảng khung: nắm đấm / mũi giày chạm đúng chỗ ở hình trúng đòn, khung tác động đúng hai hình, không ai quay lưng vào đối thủ.

## Lệnh hay dùng

```sh
X=~/Developer/1-xuong/video/anime-pov
cp -R $X/khuon $X/du-an/2026-12_ten-phim                                   # phim mới
sh $X/du-an/2026-12_ten-phim/voice/run.sh                                   # đọc giọng (VoiceStudio)
sh $X/du-an/2026-12_ten-phim/build.sh                                       # dựng cả phim
cd $X/lib && node core/render/still.mjs $X/du-an/2026-12_ten-phim 2 6.5 --out /tmp/khung    # khung thử
cd $X/lib && node core/render/still.mjs $X/du-an/2026-12_ten-phim 1 --q "test=model&nv=khoa" --out /tmp/khung   # bảng mẫu nhân vật (model | light | close | pose | vo)
cd $X/lib && node core/render/video.mjs $X/du-an/2026-12_ten-phim --q 'test=danh&a=goku&b=truong-con' --fps 24 --workers 4 --size 1920x1080 --out $X/du-an/2026-12_ten-phim/out/danh.mp4   # thử đánh nhau
# xem demo gốc: mở goc/demo/ (đọc code), hoặc dựng lại vào một bản chép, để goc/ nguyên vẹn:
cp -R $X/goc $X/du-an/<ngay>_goc && LIB=$(cd $X/lib && pwd -P) PYTHONPATH=$(cd $X/lib && pwd -P)/core/audio OUT=$X/du-an/<ngay>_goc/ket-qua sh $X/du-an/<ngay>_goc/demo/build.sh
```
