# Plugin `gimasys-mkt` — Gimasys Marketing Automation

Bộ skill Marketing Automation cho Gimasys, chạy trên **Claude Cowork**, **Claude Code**, **Claude Chat** và **Antigravity**. Dùng Signal Tracker Connector **v4.1.0** (2-Tool Code Mode: `search_api` + `execute_code`).

> **Connector:** Plugin đã đóng gói sẵn [`.mcp.json`](.mcp.json) để tự động chạy **`gms-web-scraper`** ở chế độ local `--stdio` (lần chạy đầu tự tải binary từ GitHub Release về `~/.cache/gimasys-mkt/bin/`, không cần deploy Cloud Run hay thêm Custom Connector trên Claude.ai). Riêng các connector Google Workspace (Drive, Sheets, Docs, Gmail) vẫn bật trong Claude. Khi chạy lần đầu hoặc đổi nền tảng/tài khoản, dùng skill **`gimasys-setup`** để kiểm tra đủ connector và quyền ghi.

> **Playbook nội bộ:** Plugin này công khai nên chỉ chứa quy trình chung. Mọi thông tin nội bộ (nhân sự và quy trình duyệt, SBU, Tier, đối thủ, công cụ/file, quyết định Marketing) nằm trong một Google Doc riêng tư; skill đọc Doc đó lúc chạy qua khóa Config `doc.internal_playbook` (ID Google Doc). Thiếu khóa hoặc không có quyền đọc Doc thì skill dừng và hướng dẫn chạy `gimasys-setup --config` hoặc xin cấp quyền.

---

## 1. Danh sách skill

| Skill | Giai đoạn | Trạng thái | Chức năng chính |
| :--- | :--- | :--- | :--- |
| **`gimasys-setup`** | Thiết lập & kiểm tra | Hoạt động | Kiểm tra môi trường (connector, Config Sheet, khóa bắt buộc, quyền `canEdit`) dạng checklist `✅/❌`; `--setup` và `--config` hỏi từng câu, chờ duyệt trước khi ghi Drive/Sheet. |
| **`gimasys-signal-tracker`** | Bước A — Signal Tracker | Hoạt động | Quét tin tức, tuyển dụng, cào sâu qua connector v4.1.0; phân loại 6 nhóm tín hiệu; xuất bảng chuẩn 15 cột và ghi vào tab `Signal Tracker` của file report live. |
| **`gms-web-intelligence`** | Dùng chung | Hoạt động | Hướng dẫn chọn hàm `api.*` và viết script `execute_code` cho mọi nhu cầu tìm kiếm/cào web công khai. |
| **`sales-digest`** | Bước B — Bản tin Sales | Khung (chưa duyệt luồng) | Chuẩn bị bản tin Sales theo SBU × khu vực; chỉ soạn nháp, không tự gửi email/chat. |
| **`content`** | Bước C — Content | Hoạt động | Tự động kích hoạt theo ngữ cảnh / sau Signal Tracker hoặc gọi `/content` (`/gimasys-mkt:content`); Phase 1 đề xuất 3–5 chủ đề Blog/Social vào Sheet `"Chủ đề nóng"`, Phase 2 soạn nháp Google Docs (ẩn danh Account, chỉ tạo nháp, không tự đăng lên website/Facebook/LinkedIn). |
| **`campaign`** | Bước C — Campaign | Hoạt động | Tự động kích hoạt theo ngữ cảnh / sau Signal Tracker hoặc gọi `/campaign` (`/gimasys-mkt:campaign`); Phase 1 đề xuất tối đa 3 Digital Campaign (Meta Ads, LinkedIn Ads, Email, ABM) vào `"Chủ đề nóng"`, Phase 2 tạo thư mục, `Brief` và `Data` (sau `Đã duyệt`), không tự xuất bản/chạy quảng cáo. |
| **`event`** | Bước C — Event | Hoạt động | Tự động kích hoạt theo ngữ cảnh / sau Signal Tracker hoặc gọi `/event` (`/gimasys-mkt:event`); Phase 1 đề xuất tối đa 3 Webinar/Offline Event vào `"Chủ đề nóng"`, Phase 2 tạo thư mục, `Brief` và `Data` (sau `Đã duyệt`), không tự gửi mời/xuất bản. |
| **`leads-mql`** | Bước D — Leads & MQL | Khung (chưa duyệt luồng) | Đối chiếu tiêu chí MQL, các trường bắt buộc trên CRM, phân bổ SBU × khu vực; chỉ kiểm tra/nháp, không tự đẩy lên CRM. |

Các skill "Khung" (Bước B, Bước D) sẽ được viết đủ quy trình khi Marketing gửi workflow chi tiết. Các skill Bước C (`content`, `campaign`, `event`) hỗ trợ cả mô hình tự chọn theo tình huống và gọi trực tiếp bằng `/content`, `/campaign`, `/event`.

---

## Agent personas (Claude Code, Cowork & Claude Chat)

Trên **Claude Code**, **Cowork** và **Claude Chat**, plugin cung cấp sẵn 5 subagent trong `agents/` dưới dạng lớp bọc mỏng gọi lại đúng bộ skill chuẩn (skill vẫn là nguồn sự thật duy nhất):

| Persona | Model | Skill gọi lại | Khi nào dùng |
| :--- | :---: | :--- | :--- |
| **`signal-scout`** | `haiku` | `gimasys-mkt:gimasys-signal-tracker` | Cào/quét, xác minh và ghi tín hiệu mới vào Tab 2/3/4 của file Signal Tracker (Bước A). Cần truyền sẵn file báo cáo đích đã chốt. |
| **`event-planner`** | `sonnet` | `gimasys-mkt:event` | Đề xuất Webinar/Sự kiện Offline vào `"Chủ đề nóng"` (Phase 1) hoặc lập Event Brief và file Data (Phase 2). |
| **`campaign-planner`** | `sonnet` | `gimasys-mkt:campaign` | Đề xuất Digital Campaign (Ads/Email/ABM) vào `"Chủ đề nóng"` (Phase 1) hoặc lập Campaign Brief và file Data (Phase 2). |
| **`content-writer`** | `sonnet` | `gimasys-mkt:content` | Đề xuất chủ đề Blog/Social vào `"Chủ đề nóng"` (Phase 1) hoặc soạn nháp Google Docs ẩn danh Account (Phase 2). |
| **`qa-reviewer`** | `sonnet` | Skill của bước vừa chạy (`gimasys-signal-tracker` / `content` / `campaign` / `event`) | Kiểm tra QA độc lập sau khi các persona trên ghi kết quả mới; chỉ đọc Tracker/Config, đánh dấu `Cần chỉnh sửa` + ghi lý do vào `Ghi chú MKT` trên `"Chủ đề nóng"` nếu bản nháp/brief có lỗi chặn. |

- **Thứ tự chạy định kỳ Chủ nhật (20:00):** Phiên chính xác nhận file báo cáo đích từ Config (`file.signal_tracker_live`), sau đó gọi tuần tự: **`signal-scout` → `qa-reviewer` → `event-planner` → `campaign-planner` → `content-writer` → `qa-reviewer`**.
- **Lưu ý nền tảng khác:** **Claude Chat** gọi được các persona (đã kiểm thử); **Gemini Enterprise** không dùng persona mà tiếp tục chạy trực tiếp các skill trong `skills/`; **`gimasys-setup`** giữ nguyên dưới dạng skill (không tách persona) vì cần hỏi-đáp HITL trực tiếp với người dùng.
- **Hướng dẫn dành cho Marketing:**
  - [Hướng dẫn cài đặt plugin `gimasys-mkt`](../../docs/guides/huong-dan-cai-plugin-gimasys-mkt.md)
  - [Hướng dẫn chạy workflow từ Signal Tracker đến Content / Campaign / Event](../../docs/guides/huong-dan-workflow-tin-hieu-den-content.md)

---

## 2. Cài trên Claude Cowork / Claude Code

### Cách khuyên dùng: cài từ GitHub (tự cập nhật)
Repo public này là một marketplace (file `.claude-plugin/marketplace.json` ở gốc repo, tên marketplace `gimasys`).

```text
/plugin marketplace add t4nk3rchu/gimasys-mkt-plugins
/plugin install gimasys-mkt@gimasys
```

Bật tự cập nhật: `/plugin` → **Marketplaces** → `gimasys` → **Enable auto-update**. Sau đó mỗi lần mở Claude Code sẽ tự kéo bản mới từ nhánh `main`.

**Khi sửa plugin:** sửa trong `plugins/gimasys-mkt/`, **tăng `version` trong `.claude-plugin/plugin.json`** (ví dụ `0.1.0` → `0.1.1`), rồi merge vào `main`. Không tăng version thì máy đã cài có thể không nhận bản mới.

### Cách 1: Cài từ file `.plugin` (Cowork / Desktop)
1. Lấy file `plugins/dist/gimasys-mkt.plugin` (hoặc nén nội dung thư mục `plugins/gimasys-mkt/`).
2. Mở **Plugins** → **Install plugin from file** → chọn `gimasys-mkt.plugin`.
3. Plugin tự khởi động **`gms-web-scraper`** local qua Node (`server/launch.mjs`, lần đầu tự tải binary về cache). Đảm bảo đã bật các connector Google Workspace.
4. Kiểm tra môi trường lần đầu:
   ```text
   /gimasys-mkt:gimasys-setup
   ```
5. Chạy quét tín hiệu:
   ```text
   /gimasys-mkt:gimasys-signal-tracker <danh sách account>
   ```

### Cách 2: Claude Code
```bash
claude --plugin-dir ./plugins/gimasys-mkt
```
Lệnh dùng theo namespace plugin: `/gimasys-mkt:gimasys-setup`, `/gimasys-mkt:gimasys-signal-tracker`, `/gimasys-mkt:gms-web-intelligence`, …

---

## 3. Upload từng skill lẻ (Claude Chat / Gemini / Antigravity)

Mỗi thư mục `plugins/gimasys-mkt/skills/<tên-skill>/` là một gói skill độc lập (các skill có thư mục `references/` đã kèm sẵn `shared-rules.md`).

- **Claude Chat:** nén thư mục skill thành `.zip` (trong file nén có `SKILL.md` và `references/` nếu có) → **Customize → Skills → Upload skill**. Tối thiểu cài `gimasys-signal-tracker`; thêm `gimasys-setup` khi dùng Config/Shared Drive.
- **Antigravity:** đặt thư mục skill vào `.agents/skills/<tên-skill>/`.

Skill `gimasys-signal-tracker` và `gms-web-intelligence` trong plugin là bản sao nguyên văn của `docs/skills/<tên-skill>/SKILL.md`. Khi sửa skill, sửa ở `docs/skills/` rồi chép lại vào plugin.
