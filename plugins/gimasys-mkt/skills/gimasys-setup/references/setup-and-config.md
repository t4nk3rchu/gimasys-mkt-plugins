# Chi tiết chế độ `--setup` và `--config`

Áp dụng nguyên tắc **HITL (Human-in-the-Loop) — hỏi từng câu một, có đề xuất kèm lý do, và CỔNG CỨNG trước mọi thao tác ghi Drive/Sheet**.

---

## 1. Chế độ `--setup` (idempotent, chạy lại an toàn)

Thực hiện tuần tự từng bước; dừng hỏi và chờ xác nhận tường minh trước mọi thao tác tạo/sửa trên Drive hoặc Sheet:

1. **Nhận đầu vào:**
   - Hỏi (nếu người dùng chưa cung cấp) link/ID file Config hiện có, **hoặc** link/ID Shared Drive và file **nguồn mẫu** (ví dụ cụ thể của môi trường hiện tại: mục E của Playbook nội bộ).
   - Nếu đã có Config, đọc toàn bộ tab `Cấu hình` trước để xác định những thành phần đã tồn tại.
2. **Kiểm tra Shared Drive:**
   - Xác nhận Shared Drive tồn tại và tài khoản hiện tại truy cập được (không tự tạo Shared Drive vì cần Workspace admin).
3. **Xác nhận nguồn mẫu (`template.signal_tracker.source`):**
   - Đọc danh sách tab và tiêu đề dòng 3 của file nguồn mẫu.
   - Trình bày cho người dùng, nêu đề xuất + lý do, và **chờ xác nhận** trước khi dùng. Tuyệt đối không sửa hay xóa file nguồn mẫu.
4. **Tạo thư mục còn thiếu (HITL trước khi tạo):**
   - Kiểm tra cây thư mục chuẩn theo các khóa `folder.*` (tên thư mục cụ thể và thứ tự: mục E của Playbook nội bộ): `folder.config`; `folder.signal_tracker` + thư mục con `folder.snapshots`; `folder.sales_digest`; `folder.content` + thư mục con `folder.content_blog`, `folder.content_social`; `folder.campaign`; `folder.event`; `folder.leads`; `folder.templates`.
   - Thư mục đã có giữ nguyên và báo `"đã có"`. Với danh sách thư mục cần tạo mới, trình bày rõ tên + thư mục cha + đề xuất, chờ người dùng đồng ý mới tạo.
5. **Tạo mẫu (`template.signal_tracker`):**
   - Nếu chưa có mẫu Signal Tracker (`template.signal_tracker`) trong `folder.templates` (hoặc nguồn mẫu thay đổi): xin xác nhận người dùng trước khi copy file nguồn mẫu vào `folder.templates` với tên mẫu chuẩn (mục E của Playbook nội bộ), xóa sạch các dòng dữ liệu mẫu và giữ nguyên tiêu đề, công thức, `5. Legend & Scoring` (tuân thủ quy tắc lưu file trong `references/shared-rules.md`; giữ nguyên các template Doc/Sheet khác có `{{placeholder}}`).
6. **Xác định file live (`file.signal_tracker_live`):**
   - Nếu khóa `file.signal_tracker_live` đang trống hoặc người dùng muốn đổi, hỏi **1 câu** chọn giữa:
     - **(a)** Copy `template.signal_tracker` thành `Signal Tracker – Live (từ YYYY-MM-DD)` trong `folder.signal_tracker` *(khuyên dùng khi chạy trên Claude Drive connector để agent có quyền `canEdit`)*.
     - **(b)** Trỏ tới file Signal Tracker live hiện có (kiểm tra `canEdit` theo `references/shared-rules.md`).
7. **Ghi Config & Nhật ký (`Nhật ký cấu hình`):**
   - Hiển thị toàn bộ các khóa dự kiến tạo mới/cập nhật (`Khóa | Cũ → Mới`), chờ người dùng xác nhận đồng ý ("có" / "duyệt"), kiểm tra `canEdit` trên Config Sheet, rồi mới tạo (nếu chưa có trong `folder.config`) hoặc cập nhật tab `Cấu hình` và ghi đầy đủ vào tab `Nhật ký cấu hình`.
7b. **Playbook nội bộ (`doc.internal_playbook`):**
   - Nếu khóa trống, hỏi **1 câu** xin link/ID Google Doc Playbook nội bộ (không tự tạo Doc mới), đọc thử để xác nhận tài khoản đang chạy có quyền xem, rồi ghi khóa cùng các khóa ở bước 7 sau khi người dùng đồng ý.
8. **Báo cáo tổng kết & chuyển bước:**
   - Xuất link tới Config Sheet, `file.signal_tracker_live`, `template.signal_tracker`, các thư mục chính.
   - Đưa đúng câu lệnh Scheduled Task để dán dùng ngay:
     `Chạy /gimasys-mkt:gimasys-signal-tracker, ghi kết quả vào file report live: <link file.signal_tracker_live>`
   - Gợi ý bước tiếp theo: chạy thử `gimasys-signal-tracker` một lần và kiểm tra kết quả trước khi bật lịch hằng tuần.

---

## 2. Chế độ `--config` (xem & cập nhật khóa Config)

1. Nhận link/ID Config và đọc toàn bộ tab `Cấu hình` theo `references/shared-rules.md`.
2. Hiển thị toàn bộ danh sách khóa hiện tại (`Khóa | Giá trị | Mô tả`) và kiểm tra các khóa bắt buộc tối thiểu: `shared_drive_id`, `folder.signal_tracker`, `folder.snapshots`, `folder.templates`, `template.signal_tracker`, `file.signal_tracker_live`, `connector.signal`, `period.format`, `doc.internal_playbook`. Khóa nào thiếu thì báo đúng tên và đề nghị bổ sung.
3. Khi người dùng muốn đổi một hoặc nhiều khóa (VD: đổi `file.signal_tracker_live` hoặc `template.signal_tracker.source` sang file báo cáo khác):
   - Hỏi xác nhận từng thay đổi một (hoặc xác nhận rõ bảng `Khóa | Giá trị cũ → Giá trị mới`), kèm đề xuất & lý do nếu cần chọn giữa các phương án.
   - **Cổng cứng:** Chờ người dùng xác nhận rõ ràng mới ghi.
   - Kiểm tra quyền sửa (`canEdit`) trên Config Sheet theo `references/shared-rules.md`.
   - Cập nhật tab `Cấu hình` và ghi 1 dòng cho mỗi khóa đã đổi vào tab `Nhật ký cấu hình` (`Thời gian | Người thực hiện | Khóa | Cũ → Mới | Ghi chú`).
4. Khi hoàn tất, tóm tắt thay đổi và trỏ sang skill tiếp theo (`gimasys-signal-tracker`) để chạy kiểm tra nếu cần.
