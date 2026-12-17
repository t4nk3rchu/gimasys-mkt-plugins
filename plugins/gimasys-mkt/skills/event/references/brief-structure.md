# Cấu trúc chuẩn Event Brief (`event`)

Khi tạo bản nháp `Brief – <tên event>` từ `template.event_brief` trong thư mục `YYYY-MM <tên event>`, AI ánh xạ và điền đầy đủ các mục dưới đây (giữ nguyên placeholder `{{...}}` của template nếu có; điền link thư mục chương trình vào `{{link_thu_muc}}`).

> **Quy tắc ghi dữ liệu:** Tên Account, tên cá nhân từ tín hiệu và chi tiết nội bộ được phép ghi trong Brief nội bộ. Với mục **Diễn giả đề xuất**, **chỉ ghi chức danh / vai trò chuyên môn đề xuất, tuyệt đối không tự bịa tên người**. Tuân thủ ràng buộc giải pháp ở mục B của Playbook nội bộ. Mọi nhận định suy luận phải mở đầu bằng `[Suy luận]`.

---

## Các mục bắt buộc trong `Brief – <tên event>`

1. **Thông tin định danh & Nguồn kích hoạt (Trigger):**
   - Tên sự kiện · Hình thức (`Webinar` / `Offline` — hội nghị chuyên đề, bàn tròn điều hành, hoặc tài trợ sự kiện lớn) · Kỳ/Tuần · SBU liên quan · Khu vực (`Miền Bắc` / `Miền Nam` / Toàn quốc) · Link thư mục chương trình (`{{link_thu_muc}}`).
   - **Trigger:** `ID tín hiệu` (từ Tab 3), `ID đề xuất` (từ Sheet `"Chủ đề nóng"`), tóm tắt sự kiện và **Link nguồn** kiểm chứng.

2. **Insight:**
   - Bài toán chung hoặc sáng kiến quy mô lớn rút ra từ tín hiệu (thường ở giai đoạn đầu của sáng kiến), lý do hình thức sự kiện giúp mở đối thoại hiệu quả với nhóm Account này.

3. **Mục tiêu sự kiện:**
   - Chốt 1 mục tiêu chính (tạo cuộc hẹn Sales 1:1 / thu thập MQL chất lượng / định vị năng lực SBU) và CTA bước tiếp theo cho người tham dự.

4. **Account / Đối tượng khách mời (ABM Tier):**
   - Phân nhóm ABM (`1:few` / `1:many`) hoặc nhóm ngành mục tiêu, danh sách Account ưu tiên (nếu có) và chức danh mục tiêu trong Buying Committee.

5. **Chủ đề & Lời mời (Topic & Invitation):**
   - Tên chủ đề dự kiến (đặt theo bài toán khách hàng, không đặt tên giới thiệu sản phẩm).
   - 3–5 giá trị cụ thể người tham dự nhận được + góc lời mời cho email/trang đăng ký.

6. **Diễn giả đề xuất:**
   - **Chỉ ghi chức danh / vai trò đề xuất** (VD: *Solution Architect phụ trách SBU liên quan*, *Đại diện đối tác hãng*, hoặc *Khách mời cấp Giám đốc CNTT ngành Ngân hàng*). **Không tự bịa tên người cụ thể**; để Marketing và SBU điền tên khi chốt nhân sự.

7. **Nguồn khách mời & Kênh thu hút:**
   - **Khách Gimasys đã có thông tin / khách chưa có thông tin:** nguồn khách mời, cách mời và kênh quảng cáo thu hút đăng ký theo mục H của Playbook nội bộ; trang đăng ký đổ về file lead chung (tên file: mục E, H).

8. **Kế hoạch Trước sự kiện (Before — ~2 tuần trước ngày G với Webinar / sớm hơn với Offline):**
   - Chuẩn bị landing page đăng ký, phân bổ nguồn khách mời (theo mục H của Playbook nội bộ), lịch gửi Email Invitation & Sales call.
   - Chuỗi nhắc lịch để giữ tỷ lệ tham dự (show-up rate): Calendar invite ngay khi đăng ký → Nhắc T-1 ngày → Nhắc T-1 giờ → Nhắc T-5 phút kèm link (với webinar) hoặc xác nhận địa điểm/lịch hẹn (với offline).
   - *(Nếu là tài trợ sự kiện lớn bên thứ ba: đính kèm bảng kiểm tra 4 bước thẩm định tài trợ trong `references/frameworks.md` — độ trùng ICP, chi phí/cuộc hẹn, quyền lợi side-event/diễn giả, danh sách opt-in).*

9. **Kịch bản Trong sự kiện (During):**
   - Khung thời lượng dự kiến: Mở đầu (giới thiệu bài toán + báo trước phần giải pháp) → Nội dung chuyên môn (3 luận điểm + thăm dò/tương tác) → Minh họa giải pháp/case → CTA bước tiếp theo → Hỏi đáp Q&A (kèm câu hỏi mồi).
   - Quy trình ghi hình/thu âm làm tư liệu và mẫu ghi nhận ngữ cảnh trao đổi với từng khách ngay tại sự kiện.

10. **Kế hoạch Sau sự kiện (After — cửa sổ vàng 24–48 giờ):**
    - Phân nhóm phản hồi trong **24–48 giờ**: Tham dự sâu/có câu hỏi → Sales liên hệ kèm ngữ cảnh; Tham dự rời sớm / vắng mặt → Gửi bản ghi hình/tài liệu.
    - Chốt quy trình chuyển MQL đủ điều kiện cho Sales, tách data từ file lead chung (mục E, H) về `Data – <tên event>` (chỉ tạo file Data sau khi Brief đạt `Đã duyệt`), và chuyển bản ghi hình/recap sang luồng `content`.

11. **Lead Source & Campaign ID (CRM):**
    - **Lead Source:** *(Để trống nếu Marketing chưa chốt quy ước)*.
    - **Campaign ID trên CRM:** tạo/điền hay ghi *"Không tạo trên CRM theo quy ước MKT"* theo quy ước ở mục H của Playbook nội bộ.

12. **KPI & Ngân sách dự kiến:** *(Các con số để trống cho Marketing điền)*
    - KPI: `Số lượt đăng ký mục tiêu`, `Tỷ lệ tham dự (Show-up rate) mục tiêu`, `Số cuộc hẹn Sales / MQL đạt chuẩn`, `Chi phí trên mỗi cuộc hẹn chất lượng`.
    - Ngân sách: `[MKT điền chi phí Ads / hậu cần / diễn giả / gói tài trợ nếu có]`.

13. **Lịch triển khai & Người duyệt:**
    - Mốc thời gian dự kiến (chuẩn bị → mở đăng ký → diễn ra → follow-up 48h).
    - **Người duyệt tự động theo `Khu vực` của Account** (`Miền Nam` / `Miền Bắc`; xem mục A của Playbook nội bộ) → đánh giá khả thi, trao đổi các bên liên quan → chỉ khi chốt **`Đã duyệt`** mới tạo `Data – <tên event>`.

14. **Rủi ro & Giả định:**
    - Các điểm cần lưu ý (tỷ lệ show-up, độ sẵn sàng diễn giả, tiến độ landing page); mọi nhận định suy luận mở đầu bằng `[Suy luận]`.
