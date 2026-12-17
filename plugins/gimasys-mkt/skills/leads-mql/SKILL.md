---
name: leads-mql
description: >-
  Kiểm tra dữ liệu Lead từ các file Data campaign/event và Sheet tổng hợp MQL, đối
  chiếu tiêu chí MQL cùng các trường bắt buộc trên CRM và quy tắc phân bổ SBU ×
  khu vực (Bước D — khung chờ duyệt). Kích hoạt khi người dùng yêu cầu "kiểm tra MQL",
  "lọc lead", "chuẩn bị import CRM", hoặc gọi skill leads-mql.
---

# Gimasys Leads & MQL (`leads-mql`) — Bước D

**Trạng thái: khung — quy trình chi tiết chưa được duyệt**

## 1. Mục đích (theo đề bài MKT Automation)
Gom và kiểm tra chất lượng dữ liệu Lead từ Sheet riêng từng campaign/event và Sheet tổng hợp `Lead tổng – MQL`, đối chiếu tiêu chí MQL (mục I của Playbook nội bộ) và chuẩn bị dữ liệu đủ trường bắt buộc để chuyển về đúng Sales Manager theo SBU × khu vực.

## 2. Kích hoạt
- Khi người dùng yêu cầu: *"kiểm tra lead MQL"*, *"rà soát trường CRM"*, *"tổng hợp MQL"*, hoặc gọi `/gimasys-mkt:leads-mql`.

## 3. Quy tắc Config-first & Nơi lưu file
Trước mọi thao tác Workspace, đọc [references/shared-rules.md](references/shared-rules.md) và mục I của Playbook nội bộ (khóa Config `doc.internal_playbook`; [references/known-decisions.md](references/known-decisions.md) chỉ là bản trỏ). Nếu thiếu connector hoặc khóa Config (kể cả `doc.internal_playbook`), dừng và hướng dẫn chạy **`gimasys-setup`**.

- **Đọc Config trước:** Nạp bảng `Cấu hình` từ link/ID Config (kiểm tra `folder.leads`, `folder.campaign`, `folder.event`, `template.campaign_data`, `doc.internal_playbook`).
- **Thư mục & file sử dụng:**
  - `folder.leads` → file `Lead tổng – MQL` (tạo 1 lần, chỉ đọc từ các file `Data – <tên campaign/event>` trong thư mục chương trình).

## 4. Hành vi an toàn khi được yêu cầu chạy
1. **Thông báo rõ trạng thái khung:** Nêu rõ quy trình chi tiết Bước D chưa được duyệt (các điểm còn mở cần Marketing chốt: xem mục I của Playbook nội bộ).
2. **Tuyệt đối không ghi lên CRM:** **Không bao giờ** tạo, cập nhật hoặc đẩy Lead lên CRM (và không gửi email qua công cụ email marketing); chi tiết công cụ: mục E, I của Playbook nội bộ.
3. **Đề xuất việc làm an toàn (sau HITL duyệt):**
   - Đọc Sheet Data / `Lead tổng – MQL` (chỉ đọc) để báo cáo các dòng thiếu trường bắt buộc trên CRM (danh sách trường: mục I của Playbook nội bộ), lọc trùng sơ bộ hoặc gợi ý phân bổ SBU × khu vực dưới dạng Markdown/Artifact cho Marketing tự kiểm tra trước khi nhập tay.
