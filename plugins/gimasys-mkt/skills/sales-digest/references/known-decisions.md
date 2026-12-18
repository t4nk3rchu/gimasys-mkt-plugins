# Quyết định Marketing đã chốt — Bước B Sales Digest (`sales-digest`)

Nội dung quyết định (người duyệt, công cụ, quy ước, danh sách việc còn mở) là thông tin nội bộ nên **không lưu trong plugin công khai**.

- Đọc **mục J (Sales Digest)** của Playbook nội bộ qua khóa Config `doc.internal_playbook` (ID Google Doc). Đọc thêm mục A (nhân sự & quy trình duyệt) và mục E (công cụ, file & hệ thống) khi skill yêu cầu.
- Nếu khóa `doc.internal_playbook` thiếu hoặc Doc không đọc được: dừng và báo người dùng chạy `gimasys-setup --config` hoặc xin cấp quyền truy cập Doc. Không tự suy đoán quy tắc nội bộ.
