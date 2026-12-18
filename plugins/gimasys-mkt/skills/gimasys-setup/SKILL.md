---
name: gimasys-setup
description: >-
  Kiểm tra môi trường làm việc, thiết lập Shared Drive/Config (--setup) và xem hoặc
  cập nhật khóa cấu hình (--config) cho hệ thống Gimasys Marketing Automation. Sử dụng
  khi người dùng thiết lập lần đầu, nói "thiết lập", "kiểm tra môi trường", "--setup",
  "--config", hoặc khi bất kỳ skill nào khác trong plugin gimasys-mkt báo thiếu connector,
  thiếu khóa Config hay lỗi quyền ghi canEdit.
---

# Gimasys Setup & Environment Check (`gimasys-setup`)

Skill đầu mối để kiểm tra sẵn sàng môi trường và quản lý cấu hình **Config-first** cho toàn bộ hệ thống Gimasys Marketing Automation.

Trước khi thao tác với Config hoặc Drive/Sheets, đọc [references/shared-rules.md](references/shared-rules.md). Khi thực hiện luồng `--setup` hoặc `--config`, đọc thêm [references/setup-and-config.md](references/setup-and-config.md).

---

## 1. Kiểm tra môi trường (Chạy bắt buộc MỖI LẦN kích hoạt)

Vì Claude Chat, Cowork và Gemini không dùng hook kiểm tra nền tự động, luôn chạy kiểm tra 5 hạng mục dưới đây ngay khi `gimasys-setup` được gọi (dù người dùng hỏi thiết lập, kiểm tra môi trường, `--setup` hay `--config`):

1. **Signal Tracker MCP (local):** Kiểm tra trong phiên có tool `search_api` và `execute_code` (thuộc MCP local **`gms-web-scraper`** đóng gói sẵn trong plugin).
2. **Google Workspace Connector:** Kiểm tra có công cụ đọc/ghi Google Drive & Google Sheets (VD: `drive_data_connector` trên Gemini hoặc Google Drive/Sheets connector trên Claude).
3. **Đọc được Config Sheet:** Nếu đã có link/ID Config (do người dùng cung cấp; giá trị môi trường hiện tại ở mục E của Playbook nội bộ), đọc thử tab `Cấu hình`, rồi đọc thử Playbook nội bộ qua khóa `doc.internal_playbook`. Nếu người dùng chưa cung cấp, ghi nhận cần hỏi ở bước đầu.
4. **Đủ các khóa bắt buộc trong Config:** Kiểm tra các khóa không được rỗng: `shared_drive_id`, `folder.signal_tracker`, `folder.snapshots`, `folder.templates`, `template.signal_tracker`, `file.signal_tracker_live`, `period.format`, `doc.internal_playbook`.
5. **Quyền sửa (`canEdit`) trên file/thư mục đích:** Kiểm tra `canEdit` trên Config Sheet và `file.signal_tracker_live` (nếu có) cùng thư mục đích trong Shared Drive.

**Xuất kết quả ngay dạng checklist `✅ / ❌` kèm cách khắc phục cụ thể cho từng mục `❌`:**
- Thiếu Signal MCP (`search_api` / `execute_code`) → (1) Nếu đang ở tab **Chat** của Claude Desktop hoặc `claude.ai` trên trình duyệt: MCP local của plugin không chạy ở đây, chuyển sang **Cowork** hoặc tab **Code**. (2) Kiểm tra máy đã cài **Node.js (`v18+`)** (macOS: cài bản chính thức từ nodejs.org hoặc Homebrew; nếu cài qua nvm, Claude Desktop có thể không thấy lệnh `node`), rồi thoát hẳn và mở lại Claude Desktop. (3) Kiểm tra plugin `gimasys-mkt` bản `0.6.1` trở lên. Lần đầu chạy plugin tự tải binary về `~/.cache/gimasys-mkt/bin/`.
- `canEdit: false` dù tài khoản có quyền Content manager trên Shared Drive → connector Google Drive của Claude có thể đang được cấp quyền chỉ đọc: ngắt kết nối rồi kết nối lại connector Google Drive/Sheets và cấp đầy đủ quyền.
- Thiếu Google Workspace Connector → Bật Google Drive / Google Sheets connector và cấp quyền trên Shared Drive (`Content manager` trở lên).
- Không đọc được Config Sheet → Kiểm tra lại link/ID Config và quyền chia sẻ Shared Drive cho tài khoản đang chạy.
- Không đọc được Playbook nội bộ → Kiểm tra khóa `doc.internal_playbook` (ID Google Doc) và xin cấp quyền xem Doc cho tài khoản đang chạy.
- Thiếu khóa bắt buộc → Chạy `--setup` hoặc `--config` để bổ sung đúng tên khóa bị thiếu.
- `canEdit: false` trên file đích → Đưa đúng 2 lựa chọn (a) chạy trên nền tảng có quyền ghi, hoặc (b) xác nhận tạo bản sao mới do agent tạo và cập nhật Config (xem [references/shared-rules.md](references/shared-rules.md)).

Nếu người dùng chỉ yêu cầu `"kiểm tra môi trường"` và mọi mục đều `✅`, báo sẵn sàng và gợi ý chuyển sang bước tiếp theo (`gimasys-signal-tracker`).

---

## 2. Nguyên tắc vận hành HITL & Cổng cứng (`--setup` / `--config`)

Mọi thao tác thiết lập và thay đổi cấu hình phải chạy theo phong cách **brainstorm có kiểm soát**:

1. **Hỏi từng câu một:** Chỉ hỏi **1 câu hỏi/quyết định tại một thời điểm** (không dồn 5 câu hỏi một lượt).
2. **Luôn kèm đề xuất + lý do:** Khi hỏi người dùng chọn phương án (VD: chọn nguồn mẫu, tạo file live mới hay trỏ file cũ, đổi giá trị khóa Config), nêu rõ **Phương án đề xuất** và **lý do ngắn gọn** dựa trên kiểm tra thực tế (như `canEdit` hay trạng thái thư mục hiện có).
3. **Cổng cứng trước mọi lệnh ghi Drive/Sheet:** Tuyệt đối **không tạo thư mục, không copy template, không tạo file live, không ghi tab `Cấu hình` hay `Nhật ký cấu hình`** khi chưa nhận được sự đồng ý tường minh của người dùng (như `"đồng ý"`, `"có"`, `"duyệt"` hoặc xác nhận chọn phương án cụ thể) cho đúng thao tác sắp ghi.
4. **Ghi nhật ký đầy đủ:** Mọi thay đổi trong tab `Cấu hình` bắt buộc ghi thêm 1 dòng vào tab `Nhật ký cấu hình` (`Thời gian | Người thực hiện | Khóa | Cũ → Mới | Ghi chú`).

Thực hiện chi tiết từng bước của `--setup` (idempotent) và `--config` theo [references/setup-and-config.md](references/setup-and-config.md).

---

## 3. Chuyển tiếp sang bước tiếp theo

Sau khi môi trường đạt `✅` và Config đã sẵn sàng, báo tóm tắt các link chính (Config Sheet, `file.signal_tracker_live`, `template.signal_tracker`) và hướng dẫn người dùng chạy bước A bằng skill `gimasys-signal-tracker`:
- Chạy quét: `/gimasys-mkt:gimasys-signal-tracker <danh sách account>` (để trống thì dùng danh sách mặc định của skill), kèm link file report live lấy từ khóa `file.signal_tracker_live`.
- Chạy định kỳ: tạo Scheduled Task với cùng câu lệnh trên.
