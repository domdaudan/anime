# Goku đối đầu Trường Con ở Cầu Rồng · bản 3: thêm đánh tay đôi + Thái Dương Quyền (80s Cel Anime)

Bản 3 (09/12/2026), chép từ bản 2 `du-an/2026-12_goku-cau-rong-3d` (bản 2 giữ nguyên, có `phim.mp4`). Người dùng muốn: **thêm cảnh đánh nhau và thêm một chiêu thức**.
Chèn 5 ô nhịp sau ô 4 (Trường Con ra mặt): ô 5–7 đánh tay đôi trên mặt cầu, ô 8 Thái Dương Quyền, ô 9 Trường Con không chói. Phần còn lại là bản 2, lùi 5 ô.
Storyboard: `bang-mau/storyboard.jpg` (khung MỚI viền vàng), người dùng duyệt 10/12/2026 ("làm đi"). Đã đọc giọng g5, t3; nhạc nối lên 21 ô; thêm tiếng động đánh nhau và Thái Dương Quyền; dựng `phim.mp4`.

16:9, 1920×1080, 24 fps, 21 ô nhịp ở 116 BPM = 43,4 giây. Lời và chữ tiếng Việt.
Người dùng muốn: **tập trung vào chiêu thức, hiệu ứng chiêu, tiếng động**; **Trường Con thắng**.
Goku: giọng VoiceStudio thiết kế mới. Trường Con: giọng clone của chú chủ quán tập "chọn ai" (kênh Ngoài giáo trình), seed 104.

## 1. Ba cấu trúc và lựa chọn

1. **Một chiêu, một cú phản (chọn).** Gặp nhau trên Cầu Rồng → Goku gồng Kamehameha → tia bắn → Trường Con đẩy kính,
   tia dội ngược khỏi tròng kính → đúng lúc rồng phun lửa, lửa cuốn theo tia → Goku cháy xém → câu chốt của Trường Con.
   Mọi giây dành cho chiêu: tụ khí, bắn, dội, lửa rồng, nổ. Trường Con thắng mà không động tay: hài.
2. Ba hiệp: mỗi người ra một chiêu, hiệp ba quyết định. Nhiều chiêu hơn nhưng mỗi chiêu chỉ được vài giây, không chiêu nào đủ nặng.
3. Rượt đuổi dọc thân rồng: hay về chuyển động, nhưng cần thân toàn người chạy nhảy (khuôn mới có bán thân), tốn công mà ít hiệu ứng.

Chọn 1: một chiêu được dựng đủ ba nhịp (tụ → bắn → trúng), cú lật nằm ở đạo cụ đặc trưng của Trường Con (kính đen),
và Cầu Rồng không chỉ là nền: rồng phun lửa là một phần của cú phản.

## 2. Logline và mạch

Goku bay tới Cầu Rồng tìm người mạnh nhất Đà Nẵng, tung Kamehameha vào Trường Con; Trường Con chỉ đẩy kính lên,
tia dội ngược, rồng phun lửa cuốn theo, Goku cháy xém. "Kính chú mua ở chợ Hàn đấy, cháu ạ."

## 2b. Bản 3: vì sao chiêu thêm là Thái Dương Quyền

Mạch kính đen thành luật ba lần: (1) Thái Dương Quyền chớp loá, Trường Con không chói vì đeo kính; (2) Kamehameha dội khỏi tròng kính; (3) câu chốt "Kính chú mua ở chợ Hàn đấy".
Đánh tay đôi đi trước để Trường Con thắng bằng tay thật một lần (đỡ cả đấm lẫn song phi, phản một cú) trước khi thắng "không động tay" ở cú dội. Goku leo thang: thử sức → mẹo → toàn lực.
Góc máy theo luật xưởng: đánh nhau góc ngang, máy một phía (phía bắc, `may2NV`); vận chiêu Thái Dương Quyền góc chính diện.

| Ô | Giây | Cảnh (`scenes.js`) | Hình | Tiếng |
|---|---|---|---|---|
| 5 | 10,3–12,4 | `daoDau` | rộng ngang trên mặt cầu, máy theo tâm trận: Goku rơi xuống đáp đất, lao tới đấm hai cú (phách 3, 4), Trường Con đỡ bằng cẳng tay, không lùi; dừng hình 3 khung mỗi đòn | đáp đất · vút · bốp ×2 |
| 6 | 12,4–14,5 | `songPhi` | trung ngang: Goku lùi lấy khoảng, khuỵu, bật lên song phi, hai chân trúng tay đỡ (phách 3): khung tác động 2 hình, dừng 6 khung; Goku dội lại tiếp đất, Trường Con trượt lùi 0,9 m | vút · ẦM · giày ken két |
| 7 | 14,5–16,6 | `phanDon` | rộng ngang, máy khoá theo Trường Con: chú lao một bước, đấm phản (phách 2): khung tác động, Goku văng ra khỏi khung bên trái (bay về đỉnh bướu) | bốp nặng · vút xa |
| 8 | 16,6–18,6 | `thaiDuong` | trung chính diện, đẩy vào: Goku đáp lại đỉnh bướu, hai tay xoè hai bên trán (`tuthe` riêng `thai-duong` trong `nv/goku.js`), ánh tụ trên trán; phách 4: 2 hình tác động rồi trắng loá | G5 "Thái Dương Quyền!" · ù tụ sáng · chớp |
| 9 | 18,6–20,7 | `khongChoi` | trung chéo: ánh trắng tắt dần trong 0,9 s, Trường Con vẫn khoanh tay, kính đen hắt hai đốm sáng | T3 "Chói gì đâu, cháu." · ting kính |

Trận đánh: mốc trong `tran()` của `scenes.js` (thế võ `vo.js`, khoảng cách và độ cao song phi `khoangCham`, phần vẽ `tran.js` của khuôn, đòn đúng phách bằng `dienTu`).

## 3. Cảnh bản 2 (từ ô 5 cũ trở đi: bản 3 lùi 5 ô, xem `story.js` `SHOTS`; ô = 2,069 s)

| Ô | Giây | Cảnh | Hình | Tiếng |
|---|---|---|---|---|
| 0–1 | 0–4,1 | `cau` | lia ngang trên sông Hàn đêm: trời chàm, dãy cao ốc có cửa sổ sáng, Cầu Rồng vàng uốn lượn trên mặt sông (thân rồng phát sáng, đèn đổi màu chạy dọc), bóng nước. Một vệt mây vàng (Cân Đẩu Vân) vụt qua trời | tivi bật, gió sông, sóng vỗ; vệt mây: vút |
| 2 | 4,1–6,2 | `tua` | tựa mạ crôm "GOKU vs TRƯỜNG CON", dòng phụ "TRẬN CHIẾN CẦU RỒNG" | kèn đồng tutti, trống lớn |
| 3 | 6,2–8,3 | `goku` | bán thân Goku 3/4 nhìn phải, đứng trên lưng rồng, gió thổi, dải sáng vàng quét | G1 |
| 4 | 8,3–10,3 | `truongcon` | bán thân Trường Con nhìn trái, đầu rồng sau lưng; kính đen loé dải sáng, sao lóe | kính: ting · T1 |
| 5 | 10,3–12,4 | `tuKhi` | cận hai bàn tay khum bên hông, cầu khí xanh lớn dần, tia điện, hạt bụi bay ngược vào tâm, tia toả | gồng khí rít lên, điện lách tách · G2 |
| 6 | 12,4–14,5 | `matGoku` | cận mắt Goku "hét", ánh xanh phản trong mắt, tóc rung, mặt đất rung; nhịp cuối im hẳn | gồng khí lên đỉnh → **một nhịp im** |
| 7 | 14,5–16,6 | `ban` | 2 hình tác động, rồi tia Kamehameha bắn ngang khung từ trái sang phải, rung hình | G3 "HA!" · nổ tia, ầm |
| 8 | 16,6–18,6 | `dayKinh` | Trường Con điềm tĩnh, ánh xanh tràn lên người, đẩy kính lên bằng một ngón tay; tròng kính loé | tia rền tới gần · tách kính |
| 9 | 18,6–20,7 | `doi` | tia đâm vào tròng kính: 2 hình tác động, sao lóe lớn, tia bẻ góc dội ngược sang trái | keng kim loại, vút ngược |
| 10 | 20,7–22,8 | `rongPhun` | đầu Cầu Rồng há miệng phun lửa, lửa cuốn theo tia xanh thành cột lửa vàng xanh | lửa gầm · G4 "Ơ kìa!" |
| 11 | 22,8–24,8 | `trung` | 2 hình tác động bóng Goku, chớp trắng, quả nổ cel nhiều lớp, khói | nổ lớn, ù |
| 12 | 24,8–26,9 | `chay` | Goku cháy xém: mặt nhọ, tóc bốc khói, mắt nhắm lả | xèo, khói |
| 13 | 26,9–29,0 | `chot` | Trường Con kính trễ, nhếch mép | T2 |
| 14–15 | 29,0–33,1 | `ket` | khung dừng Trường Con, tia toả, chữ crôm "TRƯỜNG CON THẮNG", dòng "CÒN TIẾP…"; tivi tắt | kèn đồng kết, chuông |

## 4. Lời (bản 3: g2 trở đi lùi 10,3 s)

| id | giây | ai | lời |
|---|---|---|---|
| g1 | 6,5 | Goku | Nghe nói ở Đà Nẵng có người rất mạnh! |
| t1 | 8,6 | Trường Con | Cháu tìm chú à? |
| g5 (mới) | 16,8 | Goku | Thái Dương Quyền! |
| t3 (mới) | 19,2 | Trường Con | Chói gì đâu, cháu. |
| g2 | 10,5 | Goku | Ka… me… ha… me… |
| g3 | 14,5 | Goku | Ha! |
| g4 | 21,2 | Goku | Ơ kìa! |
| t2 | 27,1 | Trường Con | Kính chú mua ở chợ Hàn đấy, cháu ạ. |

## 5. Nhạc (city pop / anime opening, 116 BPM, E♭)

Bản 3 (`music/score.py`, khối KHUÔN; `O = 5` lùi phần bản 2): ô 5–7 đánh tay đôi = trống điệp khúc + bass dồn + guitar, mỗi đòn trúng một cú stab kèn đúng phách (ô 5 phách 3, 4 nhẹ · ô 6 phách 3 nặng · ô 7 phách 2 nặng; đòn nặng thêm boom + crash), riser ngắn lúc bật lên song phi; ô 8 pad dâng + riser (không stab kèn: chừa chỗ cho tiếng hô; gồng khí cũng để nhỏ), phách 4 chớp loá = crash + boom + bốn chuông cao chồng; ô 9 rút về e-piano, trống pullback (hài). Ô 10 trở đi là nhạc bản 2 từ ô 5; ô im lặng chuyển sang ô 11 phách 4.


0–1 mở đầu (pad, arpeggio e-piano, chuông FM; ô 1 có riser) · 2 tựa (kèn đồng tutti, boom, crash) · 3–4 groove dưới lời ·
5 dồn trống (pre14) · 6 trống cuộn lên (pre15) + riser, **nhịp 4 của ô 6 im hẳn** · 7–10 điệp khúc (crash + boom ở 7, 9, 10; hook kèn) ·
11 fill trống lớn (nổ) · 12 lùi lại, chỉ e-piano (hài) · 13 groove nhỏ dưới lời chốt · 14 riff tựa kèn đồng (Trường Con thắng) · 15 hợp âm kết + chuông.

## 6. Tiếng động (tổng hợp, `mix.py`)

nền: gió sông + sóng vỗ (thay mưa của khuôn) · vút (mây, cắt cảnh) · ting kính · gồng khí (tiếng rít đi lên + ù trầm + điện lách tách) ·
nổ tia (ầm + rền + rít dài) · tách (đẩy kính) · keng + vút ngược (dội) · lửa rồng (gầm + bùng) · nổ lớn + ù · xèo khói · tivi bật/tắt.

Bản 3 (`main.js` `events()`): Goku rơi xuống + đáp mặt cầu · vút trước mỗi đòn · bụp mỗi đòn trúng **đúng giờ trúng thật** lấy từ `tran()` của `scenes.js` (đã tính dừng hình; nhẹ .55, nặng 1) · bật lên song phi · Trường Con trượt lùi (đá vụn nhỏ) · Goku tiếp đất · Goku văng đi (vút dài) · Thái Dương Quyền: gồng ngắn nhịp 1–3, ting rất to + bụp nhẹ ở chớp loá · ô 9 ting nhỏ ở kính đen.

## 7. Màu

Đêm sông Hàn: chàm, tím, vàng kim của thân rồng, cửa sổ vàng. Màu nhấn: **xanh lam trắng** của Kamehameha (Goku) và **vàng cam** của lửa rồng.
Nhân vật: bộ màu đêm; trong cảnh chiêu, viền sáng xanh (từ cầu khí) hoặc cam (từ lửa).

## 8. Lệch khỏi gốc

Không lệch khổ hình. **Lệch nền:** `goc/STYLE.md` vẽ nền một lần rồi chỉ trượt; bản này dựng Cầu Rồng 3D (`cau3d.js`, khuôn `the-gioi.js`) và chụp lại từng khung, máy đi trong không gian, bối cảnh đổi theo chiêu thức.
Giữ chất 80s: trời, trăng, phố xa, núi Sơn Trà là tranh 2D dán vào thế giới; bóng hai tông cạnh cứng; mặt sông phản chiếu có gợn và vệt dọc; nhân vật, đầu rồng, tia, lửa, nổ, khói, nước bắn vẫn là cel 2D vẽ đè ở điểm chiếu.
Nhân vật vẫn chỉ có bán thân; cú máy rộng dùng hình người nhỏ toàn thân đứng đúng chỗ (đỉnh bướu, mặt cầu).

## 9. Bối cảnh bị phá (`cau3d.js`, hàm `tinh(t)`)

| Lúc | Bối cảnh |
|---|---|
| gom khí (ô 5) | đá ở đỉnh bướu và nhựa đường bên dưới nổi lên, bay lơ lửng |
| HA! (ô 7) | đá bị thổi tung; tia đi trong thế giới từ đỉnh bướu tới kính, cột đèn phía bắc dọc đường tia bị quật nghiêng |
| dội (ô 9) | mặt cầu nứt quanh Trường Con (vết nứt có ánh xanh), lan can bung ra, mặt đường bắn lên, đèn quanh đó tắt / chập chờn; đèn LED thân rồng đổi đỏ nhấp nháy, mắt rồng đỏ |
| rồng (ô 10) | đầu rồng quay về phía tây (một hình ép), há miệng, phun lửa vào đỉnh bướu |
| nổ (ô 11) | hai đoạn thân ở đỉnh bướu bay ra rồi rơi xuống sông, hai đoạn kề gãy rủ xuống, gai lưng mất, thép cháy sém, LED quanh đó tắt, LED còn lại cam chập chờn, cột đèn dưới bướu đổ, 90 mảnh thép bay ra; mảnh nào rơi xuống sông thì bắn cột nước (có tiếng), rơi trúng mặt cầu thì nằm lại |
| sau đó (ô 12–13) | hai đầu gãy cháy và bốc khói; mảnh vụn còn trên mặt cầu |

Tiếng động thêm: `rubble` (đá nổi, mặt cầu vỡ, đổ sau nổ), `splash` (mỗi lần mảnh to chạm nước, gộp các lần cách nhau < 0,18 s).

## Ghi chú dựng (09/12/2026)

- Chữ tựa đập vào từ ô 1 nhịp 3 (`T.tt`), đè lên cảnh cầu, giữ nguyên chỗ qua cú cắt sang thẻ tựa: thẻ tựa chỉ 1 ô (2,07 s), readcheck đòi 2,5–3 s.
- Lời g2 viết "Ka mê ha mê!": bản "Ka... me... ha... me..." OmniVoice đọc ra gần như im lặng; Whisper nghe "Cá mê! Cá mê!" (lệch dấu, chấp nhận).
- Tia dội bẻ lên phải (về đầu rồng sau lưng Trường Con); cảnh 10 tia rơi từ trên trái vào miệng rồng. Cảnh 9 vẽ tia trước, nhân vật sau, để mặt không bị tia phủ trắng.
- `sweep_noise` của khuôn vấp khi độ dài không chia hết 480 mẫu: đã sửa trong `mix.py` của phim này (khuôn chưa sửa).
- Vệt quét của `chromeTitle` (khuôn) đứng lại ở cuối chữ khi tựa giữ lâu hơn 1,2 s: đã sửa trong `scenes.js` của phim này.

### Bản 2 (09/12/2026)

- Tay: mọi cảnh dùng `tay:` của khuôn (`khoanh`, `buong`, `kame-tu`, `kame-ban`, `day-kinh-len` → `day-kinh`); bỏ `tayKhum` / `ngonTay` vẽ rời của bản 1. Cầu khí đặt giữa hai lòng bàn tay, gốc tia ở lòng bàn tay (`diemTay`).
- Trường Con đứng ở phía bắc cổ rồng (z = +6): phía nam thì cổ rồng chắn máy.
- Cảnh bắn: Trường Con ở xa, chiếu gần đường chân trời nên cao hơn bàn tay Goku trên hình; máy hướng lên (nhìn tới y 34) và xoay để chỗ Trường Con nằm bên phải tay, tia mới bắn xuống phải.
- Đầu rồng: 14 m ở cảnh gần; phóng 1,8 lần ở cú máy rộng để còn đọc được (lối "ăn gian" tỉ lệ của anime).
- Gỡ lỗi góc máy: `index.html?shot=xem3d&cam=x,y,z,nhìnx,nhìny,nhìnz,fov&t=…`.
