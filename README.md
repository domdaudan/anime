# Xưởng anime 80s

Phim hoạt hình ngắn kiểu cel anime thập niên 80, dựng hoàn toàn bằng code (canvas + Python), lời và chữ tiếng Việt. Khổ 1920×1080, 24 hình/giây.

## Các tập

| Tập | Thư mục |
|---|---|
| Đêm Bến Thành: Thánh Gióng gặp Tôn Ngộ Không ở chợ Bến Thành | `du-an/2026-12_giong-ngo-khong/` |
| Goku đấu Trường Con ở Cầu Rồng (bản 2D, bản đánh nhau, bản 3D) | `du-an/2026-12_goku-cau-rong*/` |
| Vòng quay (bản thử khổ dọc) | `du-an/2026-12_vong-quay-test/` |
| Dựng lại phim demo gốc | `du-an/2026-12_goc-dung-lai/` |

Mỗi tập có `phim.mp4`, `poster.jpg`, `subtitles_vi.srt`, kịch bản `KICH-BAN.md` và cách dựng `TREATMENT.md`.

## Cấu trúc

- `goc/`: phong cách "80s Cel Anime" chép nguyên từ Lemo-Opuscar.
- `khuon/`: bộ máy dựng phim. Mỗi tập mới chép từ đây.
- `du-an/`: các tập phim.
- `CLAUDE.md`, `QUY-TRINH.md`: quy ước và quy trình làm phim.

Repo không kèm thư viện dựng. Muốn dựng lại phim, cần thêm hai đường tắt ở thư mục gốc:

- `lib/` trỏ tới [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar).
- `voicestudio/` trỏ tới VoiceStudio, dùng để đọc lời tiếng Việt và cho Whisper nghe lại.

Các file trung gian (`out/`, `*.wav`, `stems/`) không đưa lên. `build.sh` của mỗi tập sinh lại chúng.

## Ghi công và giấy phép

Phong cách, tài liệu và bộ máy gốc lấy từ **Lemo-Opuscar by Lemomo (LemoLab)**, https://github.com/lemomo-ai/lemo-opuscar. Repo này có chỉnh sửa và bổ sung.

- Tài liệu (`*.md` của Lemo-Opuscar trong `goc/`): [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Chỉ được dùng phi thương mại.
- Code gốc: MIT.
- Phông chữ trong `fonts/`: SIL OFL.

Nhân vật Goku, Tôn Ngộ Không và các nhân vật có sẵn khác thuộc về tác giả của họ. Các tập ở đây là phim làm theo kiểu fan art, không dùng vào mục đích thương mại.
