# Cấu trúc chuẩn Campaign Brief (`campaign`)

Khi tạo bản nháp `Brief – <tên campaign>` từ `template.campaign_brief` trong thư mục `YYYY-MM <tên campaign>`, AI ánh xạ và điền đầy đủ các mục dưới đây (giữ nguyên cấu trúc/placeholder `{{...}}` của template nếu có; điền link thư mục chương trình vào `{{link_thu_muc}}`).

> **Quy tắc ghi dữ liệu:** Tên Account, tên cá nhân và chi tiết tín hiệu nội bộ được phép ghi trong Brief nội bộ. Tuân thủ ràng buộc giải pháp ở mục B của Playbook nội bộ. Mọi nhận định suy luận chưa có dữ kiện trực tiếp từ nguồn phải mở đầu bằng `[Suy luận]`.

---

## Các mục bắt buộc trong `Brief – <tên campaign>`

1. **Thông tin định danh & Nguồn kích hoạt (Trigger):**
   - Tên chiến dịch · Kỳ/Tuần · SBU liên quan · Khu vực (`Miền Bắc` / `Miền Nam` / Toàn quốc) · Link thư mục chương trình (`{{link_thu_muc}}`).
   - **Trigger:** `ID tín hiệu` (từ Tab 3), `ID đề xuất` (từ Sheet `"Chủ đề nóng"`), tóm tắt sự kiện và **Link nguồn** kiểm chứng.

2. **Insight:**
   - Bài toán vận hành/công nghệ của Account hoặc nhóm ngành mục tiêu rút ra từ tín hiệu, và điểm chạm phù hợp với giải pháp Gimasys (danh sách SBU và giải pháp: mục B của Playbook nội bộ).

3. **Mục tiêu chiến dịch:**
   - Nêu 1 mục tiêu chính (VD: Tạo nhu cầu / Thu nhận MQL / Tăng tốc cơ hội đang mở trong pipeline) và đầu ra kỳ vọng.

4. **Account / Đối tượng mục tiêu (ABM Tier):**
   - Cấp độ ABM (`1:1`, `1:few` hoặc `1:many` / ICP rộng).
   - Danh sách Account mục tiêu (nếu `1:1` hoặc `1:few`) + quy mô/ngành nghề + nhóm chức danh trong Buying Committee cần tiếp cận.

5. **Thông điệp chủ đạo & 2–3 hướng tiếp cận (Hook Matrix):**
   - Thông điệp cốt lõi (1–2 câu nêu giá trị giải pháp).
   - Bảng ma trận **2–3 hướng tiếp cận**: `Hướng | Phân khúc | Động lực/Nỗi đau | Định dạng | Ý tưởng hình ảnh | Hook mở đầu & CTA`.

6. **Kênh & Định dạng triển khai:**
   - Chọn cụ thể từ: **Meta Ads** / **LinkedIn Ads** / **Email Marketing** (kèm định dạng như LinkedIn Document Ads, Thought Leader Ads, Lead Gen Form, hoặc Email gửi tài liệu từ thư mục tài liệu MKT, mục E của Playbook nội bộ).
   - Ghi rõ nếu có dùng tài liệu dẫn (ebook/whitepaper trong thư mục tài liệu MKT).
   - Lưu ý giới hạn công cụ email marketing hiện tại và không thiết lập luồng gửi tự động ở giai đoạn này (mục E, G của Playbook nội bộ).

7. **Landing Page & Form thu thập Lead:**
   - Triển khai trang đích (công cụ landing page: mục E của Playbook nội bộ).
   - Form đăng ký đổ dữ liệu về **file lead chung** (tên file: mục E, G của Playbook nội bộ), sau đó Marketing tách data về file riêng `Data – <tên campaign>` (file Data chỉ tạo sau khi Brief đạt trạng thái `Đã duyệt`).

8. **Lead Source & Campaign ID (CRM):**
   - **Lead Source:** *(Để trống nếu Marketing chưa chốt giá trị chuẩn)*.
   - **Campaign ID trên CRM:** điền/tạo hay ghi *"Không áp dụng theo quy ước MKT"* theo quy ước ở mục G của Playbook nội bộ.

9. **KPI & Ngưỡng dừng (Kill Rules):** *(Các con số cụ thể để trống cho Marketing điền)*
   - `CPL hòa vốn = ACV × Tỷ lệ chốt`: `[MKT điền]`
   - `CPL mục tiêu`: `[MKT điền]` · `CPC mục tiêu`: `[MKT điền]` · `Số MQL mục tiêu`: `[MKT điền]`
   - `Ngưỡng dừng nhóm mới`: Chi tiêu đạt **2–3× CPL mục tiêu** với **0 chuyển đổi**.
   - `Ngưỡng dừng duy trì (sau 7–14 ngày)`: CPL duy trì **1,5–2× CPL mục tiêu** (khi đã có mẫu thay thế).

10. **Ngân sách dự kiến:**
    - `[MKT điền tổng ngân sách và phân bổ theo kênh Meta / LinkedIn / Email]`.

11. **Lịch triển khai dự kiến:**
    - Mốc hoàn thiện tài liệu/landing page → Ngày dự kiến khởi chạy → Mốc rà soát ngưỡng dừng (7–14 ngày đầu) → Ngày kết thúc/đo lường.

12. **Người duyệt & Luồng phê duyệt:**
    - Người duyệt tự động theo `Khu vực` của Account (`Miền Nam` / `Miền Bắc`): xem mục A của Playbook nội bộ.
    - Luồng xử lý: người duyệt rà tính khả thi, chỉnh sửa nếu cần → trao đổi các bên liên quan (mục A) → chỉ khi chốt **`Đã duyệt`** mới sang bước tạo `Data – <tên campaign>` và triển khai.

13. **Rủi ro & Giả định:**
    - Liệt kê các giả định về đối tượng, match rate trên Meta, hoặc độ sẵn sàng tài liệu; mọi nhận định suy luận mở đầu bằng `[Suy luận]`.
