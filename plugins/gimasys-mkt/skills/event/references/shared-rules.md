# Quy tắc dùng chung — Gimasys Marketing Automation

Tài liệu này áp dụng cho **tất cả** các skill trong plugin `gimasys-mkt` (kể cả khi upload từng skill lẻ).

---

## 1. Quy tắc Config-first: Đọc Config làm nguồn sự thật duy nhất

- **Đầu vào duy nhất** của mọi chế độ làm việc với Google Workspace (`--config`, `--setup` khi cập nhật, ghi kết quả Signal Tracker và các bước B–D) là **link hoặc ID file Config** (do người dùng cung cấp; tên, ID và vị trí của môi trường hiện tại ghi ở mục E của Playbook nội bộ).
- Trước khi thực hiện bất kỳ bước nghiệp vụ nào, đọc toàn bộ tab `Cấu hình` (các cột: `Khóa | Giá trị | Mô tả | Cập nhật bởi | Ngày cập nhật`) thành bản đồ `Khóa → Giá trị`.
- **Không bao giờ hard-code** tên file, file ID hay folder ID trong workflow (chỉ dùng giá trị đọc được từ Config).
- **Playbook nội bộ (bắt buộc):** Khóa Config `doc.internal_playbook` chứa ID Google Doc của Playbook nội bộ (nhân sự và quy trình duyệt, SBU, Tier, đối thủ, công cụ/file nội bộ, quyết định Marketing, ví dụ Account). Sau khi đọc Config và **trước khi chạy bất kỳ bước nghiệp vụ nào**, đọc Doc đó (chỉ các mục mà skill đang chạy nêu tên). Nếu khóa `doc.internal_playbook` thiếu hoặc Doc không đọc được: **dừng ngay**, báo người dùng chạy `gimasys-setup --config` để bổ sung khóa hoặc xin cấp quyền truy cập Doc. **Tuyệt đối không tự đoán quy tắc nội bộ.**
- Nếu một khóa bắt buộc bị trống hoặc thiếu, **dừng ngay**, báo chính xác tên khóa đang thiếu cho người dùng và hướng dẫn chạy skill `gimasys-setup` để kiểm tra / bổ sung.
- Mọi thao tác tạo mới hoặc thay đổi giá trị bất kỳ khóa nào trong tab `Cấu hình` bắt buộc phải ghi thêm 1 dòng vào tab `Nhật ký cấu hình` (`Thời gian | Người thực hiện | Khóa | Cũ → Mới | Ghi chú`).

### Bộ khóa chuẩn trong tab `Cấu hình`
- **Drive & thư mục:** `shared_drive_id`, `folder.config`, `folder.signal_tracker`, `folder.snapshots`, `folder.sales_digest`, `folder.content`, `folder.content_blog`, `folder.content_social`, `folder.campaign`, `folder.event`, `folder.leads`, `folder.templates`.
- **Signal Tracker & mẫu:** `template.signal_tracker`, `template.signal_tracker.source`, `file.signal_tracker_live`, `template.sales_digest`, `template.campaign_brief`, `template.event_brief`, `template.campaign_data`.
- **Tài liệu nội bộ:** `doc.internal_playbook` (ID Google Doc của Playbook nội bộ, bắt buộc).
- **Kết nối & lịch chạy:** `connector.signal`, `connector.gws.gemini` (VD: `drive_data_connector`), `connector.gws.claude`, `schedule.weekly` (`MON 05:00 Asia/Ho_Chi_Minh`), `period.format` (`W<ISO week>-<year>`), `config.version`.

---

## 2. Kiểm tra quyền sửa trước khi ghi (Editability check)

- Trước mọi thao tác ghi/cập nhật lên file đích (như `file.signal_tracker_live`, Config Sheet, hoặc file/thư mục kết quả của các bước B–D), kiểm tra xem Workspace connector hiện tại có quyền chỉnh sửa (`canEdit`) file đó hay không.
  *(Thực tế vận hành: một số connector như Claude Drive connector chỉ có quyền sửa trên file do chính agent tạo và trả về `canEdit: false` với file do người khác tạo dù tài khoản có vai trò Content manager).*
- Nếu connector báo **không sửa được** (`canEdit: false` hoặc lỗi quyền ghi): **dừng ngay**, nêu rõ tên + ID file đích và tài khoản đang chạy, rồi đưa ra đúng **2 lựa chọn** cho người dùng (tuyệt đối **không âm thầm ghi sang file khác**):
  - **(a)** Chạy quy trình đó trên nền tảng có connector sửa được file (VD: Gemini Enterprise với `drive_data_connector`).
  - **(b)** Dùng skill `gimasys-setup` (hoặc xác nhận tạo mới) để copy mẫu tương ứng (VD: `template.signal_tracker`) vào thư mục đích (`folder.signal_tracker`) thành file mới do agent tạo (VD: `Signal Tracker – Live (từ YYYY-MM-DD)`) và cập nhật khóa tương ứng (VD: `file.signal_tracker_live`) trong Config sau khi người dùng xác nhận.

---

## 3. Lưu file ở đâu và như thế nào

Mọi chế độ và mọi bước A–D đều phải tuân thủ đúng bảng phân bổ thư mục và quy tắc đặt tên dưới đây (mọi ID thư mục và file mẫu đều đọc từ Config, không hard-code):

| Bước | Loại file | Thư mục (khóa Config) | Cách tạo | Tên file |
|---|---|---|---|---|
| A. Signal Tracker | Dòng tín hiệu mới | — (ghi vào file `file.signal_tracker_live`, tab `3. Signal Tracker`) | Thêm dòng, không tạo file | — |
| A. Signal Tracker | Snapshot cuối tháng | `folder.snapshots` | Copy file `file.signal_tracker_live` vào thứ Hai đầu tháng | `Signal Tracker – Snapshot YYYY-MM` |
| A. Signal Tracker | Tracker mới (khi đổi mẫu hoặc không ghi được file cũ) | `folder.signal_tracker` | Copy `template.signal_tracker`, chỉ khi người dùng xác nhận | `Signal Tracker – Live (từ YYYY-MM-DD)` |
| B. Bản tin Sales | Bản tin cho từng Sales | `folder.sales_digest` / thư mục con theo kỳ `W<tuần>-<năm>` | Copy `template.sales_digest`, điền `{{...}}` | `W49-2026 – Bản tin – <Tên Sales>` |
| B. Bản tin Sales | Bản tổng hợp cho Sales Manager | cùng thư mục kỳ | Copy `template.sales_digest` | `W49-2026 – Tổng hợp – <Khu vực> – <SBU>` |
| C. Content | Nháp blog | `folder.content_blog` | Tạo Doc mới | `YYYY-MM-DD Blog – <chủ đề>` |
| C. Content | Bài social | `folder.content_social` | Tạo Doc mới | `YYYY-MM-DD Social – <kênh> – <chủ đề>` |
| C. Campaign | Thư mục chương trình | `folder.campaign` | Tạo thư mục con | `YYYY-MM <tên campaign>` |
| C. Campaign | Brief | thư mục chương trình | Copy `template.campaign_brief` | `Brief – <tên campaign>` |
| C. Campaign | File data | thư mục chương trình | Copy `template.campaign_data` khi brief được duyệt | `Data – <tên campaign>` |
| C. Event | Thư mục chương trình | `folder.event` | Tạo thư mục con | `YYYY-MM <tên event>` |
| C. Event | Brief | thư mục chương trình | Copy `template.event_brief` | `Brief – <tên event>` |
| C. Event | File data / danh sách mời | thư mục chương trình | Copy `template.campaign_data` | `Data – <tên event>` |
| D. Leads & MQL | Sheet tổng hợp lead | `folder.leads` | Tạo 1 lần, chỉ đọc từ các file Data | `Lead tổng – MQL` |

### Quy tắc bắt buộc khi tạo và lưu file
- Luôn copy từ khóa mẫu (`template.*`) khi bảng trên có chỉ định file mẫu.
- Tuyệt đối không tạo file trực tiếp ở thư mục gốc của Shared Drive hoặc trong thư mục mẫu (`folder.templates`).
- Tuyệt đối không chỉnh sửa nội dung các file mẫu (`TEMPLATE – ...`) hoặc file nguồn tạo mẫu.
- Nếu trong thư mục đích đã có file trùng tên, **không ghi đè**: thêm hậu tố ` (2)`, ` (3)`…
- Sau khi tạo file hoặc thư mục mới, gắn link vừa tạo vào đúng nơi quy trình cần (VD: link thư mục chương trình điền vào `{{link_thu_muc}}` trong Brief; link bản tin / snapshot ghi vào `Nhật ký chạy`).

---

## 4. Thao tác Google Sheets/Docs tối thiểu (không cần đọc hướng dẫn Workspace khác)

Các skill Bước C chỉ dùng đúng tập thao tác tối thiểu dưới đây; **không cần nạp thêm bất kỳ hướng dẫn hay skill Google Workspace nào khác**.

- **Đọc Sheet có chọn lọc:** Dùng `get_values` trên **dải ô cụ thể** (VD `'3. Signal Tracker'!A3:AE3` hoặc từng cột cần thiết), tuyệt đối không đọc cả tab/sheet khi chỉ cần vài cột hoặc vài dòng.
- **Quy ước ô trống và cập nhật dòng:** Khi ghi Sheet, truyền JSON `null` để **bỏ qua** (giữ nguyên giá trị ô), không truyền `""` (vì `""` xóa sạch ô trong Sheets API). Khi cập nhật một dòng có sẵn, chỉ ghi đúng các ô thuộc dòng đó cần thay đổi.
- **Ghi nối tiếp 1 lần:** Ghi toàn bộ các dòng đề xuất mới của một lượt chạy bằng **1 lệnh `append` duy nhất**.
- **Định dạng ngày:** Ghi cột ngày (`Ngày cập nhật`, `Ngày phát hiện`) dưới dạng **giá trị ngày** hiển thị `dd/mm/yyyy` (không ghi dạng chữ).
- **Tạo Google Doc & copy template:** Tạo bản nháp mới trong thư mục đích bằng **1 lệnh `create_file`** duy nhất (MIME type Google Doc, nội dung dạng plain text hoặc HTML đơn giản có phân đoạn `<p>`). Sao chép các file mẫu (`template.*`) bằng **`copy_file`**.
- **Kiểm chứng sau khi ghi:** Sau mọi thao tác ghi/cập nhật Sheet, chỉ đọc kiểm chứng lại (`get_values`) **đúng dải ô vừa ghi 1 lần**.
