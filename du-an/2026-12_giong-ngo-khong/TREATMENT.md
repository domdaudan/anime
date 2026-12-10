# Đêm Bến Thành · TREATMENT (80s Cel Anime)

Truyện, nhân vật, bảng 29 cảnh: `KICH-BAN.md` (đã duyệt 10/12/2026). File này ghi **cách dựng**.
16:9, 1920×1080, 24 fps, 116 BPM, 29 ô nhịp = 60,0 s. Không lệch khỏi `goc/STYLE.md` về khổ, màu, chữ, máy quay, âm thanh.
Tập này còn dùng để **thử khuôn đã sửa**: `tran.js` + `tiengTran`, `chieu.js`, kho tiếng `mix.py`, nhân vật cả người (`than.js` `tay.js` `chan.js` `vo.js`).

## 1. Nhân vật (`nv/`)

| File | Ai | Dựng theo | Ghi chú |
|---|---|---|---|
| `nv/chau.js` | cháu (Gióng lúc nhỏ) | trẻ chăn trâu dân gian: áo nâu, đai vải, chân đất, chỏm tóc buộc dây đỏ | cùng da, tóc, mắt với Gióng; dáng `tre` |
| `nv/thanh-giong.js` | Thánh Gióng | có sẵn; thêm tư thế `vuon-vai` `cam-tre` `chia-tay` `om` | |
| `nv/ngo-khong.js` | Tôn Ngộ Không | Tây Du Ký (truyện): lông vàng cam, kim cô, áo vàng, váy da hổ, đai đỏ, gậy sắt, đuôi | tư thế `can-dao` `tho-long` `dang-mam` `chong-hong`; `noGay` khi đánh tay không |
| `nv/ba-tu.js` | bà Tư | bà bán trái cây Sài Gòn: tóc bạc búi, trâm, khăn rằn, áo bà ba tím | tư thế `voi` `om` `om-sap` |

Bảng mẫu: `bang-mau/*-model.jpg`, `ngo-khong-pose.jpg`.

## 2. Nhìn

- **Nền:** `ben-thanh.js` vẽ một lần lúc tải mặt tiền chợ (mái, tường sáng từ dưới, cửa vòm, ba cổng, tháp đồng hồ, chữ đỏ BẾN THÀNH) + ảnh phát sáng; `reflectPlate` của khuôn làm bóng trên quảng trường ướt. Đồng hồ vẽ mỗi khung: đứng 12:00 (kim giây giật mỗi phách rồi bật về) tới `T.dongHo`, rồi chạy 12:01.
- **Màu:** đêm tím than, đèn vàng cam của chợ, viền sáng đỏ cho phe cháu / Gióng, vàng cho Ngộ Không, tím cho bà khi lùi về nền.
- **Mưa** mọi cảnh ngoài trời (hai lớp, nét mảnh + nét dài), vũng nước bắn khi ngã.
- **Đạo cụ:** sạp có mái sọc, mâm đào, quang gánh, đòn gánh → cây tre (`cayTre` mọc theo k), đèn lồng dây rơi.

## 3. Máy và cách đánh

- Luật góc của xưởng: vận công (lớn bổng, ô 18) **chính diện**; đánh nhau (ô 9–10, 14, 20–21) **ngang**, luật 180°: phe cháu / Gióng bên trái nhìn phải, Ngộ Không bên phải nhìn trái. Ô 9–10 Ngộ Không nhảy qua đầu cháu nên hai bên đổi phía đúng lúc quay lại (`T1.quay`).
- Ba trận dựng bằng `tran.js` (`lapTran` / `trangTran` / `veTran`). Mỗi người một tỉ lệ (cháu .25, Ngộ Không .3–.34, Gióng .44, bà .4), nên khoảng chạm tính bằng px: `cham()` (khoảng cách hai chỗ đứng để điểm đòn chạm điểm trúng), `caoCham()` (độ nhấc khi song phi), `datPx()` (hàm đặt chỗ cho `veTran`). Đòn rơi đúng phách nhờ `dienTu()`.
- Trận 2: bốn đòn ở phách 2 và 4 của ô 20–21; Gióng không lùi bước nào, đòn cuối nặng (khung tác động hai hình).

## 4. Nhạc (`music/score.py`, khối KHUÔN)

| Ô | Nhạc |
|---|---|
| 0–2 | pad + chuông · arpeggio e-piano · trống intro |
| 3–4 | groove nhỏ dưới lời, giai điệu êm |
| 5 | riff tựa |
| 6–8 | groove → rút → dồn (riser) |
| 9–10 | điệp khúc, stab đúng cú búng trán (ô 10 phách 2) |
| 11–12 | groove dưới tiếng cười · dồn, stab từ phách 3 (để trống "Phân thân!") |
| 13–14 | điệp khúc, stab nặng đúng cú xô bà |
| **15–16** | **im hẳn** (CUT0–CUT1): chỉ mưa + nhịp tim |
| 17 | e-piano vào lại dưới "Bà ơi… để cháu." |
| 18 | riser, nổ ở phách 4 (giáp hiện) |
| 19 | riff tựa, kèn chỉ từ phách 3 (không lấp "Ta là Gióng!") |
| 20–21 | điệp khúc + hook, stab đúng 4 đòn |
| 22–24 | dồn · riser → crash ở phách 2,5 (tre quét) · hợp âm sáng (ép tháp) |
| 25–27 | rút về e-piano |
| 28 | một hợp âm Cm9 treo, không về chủ |

## 5. Tiếng

`main.js events()`: tiếng trận lấy từ `tiengTran(TRAN1/2/3)` (vút, bụp đúng giây trúng thật); thêm kim giây (tapeclick), đáp mái (land), vũng nước (splash), bảy tiếng phụt phân thân (puff), sạp đổ (rubble), nhịp tim (impact nhẹ), tụ lực + lửa (charge, fire), giáp hiện (explode), tre quét (whoosh dài + puff), ép tháp (impact + glint), 12:01 (tapeclick + glint), mắt đỏ (glint).

## 6. Giọng (`voice/giong.json`)

C cháu (nam, trẻ con) · G Gióng (nam trẻ, trầm) · K Ngộ Không (nam trung niên, cao, nhanh) · B bà Tư (nữ, già). Câu Whisper nghe sai thì đọc lại riêng bằng `seed` trong `story.js` (`voice/run.sh` đọc `seed` theo từng câu).
