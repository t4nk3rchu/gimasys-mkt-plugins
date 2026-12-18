---
name: content
description: >-
  Đề xuất chủ đề blog/social từ tín hiệu Signal Tracker và soạn nháp bài viết vào
  Google Docs (Bước C Content). Dùng khi người dùng muốn gợi ý chủ đề nóng, viết bài
  blog WordPress, bài social Facebook/LinkedIn, khi Bước C chạy tự động sau Signal
  Tracker, hoặc khi Sheet "Chủ đề nóng" có dòng trạng thái "Chọn làm" thuộc loại Blog
  hoặc Social. Không dùng cho đề xuất hay brief chiến dịch quảng cáo/email/ABM (dùng
  skill campaign) hoặc webinar/sự kiện (dùng skill event).
---

## Điều phối (đọc trước tiên)
- **(a) Giao cho subagent (Claude Code / phiên có subagent):** Nếu phiên này có subagent/agent type tên **`gimasys-mkt:content-writer`** VÀ bạn không phải chính subagent đó, giao toàn bộ việc cho subagent đó bằng tool `Agent`/`Task`, **không tự chạy các bước bên dưới**. Truyền trong prompt: Config Sheet ID/link, yêu cầu gốc của người dùng, pha cần chạy (`Phase 1`, `Phase 2` hay cả hai), và mọi lựa chọn người dùng đã chốt; khi chạy cả Bước C, giao lần lượt `event-planner` → `campaign-planner` → `content-writer`. Sau đó trình bày lại báo cáo subagent trả về.
  Sau khi subagent trả về và có ghi mới, giao tiếp `gimasys-mkt:qa-reviewer` kiểm tra những gì vừa ghi (truyền Config Sheet ID và danh sách dòng/link vừa tạo), rồi trình bày cả hai báo cáo.
- **(b) Chạy trực tiếp:** Nếu bạn chính là subagent đó, hoặc phiên không có subagent (VD **Gemini Enterprise**), bỏ qua mục này và chạy skill như bình thường.

# Gimasys Content (`content`) — Bước C (Blog & Social)

Đề xuất chủ đề nóng cho Blog/Social từ kết quả Signal Tracker (Phase 1) và soạn bản nháp tiếng Việt trên Google Docs khi Marketing chọn triển khai (Phase 2). Có thể được mô hình tự chọn theo ngữ cảnh hoặc gọi trực tiếp qua `/content` (`/gimasys-mkt:content`).

## 1. Khi nào dùng / không dùng
- **Dùng `content` khi:** cần lọc tín hiệu sang chủ đề **Blog** hoặc **Social** (Facebook/LinkedIn), chạy Bước C sau `gimasys-signal-tracker`, hoặc thấy dòng `Loại` = `Blog` / `Social` có `Trạng thái` = `Chọn làm` trong Sheet `"Chủ đề nóng"`.
- **Không dùng `content` khi:**
  - Cần đề xuất chiến dịch quảng cáo, Email Marketing, ABM hoặc soạn Campaign Brief → dùng skill **`campaign`** (`/campaign`).
  - Cần đề xuất webinar, hội nghị offline, tài trợ sự kiện hoặc soạn Event Brief → dùng skill **`event`** (`/event`).

## 2. Config-first & Kiểm tra quyền ghi (bắt buộc trước khi chạy)
Chỉ đọc [references/shared-rules.md](references/shared-rules.md) khi khởi động (bao gồm **Mục 4** thao tác Google Sheets/Docs tối thiểu; **không nạp thêm** hướng dẫn hay skill Google Workspace nào khác). **Đọc tài liệu theo từng Phase để tiết kiệm token:**
- **Phase 1:** chỉ đọc thêm **Mục 1 (`#phase-1`)** của [references/frameworks.md](references/frameworks.md).
- **Phase 2:** chỉ đọc thêm mục F của Playbook nội bộ ([references/known-decisions.md](references/known-decisions.md) chỉ là bản trỏ) và **Mục 2–7 (`#phase-2` đến hết)** của [references/frameworks.md](references/frameworks.md).

1. **Đọc Config & Dữ liệu đầu phiên (gộp chung 1 lượt gọi song song):** Nạp tab `Cấu hình` từ Config Sheet thành bản đồ `Khóa → Giá trị`, rồi đọc Playbook nội bộ qua khóa `doc.internal_playbook` (chỉ các mục A, B, E, F; thiếu khóa hoặc không đọc được Doc thì dừng theo [references/shared-rules.md](references/shared-rules.md)), đồng thời đọc song song các vùng độc lập ngay khi đã có ID file (tiêu đề hàng `3` & cột `Tuần/Kỳ` của Tab 3; các cột `ID đề xuất`, `Kỳ`, `ID tín hiệu`, `Loại` của `"Chủ đề nóng"`).
2. **Kiểm tra khóa bắt buộc:** `file.signal_tracker_live`, `file.content_topics` (Sheet `"Chủ đề nóng"`), `folder.content_blog`, `folder.content_social`, `doc.internal_playbook`.
3. **Cổng dừng `file.content_topics`:** Nếu `file.content_topics` (hoặc bất kỳ khóa bắt buộc nào ở trên) **bị thiếu hoặc để trống**, **DỪNG NGAY**, báo chính xác tên khóa đang thiếu và hướng dẫn người dùng tạo qua skill **`gimasys-setup`** (`--setup` / `--config`). **Tuyệt đối không tự tạo file `"Chủ đề nóng"` trong im lặng.**
4. **Kiểm tra `canEdit`:** Trước khi ghi vào `file.content_topics` hoặc tạo Doc trong `folder.content_blog` / `folder.content_social`, kiểm tra quyền `canEdit` theo [references/shared-rules.md](references/shared-rules.md). Nếu `canEdit: false`, dừng và đưa đúng 2 lựa chọn (a)/(b).

## 3. Phase 1 — Đề xuất chủ đề nóng (Propose)
Chạy sau `gimasys-signal-tracker` trên lịch hằng tuần (**20:00 Chủ nhật hằng tuần**, `Asia/Ho_Chi_Minh`) theo thứ tự **`event` → `campaign` → `content`**, hoặc khi được kích hoạt.

### Phân luồng tín hiệu giữa `content` / `campaign` / `event`
- **`event`:** nhận các dòng `Hot` hoặc `Warm` có `Loại hành động đề xuất` = `Event`.
- **`campaign`:** nhận các dòng `Hot` có `Loại hành động đề xuất` = `Outreach trực tiếp` (lập brief ABM `1:few` / `1:1`, chỉ dùng nội bộ), cộng thêm các dòng `Hot` có `Loại hành động đề xuất` = `Content` khi chiến dịch quảng cáo trả phí/email phù hợp với SBU.
- **`content`:** nhận các dòng `Hot` hoặc `Warm` có `Loại hành động đề xuất` = `Content`, cộng thêm các dòng `Hot` có `Loại hành động đề xuất` = `Outreach trực tiếp` (chỉ chuyển hóa ở mức ngành, tuyệt đối không nêu tên Account).
- **Luôn bỏ qua** mọi dòng `"Không có tín hiệu mới"` và mọi dòng có `Độ chín thông tin` = `Tin đồn`.
- **Khóa chống trùng lặp (Dedup key):** `(ID tín hiệu, Loại)` — một tín hiệu có thể có 1 dòng `Blog`/`Social` VÀ 1 dòng `Campaign`, nhưng không bao giờ có hai dòng cùng `Loại`.
- **Thứ tự chạy hằng tuần sau Signal Tracker:** **`event` → `campaign` → `content`** (trần số lượng áp dụng riêng cho từng skill, và báo cáo kết quả chạy của mỗi skill liệt kê rõ những tín hiệu skill đó đã lấy).

1. **Đọc thu hẹp Tab 3 (`3. Signal Tracker`) của `file.signal_tracker_live`:**
   - Đọc dòng tiêu đề hàng `3` đúng **1 lần** (khớp tên tiêu đề bỏ qua dấu xuống dòng và khoảng trắng thừa) và đọc cột `Tuần/Kỳ` để xác định các hàng thuộc **kỳ mới nhất** (gộp cùng lượt đọc Config và `"Chủ đề nóng"` nếu đã có ID file).
   - Với các hàng thuộc kỳ mới nhất, dùng `get_values` đọc **đúng các cột sau**: `ID`, `Tuần/Kỳ`, `Ngân hàng (Account)`, `Độ chín thông tin`, `1. Account đang có gì thay đổi?`, `3. Đây có thể là sáng kiến/ vấn đề gì của Account?`, `SBU liên quan`, `ĐIỂM TÍN HIỆU (0-10, tự động)`, `Mức ưu tiên (cuối cùng)`, `Loại hành động đề xuất`. **Không đọc** các cột bằng chứng, link hay liên hệ (`Link nguồn/bằng chứng`, `4. Ai sẽ tham gia quyết định mua?`, `2. Thay đổi...`, `5. Gimasys...`, `Ghi chú thêm`…) trong Phase 1.
   - Chọn các dòng có `Mức ưu tiên (cuối cùng)` = **`Hot`** hoặc **`Warm`** với `Loại hành động đề xuất` = **`Content`**, cộng thêm các dòng **`Hot`** có `Loại hành động đề xuất` = **`Outreach trực tiếp`** *(với nhóm này, chỉ chuyển hóa thành chủ đề ở mức xu hướng ngành, tuyệt đối không nêu tên Account)*.
   - **Bỏ qua** toàn bộ dòng `"Không có tín hiệu mới"` và mọi dòng có `Độ chín thông tin` = **`Tin đồn`**.
2. **Chống trùng lặp (Dedup theo `(ID tín hiệu, Loại)`):** Chỉ dùng các cột `ID đề xuất`, `Kỳ`, `ID tín hiệu`, `Loại` đã đọc ở đầu phiên từ `"Chủ đề nóng"` (`file.content_topics`). Không đề xuất lại nếu cặp `(ID tín hiệu, Loại)` đã tồn tại (và không tạo quá 1 dòng `Blog`/`Social` cho cùng một `ID tín hiệu`; vẫn được phép đề xuất cho tín hiệu đã có dòng `Campaign`).
3. **Phạm vi & Chấm điểm (`content`):**
   - Nguyên tắc **1 tín hiệu → 1 đề xuất** (không gộp nhiều Account ở phiên bản này).
   - Xếp hạng theo trọng số trong **Mục 1** của [references/frameworks.md](references/frameworks.md#phase-1): **Mức ưu tiên (`Hot` > `Warm`) 40%** + **Độ khớp SBU / Content-Market fit 30%** + **Tính thời điểm / Tiềm năng SEO 20%** + **Công sức triển khai 10%**.
   - Chọn **3–5 chủ đề mỗi tuần**, cố gắng có **ít nhất 1 bài `Blog`** khi có tín hiệu phù hợp:
     - **Blog vs Social:** chọn `Blog` khi chủ đề cần giải thích sâu hoặc có số liệu (quy định mới, xu hướng ngành kèm con số, hướng dẫn how-to dài hơn 1 bài đăng, hoặc có giá trị SEO); chọn `Social` khi gói gọn trong 1 luận điểm rõ hoặc 1 checklist.
     - **Facebook vs LinkedIn:** chọn kênh theo đối tượng chủ đề (quy tắc phân bổ `LinkedIn` / `Facebook` theo chủ đề: mục B của Playbook nội bộ).
4. **Ghi vào Sheet `"Chủ đề nóng"` (`file.content_topics`):**
   - Nếu Sheet trống, tạo đúng dòng tiêu đề **15 cột**:
     `ID đề xuất | Kỳ | ID tín hiệu | Account (nội bộ) | Loại (Blog / Social / Campaign / Event) | Trigger | Insight | Chủ đề | Kênh | SBU | Điểm | Trạng thái | Link nháp/brief | Ghi chú MKT | Ngày cập nhật`
   - **Chỉ ghi nối tiếp (append-only)** vào hàng trống tiếp theo bằng **1 lệnh `append` duy nhất** cho toàn bộ các dòng đề xuất mới; không sửa, xóa hay sắp xếp lại các dòng khác. Sau khi ghi, đọc kiểm chứng lại (`get_values`) **đúng dải ô vừa ghi 1 lần**.
   - Điền `Loại` = `Blog` hoặc `Social`; `Trạng thái` = **`Đề xuất`**.
   - **Quy tắc chuẩn từng cột khi ghi Sheet (dùng chung Bước C):**
     - `ID đề xuất`: `<mã loại>-<Kỳ>-<STT 2 chữ số>`, với mã loại `CT` (`content`: Blog/Social), `CP` (`campaign`), `EV` (`event`); STT tăng dần theo từng mã loại trong cùng `Kỳ`, nối tiếp từ STT lớn nhất đang có trong Sheet (VD: `CT-W50-2026-01`).
     - `SBU`: dùng đúng nguyên giá trị `SBU liên quan` từ Tab 3 (danh sách giá trị hợp lệ: mục B của Playbook nội bộ), không kèm danh sách phụ trong ngoặc.
     - `Kênh` (giá trị cho phép): `content` → `Blog – <chuyên mục>`, `Facebook`, `LinkedIn`; `campaign` → `Meta Ads`, `LinkedIn Ads`, `Email` hoặc ghép nhiều kênh bằng ` + `; `event` → `Webinar` hoặc `Offline`.
     - `Ngày cập nhật`: điền ngay ở Phase 1 và cập nhật mỗi lần skill sửa dòng; ghi bằng **giá trị ngày** định dạng hiển thị `dd/mm/yyyy` (giống cột `Ngày phát hiện` của Tracker), không ghi dạng chữ.
     - **Ô trống:** mọi ô chưa có giá trị (như `Link nháp/brief`, `Ghi chú MKT` khi trống) phải ghi bằng JSON `null`, tuyệt đối không ghi `""` (vì `""` xóa sạch ô trong Sheets API).
   - Tập giá trị `Trạng thái` hợp lệ: `Đề xuất` → *(MKT chọn)* `Chọn làm` → `Đã có nháp` → `Cần chỉnh sửa` → `Đã duyệt` → `Đã đăng` / `Bỏ`.

## 4. Phase 2 — Soạn nháp Blog / Social (Produce)
Chạy ở lượt định kỳ tiếp theo hoặc khi được gọi, xử lý các dòng trong `"Chủ đề nóng"` có `Trạng thái` = **`Chọn làm`** với `Loại` = **`Blog`** hoặc **`Social`**. Chỉ đọc mục F của Playbook nội bộ và **Mục 2–7** của [references/frameworks.md](references/frameworks.md#phase-2).

1. **Chuẩn bị ngữ cảnh (1 lượt đọc song song):** Chỉ đọc **duy nhất 1 dòng** đang xử lý trên `"Chủ đề nóng"` (`Trigger`, `Insight`, `Chủ đề`, `Kênh`, `SBU`, `Ghi chú MKT`) và 2 cột tên trên **Tab 2 (`Account Master`)** (`Tên viết tắt`, `Tên đầy đủ`) của `file.signal_tracker_live`.
2. **Soạn nội dung theo kênh (áp dụng Mục 2–4 của [references/frameworks.md](references/frameworks.md#phase-2) và mục F của Playbook nội bộ):**
   - **Dòng đầu tiên của mọi bản nháp:** Ghi đúng `[Nháp – chưa áp brand voice]` *(giữ nguyên quy ước này cho tới khi có tài liệu brand voice; xem mục A, F của Playbook nội bộ)*.
   - **Blog (`folder.content_blog`):** Chọn 1 chuyên mục blog chuẩn theo mục F của Playbook nội bộ, gợi ý từ khóa/tag SEO, cấu trúc rõ ràng theo góc nhìn ngành/giải pháp Gimasys.
   - **Social (`folder.content_social`):** Áp dụng một trong 4 cấu trúc (*Story / Contrarian / List / How-To*) và công thức hook 2 dòng đầu; độ dài **250–350 từ** tính cho **tiêu đề + thân bài + icon** (**không tính** dòng `[Nháp – chưa áp brand voice]`, hashtag và footnote); cuối bài kèm hashtag và footnote theo quy chuẩn ở mục F của Playbook nội bộ.
   - **Bố cục Google Doc:** Chèn **1 đoạn trống** (hoặc khoảng cách đoạn) giữa các đoạn văn để bản nháp dễ đọc.
3. **Lượt làm mượt văn phong & Kiểm tra bảo mật (trước khi lưu):**
   - **Quét ẩn danh Account (bắt buộc):** Đối chiếu toàn văn bản nháp với mọi `Tên viết tắt`, `Tên đầy đủ` từ Tab 2 và tên cá nhân từ tín hiệu; so khớp **cả cụm tên**, **phân biệt chữ hoa/chữ thường theo viết hoa gốc và theo ranh giới từ (word boundary)** để tránh bắt nhầm cụm thông thường (VD: tên Account trùng với từ thông dụng viết thường). Mọi trường hợp khớp thật bắt buộc viết lại ở cấp độ ngành trước khi lưu.
   - **Writing pass:** Nếu phiên làm việc có sẵn các skill **`humanizer-vi`**, **`translationese-cleaner-vi`**, **`style-guide-vi`**, chạy lần lượt với profile `marketing`/`social` và nhắc rõ **GIỮ NGUYÊN hashtag, footnote, CTA, giới hạn 250–350 từ (tiêu đề + thân bài + icon, với social) và các thuật ngữ sản phẩm tiếng Anh**. Nếu không có sẵn các skill này, tự áp dụng **Seven Sweeps** và **Checklist dự phòng tiếng Việt** trong [references/frameworks.md](references/frameworks.md).
4. **Lưu Google Doc & Cập nhật Sheet:**
   - Tạo Google Doc bằng **1 lệnh `create_file`** duy nhất (MIME Google Doc, plain text hoặc HTML đơn giản có thẻ `<p>`): `YYYY-MM-DD Blog – <chủ đề>` trong `folder.content_blog`, hoặc `YYYY-MM-DD Social – <kênh> – <chủ đề>` trong `folder.content_social`. Nếu trùng tên, thêm hậu tố ` (2)`, ` (3)`…
   - Chỉ cập nhật đúng 3 ô trên dòng đang xử lý của `"Chủ đề nóng"`: `Trạng thái` = **`Đã có nháp`**, `Link nháp/brief` = link Google Doc vừa tạo, `Ngày cập nhật` = **giá trị ngày** (`dd/mm/yyyy`, không ghi dạng chữ); đọc kiểm chứng lại đúng dải ô vừa sửa 1 lần.

## 5. Quy tắc cứng (Hard Rules)
- **Bảo mật danh tính Account:** Tên Account, tên cá nhân và chi tiết tín hiệu nội bộ **CHỈ** xuất hiện trong Sheet `"Chủ đề nóng"` (cột `Account (nội bộ)`/`Trigger`) và Brief nội bộ, **TUYỆT ĐỐI KHÔNG** xuất hiện trong bài blog hay social.
- **Ngôn ngữ & Thuật ngữ:** Luôn viết bằng **tiếng Việt** cho mọi kênh (chỉ viết tiếng Anh khi người dùng yêu cầu). Giữ nguyên tiếng Anh cho thuật ngữ/sản phẩm (`CRM`, `RFP`, `PoC`…; danh sách thuật ngữ/sản phẩm và giải pháp cấm nhắc: mục B của Playbook nội bộ).
- **Lỗi trình bày bị cấm của MKT:** Không dấu gạch ngang dài `—`, không hai khoảng trắng liền nhau, không hai dấu ngoặc kép liền nhau `""`.
- **Chỉ tạo nháp — Không xuất bản:** Tuyệt đối không đăng lên website, không đăng/lên lịch Facebook hay LinkedIn, không xuất bản landing page, không gửi email hàng loạt, không ghi lên CRM (công cụ cụ thể: mục E, F của Playbook nội bộ). Không ghi ra Drive root hay `folder.templates`.

## 6. Mẫu báo cáo kết quả chạy (Run Summary)
Sau khi hoàn tất, xuất tóm tắt rõ ràng gồm:
1. **Phạm vi chạy:** Kỳ/Tuần xử lý, link `file.signal_tracker_live` và `file.content_topics`.
2. **Kết quả Phase 1 (nếu chạy):** Số tín hiệu đã lọc, số bị bỏ qua (trùng `(ID tín hiệu, Loại)` / `"Không có tín hiệu mới"` / `Tin đồn`), bảng các đề xuất mới đã lấy (`ID đề xuất | ID tín hiệu | Loại | Chủ đề | Kênh | SBU | Điểm`).
3. **Kết quả Phase 2 (nếu chạy):** Danh sách bản nháp đã tạo (`ID đề xuất | Tên file | Chuyên mục/Kênh | Link Google Doc | Trạng thái mới = Đã có nháp`).
4. **Thông báo người duyệt:** Nêu rõ luồng duyệt nội bộ (mục A của Playbook nội bộ) và ghi chú tường minh rằng **việc gửi thông báo tự động cho người duyệt hiện chưa thực hiện (cần tích hợp Gmail ở Bước B)** — Marketing cần báo người duyệt trực tiếp.
5. **Lỗi / Điểm cần xử lý (nếu có).**

## 7. Tài liệu tham chiếu
- [references/shared-rules.md](references/shared-rules.md) — Quy tắc Config-first, kiểm tra `canEdit`, nơi lưu và quy tắc đặt tên file.
- [references/known-decisions.md](references/known-decisions.md) — Bản trỏ tới mục F của Playbook nội bộ (quyết định Marketing đã chốt cho Content).
- [references/frameworks.md](references/frameworks.md) — Thang chấm điểm chủ đề, cấu trúc bài Social/Carousel, giới hạn LinkedIn/Facebook, Seven Sweeps, khung Brand Voice và checklist tiếng Việt dự phòng.
