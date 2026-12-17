---
name: sales-digest
description: >-
  Chuẩn bị bản tin tín hiệu Signal Tracker hằng tuần cho từng Sales (PIC) và bản tổng
  hợp theo SBU × khu vực cho Sales Manager (Bước B — khung chờ duyệt). Kích hoạt khi
  người dùng yêu cầu "bản tin sales", "sales digest", "gửi tín hiệu cho sales", hoặc
  chuẩn bị tóm tắt account cho Sales từ Signal Tracker.
---

# Gimasys Sales Digest (`sales-digest`) — Bước B

**Trạng thái: khung — quy trình chi tiết chưa được duyệt**

## 1. Mục đích (theo đề bài MKT Automation)
Từ kết quả Signal Tracker (Bước A), chuẩn bị 2 loại bản tin định kỳ sáng thứ Hai (trước 08:00):
- **Bản tin cho từng Sales (PIC):** tóm tắt các Account được gán (tín hiệu mới, người liên quan, gợi ý mở đầu hoặc câu hỏi tiếp cận tùy trạng thái quan hệ).
- **Bản tổng hợp cho Sales Manager:** tổng hợp toàn bộ Account theo khu vực × SBU, gồm cả Account chưa có PIC để phân công, và lưu ý các tín hiệu Hot.

## 2. Kích hoạt
- Khi người dùng yêu cầu: *"tạo bản tin sales"*, *"sales digest"*, *"soạn tóm tắt tín hiệu cho Sales"*, hoặc gọi `/gimasys-mkt:sales-digest`.

## 3. Quy tắc Config-first & Nơi lưu file
Trước mọi thao tác Workspace, đọc [references/shared-rules.md](references/shared-rules.md) và mục J của Playbook nội bộ (khóa Config `doc.internal_playbook`; [references/known-decisions.md](references/known-decisions.md) chỉ là bản trỏ). Nếu thiếu connector hoặc khóa Config (kể cả `doc.internal_playbook`), dừng và hướng dẫn chạy **`gimasys-setup`**.

- **Đọc Config trước:** Nạp bảng `Cấu hình` từ link/ID Config (kiểm tra `file.signal_tracker_live`, `folder.sales_digest`, `template.sales_digest`, `doc.internal_playbook`).
- **Thư mục & mẫu sử dụng:**
  - Thư mục gốc bước B: `folder.sales_digest` → thư mục con theo kỳ `W<tuần>-<năm>`.
  - Mẫu: `template.sales_digest` (copy, không sửa mẫu gốc).
  - Bản tin từng Sales: `W<tuần>-<năm> – Bản tin – <Tên Sales>`.
  - Bản tổng hợp Sales Manager: `W<tuần>-<năm> – Tổng hợp – <Khu vực> – <SBU>`.

## 4. Hành vi an toàn khi được yêu cầu chạy
1. **Thông báo rõ trạng thái khung:** Nêu rõ quy trình chi tiết Bước B chưa được duyệt (còn thiếu email người nhận, danh sách đầy đủ Sales Manager theo SBU × khu vực, và cách xác định PIC/trạng thái quan hệ).
2. **Không tự động gửi hay phát hành:** Tuyệt đối **không tự gửi email**, **không gửi tin nhắn nhóm chat**, **không ghi lên CRM**.
3. **Đề xuất việc làm an toàn (sau HITL duyệt):**
   - Đọc `file.signal_tracker_live` (chỉ đọc) để tóm tắt tín hiệu mới theo account/SBU ra Markdown/Artifact cho người dùng kiểm tra; hoặc
   - Sau khi người dùng xác nhận tường minh (HITL) và kiểm tra `canEdit`, copy `template.sales_digest` tạo **bản nháp** vào `folder.sales_digest` / thư mục kỳ `W<tuần>-<năm>`.
