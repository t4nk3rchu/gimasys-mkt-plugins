---
name: campaign
description: >-
  Đề xuất chiến dịch digital (Meta Ads, LinkedIn Ads, Email Marketing, ABM) từ tín hiệu
  Signal Tracker và lập Campaign Brief cùng file Data trên Google Drive (Bước C
  Campaign). Dùng khi người dùng muốn đề xuất campaign, soạn campaign brief, lập kế
  hoạch quảng cáo/email/ABM, khi Bước C chạy sau Signal Tracker, hoặc khi Sheet "Chủ
  đề nóng" có dòng "Chọn làm" hoặc "Đã duyệt" thuộc loại Campaign. Không dùng cho viết
  blog/social (dùng skill content) hoặc tổ chức webinar/sự kiện (dùng skill event).
---

## Điều phối (đọc trước tiên)
- **(a) Giao cho subagent (Claude Code / phiên có subagent):** Nếu phiên này có subagent/agent type tên **`gimasys-mkt:campaign-planner`** VÀ bạn không phải chính subagent đó, giao toàn bộ việc cho subagent đó bằng tool `Agent`/`Task`, **không tự chạy các bước bên dưới**. Truyền trong prompt: Config Sheet ID/link, yêu cầu gốc của người dùng, pha cần chạy (`Phase 1`, `Phase 2` hay cả hai), và mọi lựa chọn người dùng đã chốt; khi chạy cả Bước C, giao lần lượt `event-planner` → `campaign-planner` → `content-writer`. Sau đó trình bày lại báo cáo subagent trả về.
  Sau khi subagent trả về và có ghi mới, giao tiếp `gimasys-mkt:qa-reviewer` kiểm tra những gì vừa ghi (truyền Config Sheet ID và danh sách dòng/link vừa tạo), rồi trình bày cả hai báo cáo.
- **(b) Chạy trực tiếp:** Nếu bạn chính là subagent đó, hoặc phiên không có subagent (VD **Gemini Enterprise**), bỏ qua mục này và chạy skill như bình thường.

# Gimasys Digital Campaign (`campaign`) — Bước C (Campaign)

Đề xuất chiến dịch digital (Meta Ads, LinkedIn Ads, Email Marketing, ABM) từ tín hiệu Signal Tracker (Phase 1), soạn `Brief – <tên campaign>` trong thư mục chương trình khi Marketing chọn triển khai, và chuẩn bị `Data – <tên campaign>` sau khi Brief được duyệt (Phase 2). Có thể được mô hình tự chọn theo ngữ cảnh hoặc gọi trực tiếp qua `/campaign` (`/gimasys-mkt:campaign`).

## 1. Khi nào dùng / không dùng
- **Dùng `campaign` khi:** cần đề xuất chiến dịch **Ads / Email Marketing / ABM**, lập `Campaign Brief`, hoặc thấy dòng `Loại` = `Campaign` có `Trạng thái` = `Chọn làm` (cần soạn Brief) hay `Đã duyệt` (cần tạo file Data) trong Sheet `"Chủ đề nóng"`.
- **Không dùng `campaign` khi:**
  - Cần đề xuất chủ đề hoặc viết nháp bài **Blog / Social** → dùng skill **`content`** (`/content`).
  - Cần đề xuất hoặc lập brief **Webinar / Sự kiện offline / Tài trợ sự kiện** → dùng skill **`event`** (`/event`).

## 2. Config-first & Kiểm tra quyền ghi (bắt buộc trước khi chạy)
Chỉ đọc [references/shared-rules.md](references/shared-rules.md) khi khởi động (bao gồm **Mục 4** thao tác Google Sheets/Docs tối thiểu; **không nạp thêm** hướng dẫn hay skill Google Workspace nào khác). **Đọc tài liệu theo từng Phase để tiết kiệm token:**
- **Phase 1:** chỉ đọc thêm **Mục 1 (`#phase-1`)** của [references/frameworks.md](references/frameworks.md).
- **Phase 2:** chỉ đọc thêm [references/brief-structure.md](references/brief-structure.md) và **Mục 2–6 (`#phase-2` đến hết)** của [references/frameworks.md](references/frameworks.md).

1. **Đọc Config & Dữ liệu đầu phiên (gộp chung 1 lượt gọi song song):** Nạp tab `Cấu hình` từ Config Sheet thành bản đồ `Khóa → Giá trị`, rồi đọc Playbook nội bộ qua khóa `doc.internal_playbook` (chỉ các mục A, B, E, G; thiếu khóa hoặc không đọc được Doc thì dừng theo [references/shared-rules.md](references/shared-rules.md)), đồng thời đọc song song các vùng độc lập ngay khi đã có ID file (tiêu đề hàng `3` & cột `Tuần/Kỳ` của Tab 3; các cột `ID đề xuất`, `Kỳ`, `ID tín hiệu`, `Loại` của `"Chủ đề nóng"`).
2. **Kiểm tra khóa bắt buộc:** `file.signal_tracker_live`, `file.content_topics` (Sheet `"Chủ đề nóng"`), `folder.campaign`, `template.campaign_brief`, `template.campaign_data`, `doc.internal_playbook`.
3. **Cổng dừng `file.content_topics`:** Nếu `file.content_topics` (hoặc bất kỳ khóa bắt buộc nào ở trên) **bị thiếu hoặc để trống**, **DỪNG NGAY**, báo chính xác tên khóa đang thiếu và hướng dẫn người dùng tạo qua skill **`gimasys-setup`** (`--setup` / `--config`). **Tuyệt đối không tự tạo file `"Chủ đề nóng"` trong im lặng.**
4. **Kiểm tra `canEdit`:** Trước khi ghi vào `file.content_topics` hoặc tạo thư mục/copy template trong `folder.campaign`, kiểm tra quyền `canEdit` theo [references/shared-rules.md](references/shared-rules.md). Nếu `canEdit: false`, dừng và đưa đúng 2 lựa chọn (a)/(b).

## 3. Phase 1 — Đề xuất Campaign vào "Chủ đề nóng" (Propose)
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
   - Chọn các dòng `Mức ưu tiên (cuối cùng)` = **`Hot`** có `Loại hành động đề xuất` = **`Outreach trực tiếp`** *(lập brief ABM `1:few` / `1:1`, chỉ dùng nội bộ)*, cộng thêm các dòng **`Hot`** có `Loại hành động đề xuất` = **`Content`** khi chiến dịch quảng cáo trả phí/email phù hợp với SBU.
   - **Bỏ qua** toàn bộ dòng `"Không có tín hiệu mới"` và mọi dòng có `Độ chín thông tin` = **`Tin đồn`**.
2. **Chống trùng lặp (Dedup theo `(ID tín hiệu, Loại)`):** Chỉ dùng các cột `ID đề xuất`, `Kỳ`, `ID tín hiệu`, `Loại` đã đọc ở đầu phiên từ `"Chủ đề nóng"` (`file.content_topics`). **Không đề xuất lại** nếu cặp `(ID tín hiệu, Campaign)` đã tồn tại trong Sheet (vẫn được phép đề xuất `Campaign` cho tín hiệu đã có dòng `Blog`/`Social`, nhưng không bao giờ tạo 2 dòng `Campaign` cho cùng `ID tín hiệu`).
3. **Phạm vi & Chấm điểm (`campaign`):**
   - Nguyên tắc **1 tín hiệu → 1 đề xuất** (không gộp nhiều Account ở phiên bản này).
   - Chấm điểm theo 4 trọng số trong **Mục 1** của [references/frameworks.md](references/frameworks.md#phase-1): **Mức ưu tiên (`Hot` > `Warm`) 40%** + **Độ khớp SBU / Giải pháp 30%** + **Tính thời điểm / Nhu cầu thị trường 20%** + **Công sức triển khai 10%**.
   - Chọn **tối đa 3 đề xuất Campaign mỗi tuần** *(tính độc lập với giới hạn của `event`)*.
4. **Ghi vào Sheet `"Chủ đề nóng"` (`file.content_topics`):**
   - Nếu Sheet trống, tạo đúng dòng tiêu đề **15 cột**:
     `ID đề xuất | Kỳ | ID tín hiệu | Account (nội bộ) | Loại (Blog / Social / Campaign / Event) | Trigger | Insight | Chủ đề | Kênh | SBU | Điểm | Trạng thái | Link nháp/brief | Ghi chú MKT | Ngày cập nhật`
   - **Chỉ ghi nối tiếp (append-only)** vào hàng trống tiếp theo bằng **1 lệnh `append` duy nhất** cho toàn bộ các dòng đề xuất mới; không sửa, xóa hay sắp xếp lại các dòng khác. Sau khi ghi, đọc kiểm chứng lại (`get_values`) **đúng dải ô vừa ghi 1 lần**.
   - Điền `Loại` = **`Campaign`**; `Kênh` chọn từ `Meta Ads`, `LinkedIn Ads`, `Email` (hoặc ghép nhiều kênh bằng ` + `); `Trạng thái` = **`Đề xuất`**.
   - **Quy tắc chuẩn từng cột khi ghi Sheet (dùng chung Bước C):**
     - `ID đề xuất`: `<mã loại>-<Kỳ>-<STT 2 chữ số>`, với mã loại `CT` (`content`: Blog/Social), `CP` (`campaign`), `EV` (`event`); STT tăng dần theo từng mã loại trong cùng `Kỳ`, nối tiếp từ STT lớn nhất đang có trong Sheet (VD: `CT-W50-2026-01`).
     - `SBU`: dùng đúng nguyên giá trị `SBU liên quan` từ Tab 3 (danh sách giá trị hợp lệ: mục B của Playbook nội bộ), không kèm danh sách phụ trong ngoặc.
     - `Kênh` (giá trị cho phép): `content` → `Blog – <chuyên mục>`, `Facebook`, `LinkedIn`; `campaign` → `Meta Ads`, `LinkedIn Ads`, `Email` hoặc ghép nhiều kênh bằng ` + `; `event` → `Webinar` hoặc `Offline`.
     - `Ngày cập nhật`: điền ngay ở Phase 1 và cập nhật mỗi lần skill sửa dòng; ghi bằng **giá trị ngày** định dạng hiển thị `dd/mm/yyyy` (giống cột `Ngày phát hiện` của Tracker), không ghi dạng chữ.
     - **Ô trống:** mọi ô chưa có giá trị (như `Link nháp/brief`, `Ghi chú MKT` khi trống) phải ghi bằng JSON `null`, tuyệt đối không ghi `""` (vì `""` xóa sạch ô trong Sheets API).
   - Tập giá trị `Trạng thái` hợp lệ: `Đề xuất` → *(MKT chọn)* `Chọn làm` → `Đã có nháp` → `Cần chỉnh sửa` → `Đã duyệt` → `Đã đăng` / `Bỏ`.

## 4. Phase 2 — Tạo thư mục, Campaign Brief & File Data (Produce)
Chạy ở lượt định kỳ tiếp theo hoặc khi được gọi, xử lý các dòng `Loại` = **`Campaign`** trong `"Chủ đề nóng"`. Chỉ đọc [references/brief-structure.md](references/brief-structure.md) và **Mục 2–6** của [references/frameworks.md](references/frameworks.md#phase-2).

### 4.1. Khi `Trạng thái` = `Chọn làm` (Soạn Brief)
1. **Đọc ngữ cảnh gọn (1 lượt song song):** Chỉ đọc **duy nhất 1 dòng** đang xử lý trên `"Chủ đề nóng"` cùng đúng dòng tín hiệu khớp `ID tín hiệu` trên Tab 3 (lấy `Link nguồn/bằng chứng`) và cột `Khu vực` trên Tab 2 (xác định người duyệt theo mục A của Playbook nội bộ).
2. **Tạo thư mục & Copy mẫu Brief:** Trong `folder.campaign`, tạo thư mục con `YYYY-MM <tên campaign>` (nếu trùng tên thì thêm ` (2)`…), rồi dùng `copy_file` sao chép `template.campaign_brief` vào thư mục con với tên `Brief – <tên campaign>` (tuyệt đối không sửa file mẫu gốc, không lưu ở Drive root hay `folder.templates`). Điền link thư mục chương trình vào `{{link_thu_muc}}` (nếu có).
3. **Điền nội dung Brief theo [references/brief-structure.md](references/brief-structure.md) & Mục 2–6 của [references/frameworks.md](references/frameworks.md#phase-2):**
   - Bám sát các mục bắt buộc: Trigger (`ID tín hiệu` + link nguồn) · Insight · Mục tiêu · Account/Đối tượng (`ABM 1:1 / 1:few / 1:many` hoặc ICP rộng) · Thông điệp & 2–3 hướng tiếp cận (`Hook Matrix`) · Kênh & định dạng (`Meta Ads` / `LinkedIn Ads` / `Email`) · Landing page & file lead chung (mục E, G của Playbook nội bộ) · `Lead Source` *(để trống nếu chưa chốt)* · KPI & ngưỡng dừng (để số cho MKT điền) · Ngân sách *(MKT điền)* · Lịch · Người duyệt theo `Khu vực` của Account (mục A của Playbook nội bộ) · Rủi ro/giả định mở đầu bằng `[Suy luận]`.
   - Với `Campaign ID` trên CRM và `Lead Source`: theo quy ước ở mục G của Playbook nội bộ.
4. **Cập nhật Sheet `"Chủ đề nóng"`:** Chỉ cập nhật đúng 3 ô trên dòng đang xử lý: `Trạng thái` = **`Đã có nháp`**, `Link nháp/brief` = link Google Doc `Brief – <tên campaign>`, `Ngày cập nhật` = **giá trị ngày** (`dd/mm/yyyy`, không ghi dạng chữ); đọc kiểm chứng lại đúng dải ô vừa sửa 1 lần.
5. **Chưa tạo file Data:** **KHÔNG** tạo `Data – <tên campaign>` khi Brief chưa được duyệt.

### 4.2. Khi `Trạng thái` = `Đã duyệt` (Chuẩn bị file Data)
- Chỉ đọc **duy nhất 1 dòng** đang xử lý trên `"Chủ đề nóng"`, kiểm tra thư mục chương trình `YYYY-MM <tên campaign>` trong `folder.campaign`: nếu chưa có file `Data – <tên campaign>`, dùng `copy_file` sao chép `template.campaign_data` vào thư mục chương trình với tên `Data – <tên campaign>` (thêm hậu tố ` (2)` nếu trùng, không ghi đè). Ghi nhận link file Data vào báo cáo chạy.

## 5. Quy tắc cứng (Hard Rules)
- **Phạm vi dữ liệu nội bộ:** Tên Account, tên cá nhân và chi tiết tín hiệu chỉ ghi trong Sheet `"Chủ đề nóng"` và Brief nội bộ; không tự đưa tên Account lên nội dung quảng cáo công khai khi chưa có phê duyệt.
- **Ngôn ngữ & Thuật ngữ:** Viết bằng **tiếng Việt** (chỉ dùng tiếng Anh cho thuật ngữ chuyên ngành: `ABM`, `CRM`, `CPL`, `CPC`, `CTR`, `CTA`, `Lead Gen Form`…; danh sách thuật ngữ/sản phẩm và giải pháp cấm nhắc: mục B của Playbook nội bộ).
- **Lỗi trình bày bị cấm của MKT:** Không dấu gạch ngang dài `—`, không hai khoảng trắng liền nhau, không hai dấu ngoặc kép liền nhau `""` trong nội dung Brief/mẫu quảng cáo.
- **Chỉ tạo nháp — Không chạy hay xuất bản:** Tuyệt đối không tạo/bật quảng cáo trên Meta/LinkedIn, không xuất bản landing page, không gửi email hàng loạt qua công cụ email marketing, không ghi lên CRM (công cụ cụ thể: mục E, G của Playbook nội bộ). Không ghi ra Drive root hay `folder.templates`.

## 6. Mẫu báo cáo kết quả chạy (Run Summary)
1. **Phạm vi chạy:** Kỳ/Tuần xử lý, link `file.signal_tracker_live` và `file.content_topics`.
2. **Kết quả Phase 1 (nếu chạy):** Số tín hiệu đã lọc, số bị bỏ qua (trùng `(ID tín hiệu, Loại)` / `"Không có tín hiệu mới"` / `Tin đồn`), bảng các đề xuất Campaign mới đã lấy (`ID đề xuất | ID tín hiệu | Chủ đề | Kênh | SBU | Điểm`).
3. **Kết quả Phase 2 (nếu chạy):** Danh sách Brief / file Data đã tạo (`ID đề xuất | Thư mục | File | Link Drive | Trạng thái trên Sheet | Người duyệt theo Khu vực`).
4. **Thông báo người duyệt:** Nêu rõ người duyệt theo `Khu vực` (mục A của Playbook nội bộ) và thông báo tường minh rằng **việc gửi thông báo tự động cho người duyệt hiện chưa thực hiện (cần tích hợp Gmail ở Bước B)** — Marketing chủ động gửi rà duyệt.
5. **Lỗi / Điểm cần xử lý (nếu có).**

## 7. Tài liệu tham chiếu
- [references/shared-rules.md](references/shared-rules.md) — Quy tắc Config-first, kiểm tra `canEdit`, nơi lưu và quy tắc đặt tên file.
- [references/known-decisions.md](references/known-decisions.md) — Bản trỏ tới mục G của Playbook nội bộ (quyết định Marketing đã chốt cho Campaign).
- [references/frameworks.md](references/frameworks.md) — Playbook ABM, Chu kỳ nhu cầu B2B, Kill Rules, LinkedIn B2B, Ma trận Hook và nguyên tắc Email B2B.
- [references/brief-structure.md](references/brief-structure.md) — Cấu trúc 13 mục chuẩn để điền `Brief – <tên campaign>`.
