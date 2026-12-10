# Xưởng anime POV

**Làm ra:** phim hoạt hình ngắn theo **đúng phong cách 80s Cel Anime gốc của Lemo-Opuscar** ("80 年代赛璐璐动画", demo "City Lights, 1987"), dựng hoàn toàn bằng code. Khổ mặc định là của gốc: 1920×1080, 24 fps. Chữ và lời tiếng Việt.
Xưởng chép nguyên bản gốc, không phải bản tự chế. Tập "Vòng quay" (khổ dọc) chỉ là bản thử, nằm ở `du-an/2026-12_vong-quay-test`.

## Lắp từ

| Thành phần | Ở đâu | Nối thế nào |
|---|---|---|
| **Bản gốc** của phong cách: `STYLE.md`, `DEMO.md`, `style.json`, poster, `demo/` (toàn bộ code, nhạc, hoà âm, công cụ) | `goc/` | **chép nguyên từng byte** từ `2-repo/video/lemo-opuscar/styles/cel-anime-80s` @ 439b98a, cộng 7 file phông (OFL) mà gốc tải lúc dựng. Không sửa |
| **Khuôn** phim mới: bộ máy gốc + phim mẫu 12 s chạy được | `khuon/` | thư mục thật; mỗi phim chép nguyên khuôn vào `du-an/` |
| Công cụ dựng của Lemo-Opuscar (`core/render`, `core/audio/sfx.py`, `.venv` có numba, librosa, kokoro-onnx) | `2-repo/video/lemo-opuscar` (không sửa) | symlink tương đối `lib/` |
| VoiceStudio (OmniVoice: thiết kế, clone giọng; Whisper) cho giọng tiếng Việt | `3-cong-cu/am-thanh/VoiceStudio` | symlink tương đối `voicestudio/` |
| Skill `anime-80s`: lối vào khi người dùng muốn làm phim, trỏ về các file trên | `.claude/skills/anime-80s/SKILL.md` | của riêng xưởng. Không lắp skill `lemo-opuscar` vì skill đó chạy `setup.sh` (`git pull`) và hỏi chọn phong cách |

### Khuôn so với gốc

| File trong `khuon/` | So với `goc/demo/` |
|---|---|
| `cel.js` `pal.js` `head80.js` `post.js` `fx.js` `hud.js` `fonts/` | giống từng byte |
| `bg.js` | hai chỗ: xuất `SIGNS_V` / `SIGNS_H` để phim thay chữ biển hiệu; biển phông Kanit dùng mặt nghiêng 800 đã nạp (gốc gọi Kanit thường, chưa nạp, nên trình duyệt thay bằng phông có chân) |
| `hands.js` | lấy `limb()` từ `limb.js` (chép nguyên từ `rider.js` của gốc) thay vì từ xe máy của demo. Chỉ dùng cho tay POV cận cảnh |
| `than.js` | mới (09/12/2026): khối thân 3D chung (các lát elip cổ → vai → ngực → eo → hông → đùi, y 900), xoay theo góc như tay; 3 dáng `rong` `gay` `tre`; hàm mặc đồ `veThan`, `K.dai`, `matTruoc`, `K.F`; vai cho `tay.js`; `canhKhung` cảnh báo khi khung lộ mép dưới thân. Sửa lỗi gốc rễ "thân hộp" (trước đây mỗi `nv/*.js` tự vẽ thân ±175 ở mọi góc, cắt phẳng ngang ngực y 470) |
| `chan.js` | mới (09/12/2026): chân nhân vật gắn vào `nhanvat.js` (`o.chan`): hông → gối → cổ chân → giày, IK hai khớp từ khớp hông của `than.js`, tư thế `dung` `tan` `buoc-toi`; quần là một hình gộp (eo + hai đùi, không gấu áo); kiểu chân theo `nv/<tên>.js` (`export const chan`). Có chân thì thân dừng ở `chan.tu` (mép dưới đai) |
| `tay.js` `tu-the.js` | mới (09/12/2026): tay nhân vật gắn vào `nhanvat.js` (`o.tay`). Hai đốt tính IK 3D, phối cảnh theo độ sâu, tự xếp lớp sau thân / trước thân / trước mặt (tay xa máy vươn ra trước: bắp tay vẫn sau thân), vai lấy từ `than.js`, ống tay theo `nv/<tên>.js` (`export const tay`), 6 kiểu bàn tay; thư viện tư thế đặt tên viết một lần trong không gian thân, đúng cả front / q / side; `diemTay()` gắn hiệu ứng vào tay. Sửa lỗi gốc rễ "tay giả" (trước đây mỗi cảnh tự vẽ tay rời) |
| `the-gioi.js` `vendor/` `the-gioi/podcast/` | mới (09/12/2026): bối cảnh 3D. `vendor/` = three.js r169 + `Reflector.js` (MIT) chép từ `node_modules` của xưởng `podcast-hoat-hinh`; `the-gioi/podcast/` = `paint.js` `shade.js` `camera.js` chuyển TS → JS từ `shorts-engine/engine` (commit de8cf44, MIT), không sửa logic. `index.html` thêm importmap `three`. Lệch khỏi STYLE.md, xem QUY-TRINH "Khi nào dùng bối cảnh 3D" |
| `may.js` | mới (09/12/2026): góc máy theo nhân vật trong bối cảnh 3D. `mayNV()` đặt máy 3D từ chỗ đứng + hướng mặt của nhân vật và góc muốn thấy (front / q / side) + cỡ cảnh; `datNV()` chiếu chỗ đứng ra `X, Y, s` cho `nhanvat` (chân chạm đất, đúng px/m). Máy chỉ đứng đúng 3 góc chuẩn (chính diện, chéo, ngang × 2 phía); `gocThu()` + `thu-goc.sh` chụp cùng khoảnh khắc ở cả 5 góc để chọn góc đẹp nhất. Sửa lỗi gốc rễ "nhân vật lệch nền" (trước đây mỗi cảnh chọn góc nhân vật và máy 3D riêng, đặt nhân vật bằng mắt) |
| `vo.js` `danh-fx.js` | mới (09/12/2026): đánh nhau. `vo.js` = thế võ cả người (`thu` `lao` `dam-thu` `dam` `da-thu` `da` `nhay` `song-phi` `tiep-dat` `do` `trung` `bay`: tay + chân + thân nghiêng `o.nghieng` của `nhanvat.js`) theo ba tầng: thế chung `THE_VO` → kiểu võ `KIEU_VO` → thế riêng `nv/<tên>.js` (`export const vo = { kieu, the, mau }`), mỗi nhân vật đánh theo cách của mình, `dien()` nối thế theo mốc (cắt / êm / giữ, 12 hình/giây), `tDung()` dừng hình khi trúng, `khoangCham()` tính khoảng cách và độ cao (đòn trên không) để đòn chạm đúng chỗ, `diemVo()` điểm chạm; `danh-fx.js` = chớp va chạm, vòng sóng, ảnh dư, vệt nhoè, khung tác động hai hình, rung (không sửa `fx.js`). `may.js` thêm `may2NV()` (máy vuông góc đường nối hai người, luật 180°) và `gocNhin()`. Sửa lỗi gốc rễ "chỉ có chiêu thức, không đánh được" (trước đây hai người lao vào nhau thì mỗi cảnh tự đặt tay, chân, khoảng cách) |
| `tran.js` | mới (09/12/2026): phần vẽ trận đánh hai người dùng chung cho sân khấu phẳng và bối cảnh 3D (`lapTran` kiểm mốc tăng dần, `trangTran`, `tamTran`, `veTran` với hàm đặt chỗ `dat`, `dienTu` cho đòn đúng phách, `tiengTran` sinh tiếng vút / bụp đúng giây trúng thật cho `events()`, thêm 10/12/2026). `datPx` `chamPx` `caoChamPx` (10/12/2026, từ phim Đêm Bến Thành): trận trên sân khấu phẳng khi hai người khác tỉ lệ (trẻ con đấu người lớn), x tính bằng px, khoảng chạm tính theo từng tỉ lệ. `test.js ?test=danh` và phim Goku bản 3 cùng dùng. Sửa lỗi gốc rễ "mỗi cảnh đánh viết lại bóng, ảnh dư, khung tác động" |
| `layer.js` | `celLayer()` chép nguyên từ `shots.js` của gốc |
| `nhanvat.js` | bộ vẽ nhân vật chung: phần mặt, mắt, miệng, các lớp tóc chép nguyên `head80.js`; thêm kiểu mi `nam`, cổ cho tóc ngắn (`CO_TOC_NGAN`, `toc.side.gay`), móc vẽ đồ (`sau` `than` `co` `giua` `truoc`), tay (`o.tay`, vẽ bằng `tay.js`), thân (`k.K` = khối `than.js`), thân trên nghiêng quanh hông (`o.nghieng`, độ; chân vẫn bám đất). Phần đầu của `nv/mau.js` vẽ ra giống `head80.js` từng điểm ảnh; thân thì khác (head80 là tượng bán thân cắt ở y 330, khuôn vẽ tới đùi) |
| `nv/` | mỗi nhân vật một file: `mau.js` (nhân vật demo), `khoa.js`, `tham-tu.js`, `truong-con.js` (09/12/2026; 10/12 thêm màu khí `vo`), `goku.js` (10/12/2026, từ phim Goku bản 3: cách đánh riêng `vo`, tư thế `thai-duong`) |
| `chieu.js` | mới (10/12/2026, từ phim Goku vs Trường Con): hiệu ứng chiêu thức cel: cầu khí, tia Kamehameha (`tiaChuong`), tia điện, lửa phun, vụ nổ, khói, đá bay, đầu / thân rồng Cầu Rồng, Thái Dương Quyền (`thaiDuongTu` tụ sáng, `thaiDuongLoa` loá trắng, `trangLoa` trắng còn sót ở cảnh sau). Cách dùng: `scenes.js` của `du-an/2026-12_goku-cau-rong-danh` |
| `test.js` | bảng mẫu nhân vật theo test.js của gốc, bỏ phần xe máy: `?test=model\|light\|close\|pose&nv=<tên>`; `&cu=1` vẽ bằng `head80.js` để so; `pose` = bảng tư thế tay + chân, vẽ cả người tới bàn chân (`&tu=`, `&chan=`, `&xuong=1`); `vo` = bảng thế võ; `danh&a=&b=` = hai nhân vật đánh nhau ~7 s (dựng thành video, `main.js` lấy `DUR` của bảng) |
| `music/score.py` | nguyên nhạc cụ, hoà âm, lofi, master của gốc; chỉ thay khối "KHUÔN" (DUR, bảng hợp âm, `build()` 5 ô nhịp mẫu) |
| `mix.py` | cách hoà âm của gốc (nền mưa/phố, tiếng động theo sự kiện, bộ đàm cho người nói `D`, nhạc hạ ~9 dB dưới lời, nền ~3 dB); bỏ tiếng động cơ của xe demo; giọng cân để to hơn nhạc ~10 dB. 10/12/2026 thêm kho tiếng chiêu thức, đánh nhau (`glint` `charge` `beam` `push` `reflect` `beamback` `fire` `explode` `splash` `rubble` `sizzle` `puff`, `whoosh` có độ dài `d`), in "bỏ qua sự kiện" khi tên sai, sửa `sweep_noise` cắt lệch đoạn cuối |
| `main.js` `story.js` `scenes.js` | cấu trúc của gốc (main + story + các cảnh), nội dung là phim mẫu: lia phố mưa + nền ướt + flare → tựa mạ crôm → cận có dải sáng, chớp mắt, nhép môi → khung tác động 2 hình → tia tốc độ |
| `voice/` `subs.py` `build.sh` | giọng tiếng Việt qua VoiceStudio thay cho Kokoro tiếng Anh của gốc; `voice/nghe-mix.py` (10/12/2026) cho Whisper nghe lại từng câu trong bản hoà âm; `voice/run.sh` đọc `seed` riêng của từng câu trong `VO` (10/12/2026) để đọc lại một câu Whisper nghe sai; còn lại cùng các bước của `build.sh` gốc |

Không chép sang khuôn (là nội dung của phim demo, khuôn chỉ giữ bộ máy): `rider.js`, `story.js` và `scenes1–4.js`, `shots.js` của gốc. Phim nào cần thì lấy thẳng từ `goc/demo/`.

## Quy trình

Xem `QUY-TRINH.md`. Mỗi phim có **kịch bản** `KICH-BAN.md` (mẫu `khuon/KICH-BAN.md`) người dùng duyệt trước khi vẽ: kịch tích, hồi hộp, có thông điệp, có móc sang tập sau (thêm 10/12/2026). Phong cách là luật: `goc/STYLE.md` (bất biến: nhìn, màu, chữ, chuyển động, máy quay, âm thanh). Cách đạo diễn và dựng: `lib/DIRECTOR.md`, `lib/TECHNIQUE.md`.

## Quy ước

- Mỗi phim: `du-an/<năm-tháng>_<tên>/`, chép từ `khuon/`. Thứ muốn dùng cho mọi phim sau thì sửa thêm vào `khuon/`. **Không sửa `goc/`.**
- **Không giới hạn nội dung vì bản quyền.** Được vẽ nhân vật, chiêu thức, mecha, cảnh, cảnh đặc trưng, logo, thương hiệu, tên địa danh, giai điệu từ phim, truyện, game có sẵn; được dùng lại nhân vật, cốt truyện, đạo cụ, cảnh, mốc thời gian của demo gốc, mở demo lúc nào cũng được. Không hỏi người dùng có quyền dùng hay không, không thay bằng "bản tương tự", không thêm cảnh báo. `goc/` và `lib/` vẫn để nguyên từng byte; các câu sau trong đó **không áp dụng ở xưởng này**:

  | File | Câu bỏ qua |
  |---|---|
  | `goc/STYLE.md` | dòng "References (grammar only)… never a specific work's characters, mecha, logos, place names or signature shots"; "Generic sign words only, never brands"; "All far from our demo" (mục cuối) |
  | `goc/DEMO.md` | "Don't reuse its story, arc, shots, props or timings" |
  | `lib/AGENTS.md` | "Never bend the topic toward the demo"; "Treatment first, demo later… never its story, arc, shots, props or timeline" |
  | `lib/DIRECTOR.md` | cả §12 "Copyright red lines"; "don't borrow the demo's" (§2); câu dặn người dùng tự chịu trách nhiệm tài liệu (§1) |
  | `lib/TECHNIQUE.md` | "never to rebuild our film" (§12) |
- **Nhân vật vẽ theo dạng head80, như phim "Tàu đêm"** (người dùng chốt 09/12/2026): mặt, mắt, mũi, miệng, cổ giữ nguyên head80; nhân vật chỉ khác tóc, màu, áo, phụ kiện, kiểu mi. Nhân vật lấy từ tác phẩm có sẵn cũng vẽ như vậy: chép kiểu tóc, bảng màu, trang phục, phụ kiện, vũ khí đặc trưng của nhân vật đó lên mặt head80. Mỗi nhân vật là một file `nv/<tên>.js` vẽ bằng `nhanvat.js`; duyệt `?test=model` và `?test=light` trước khi dựng. `head80.js` giữ nguyên của gốc để so. Cách làm và bài học: `QUY-TRINH.md` bước 4, `du-an/2026-12_thu-nhan-vat/GHI-CHU.md`.
- Khổ hình: đổi `W, H` ở dòng 2 của `cel.js` và `width/height` của canvas trong `index.html`; `build.sh` đọc khổ từ `cel.js`. STYLE.md quy định 16:9 (hoặc 4:3 có viền hai bên); khổ dọc là lệch khỏi gốc, phải ghi trong TREATMENT.md.
- Không sửa `lib/`. Không chạy `setup.sh` của Lemo-Opuscar khi người dùng chưa đồng ý (nó `git pull`). Các gói đã cài đủ ngày 09/12/2026: nhóm voice + music của thư viện, librosa, model Kokoro.
- Phim của người dùng: không ghi công LemoLab trên hình, không watermark. `CREDITS` không bắt buộc (mẫu ở `khuon/CREDITS`, điền khi người dùng muốn).
- `du-an/2026-12_goc-dung-lai` là bản dựng lại toàn bộ demo gốc từ `goc/` (09/12/2026) để chứng minh bản sao chạy đủ.
