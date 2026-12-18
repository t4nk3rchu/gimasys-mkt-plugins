---
name: gimasys-signal-tracker
description: >-
  Skill chuẩn hóa quy trình quét, lọc, xác minh và phân tích tín hiệu thị trường theo hướng
  account-centric cho Gimasys Marketing, ghi kết quả vào Tab 2/3/4 của file báo cáo
  Signal Tracker qua Signal Tracker Connector v4.1.0 (2-Tool Code Mode). Khi prompt chưa nêu
  file báo cáo đích, bắt buộc dừng lại hỏi người dùng để chốt file trước khi quét.
---

## Điều phối (đọc trước tiên)
- **(a) Giao cho subagent (Claude Code / phiên có subagent):** Nếu phiên này có subagent/agent type tên **`gimasys-mkt:signal-scout`** VÀ bạn không phải chính subagent đó, **trước khi giao việc phiên chính vẫn phải làm Bước 0 (hỏi và chốt file báo cáo đích)** rồi mới giao toàn bộ việc cho subagent đó bằng tool `Agent`/`Task` (không tự chạy các bước bên dưới; **không giao việc khi chưa chốt file**). Truyền trong prompt: Config Sheet ID/link, file báo cáo đích đã chốt, yêu cầu gốc của người dùng, pha/chế độ cần chạy (quét định kỳ hay bổ sung, bật/tắt chế độ chủ động), và mọi lựa chọn người dùng đã chốt. Sau đó trình bày lại báo cáo subagent trả về.
  Sau khi subagent trả về và có ghi mới, giao tiếp `gimasys-mkt:qa-reviewer` kiểm tra những gì vừa ghi (truyền Config Sheet ID và danh sách dòng/link vừa tạo), rồi trình bày cả hai báo cáo.
- **(b) Chạy trực tiếp:** Nếu bạn chính là subagent đó, hoặc phiên không có subagent (VD **Gemini Enterprise**), bỏ qua mục này và chạy skill như bình thường.

# Gimasys Account Signal Tracker (`/track-signal`)

Quy trình tự động quét tín hiệu thị trường của các Account mục tiêu (ngân hàng và doanh nghiệp), đánh giá mức độ tiềm năng đối với Gimasys, đề xuất hành động cho Sales và Marketing, và ghi kết quả vào file báo cáo (**Tab 2 – Account Master**, **Tab 3 – Signal Tracker**, **Tab 4 – Buying Committee**, cộng ô `"Cập nhật lần cuối"` trên **Tab 1 – Dashboard**).

Kết nối qua MCP local **`gms-web-scraper`** đóng gói sẵn trong plugin (`v4.2.0` — 2-Tool Code Mode: `search_api` + `execute_code`).

---

## Bước 0 – Chốt file báo cáo đích (BẮT BUỘC, làm trước mọi việc khác)

Quy tắc này áp dụng trong **mọi môi trường** (Claude, Gemini Enterprise, Antigravity — dù **có hay không có** Google Sheets / Workspace connector). **Không có câu trả lời = không chạy.**

- **Nếu prompt chưa có link, ID hoặc tên file báo cáo đích:**
  - **DỪNG NGAY**, hỏi người dùng **đúng 1 câu** để chốt file báo cáo và chờ trả lời. Tuyệt đối **không gọi `execute_code`, `search_api`, hoặc đọc/ghi bất kỳ Google Sheet nào** trước khi nhận được câu trả lời (ngoại lệ duy nhất: được đọc tab `Cấu hình` của file Config và Playbook nội bộ qua khóa `doc.internal_playbook` để lấy đề xuất bên dưới).
  - Nếu đọc được file Config (tab `Cấu hình`; link/ID do người dùng cung cấp, tên và ID môi trường hiện tại ghi ở mục E của Playbook nội bộ), đưa giá trị khóa `file.signal_tracker_live` làm **đề xuất mặc định** để người dùng xác nhận hoặc thay thế.
  - Nếu **không có** Google Sheets / Workspace connector: **vẫn phải hỏi** đúng 1 câu như trên, đưa ra 2 lựa chọn để người dùng quyết định: **(1)** cung cấp link/tên file báo cáo (dùng khi có connector) hoặc **(2)** xác nhận xuất bảng kết quả Tab 3 trực tiếp trong khung chat để copy-paste.
- **Ngoại lệ duy nhất — Chế độ chạy theo lịch (Scheduled Task, không có người trả lời):** prompt lịch bắt buộc phải ghi sẵn link/ID file báo cáo; nếu thiếu thì **dừng ngay và báo rõ đang thiếu thông tin file báo cáo**, tuyệt đối không tự chọn file.
- **Nếu file được nêu trong prompt khác với giá trị trong Config:** hiển thị `file.signal_tracker_live: <cũ> → <mới>` và chờ người dùng đồng ý rõ ràng, rồi mới cập nhật tab `Cấu hình` và ghi 1 dòng vào tab `Nhật ký cấu hình` (`Thời gian | Người thực hiện | Khóa | Cũ → Mới | Ghi chú`). Không ghi Config khi chưa được đồng ý.

---

## 1. Bối cảnh, Phạm vi SBU & Tiêu chí Tier

> **Playbook nội bộ (bắt buộc, đọc trước khi quét):** Khóa Config `doc.internal_playbook` chứa ID Google Doc của Playbook nội bộ (nhân sự, SBU, Tier, đối thủ, công cụ/file, quyết định Marketing). Sau khi đọc tab `Cấu hình`, đọc Doc đó (chỉ các mục skill này nêu tên: **B, C, D**; mục **K** chỉ để tham chiếu ví dụ). Nếu khóa thiếu hoặc Doc không đọc được: **dừng ngay**, báo người dùng chạy `gimasys-setup --config` để bổ sung khóa hoặc xin cấp quyền truy cập Doc. **Tuyệt đối không tự đoán quy tắc nội bộ.** Trong chế độ chạy theo lịch (không có người trả lời), dừng và báo rõ đang thiếu `doc.internal_playbook` hoặc quyền đọc Doc.

### 1.1. Phạm vi SBU (dùng để đánh giá tác động)
Danh sách SBU hợp lệ, giải pháp thuộc từng SBU, cách xử lý Account/tín hiệu phù hợp nhiều SBU và các giải pháp không được đề xuất: đọc **mục B** của Playbook nội bộ (`doc.internal_playbook`). Giá trị cột `SBU liên quan` phải khớp danh sách thả xuống của Tab 3.

### 1.2. Tiêu chí chấm Tier (áp dụng cho ngân hàng và doanh nghiệp)
Tiêu chí và ngưỡng chấm Tier (các bậc `Tier 1`, `Tier 2`, `Tier 3`): đọc **mục C** của Playbook nội bộ (`doc.internal_playbook`). Tên bậc Tier hợp lệ lấy từ Tab 5 (`Legend & Scoring`).

### 1.3. Đối thủ cạnh tranh (`competitor_stacks` — chỉ để tham chiếu nhận diện)
Chỉ ghi vào cột đối thủ khi **nguồn nêu rõ tên đối thủ** (tuyệt đối không suy đoán). Danh sách đối thủ để nhận diện theo nhóm giải pháp: đọc **mục D** của Playbook nội bộ (`doc.internal_playbook`).

---

## 2. Đầu vào & Lịch chạy

- **Danh sách Account cần quét:**
  - **Mặc định:** toàn bộ Account đang có trong **Tab 2 (`Account Master`)** của file báo cáo.
  - **Chạy đột xuất:** Marketing có thể chỉ định danh sách Account cụ thể (VD `/track-signal <tên account>`).
  - Nếu Account được Marketing chỉ định **chưa có trong Tab 2**, AI ghi Account đó vào hàng trống tiếp theo của Tab 2 theo quy tắc mục 5.1 **trước khi quét**. Account do Marketing chỉ định **không cần** ghi chú `"chờ duyệt"` và **không tính** vào giới hạn 5 Account đề xuất mỗi lần chạy.
- **Chế độ chủ động (Proactive mode):** mặc định **tắt** ở lần chạy định kỳ, chỉ bật khi Marketing yêu cầu rõ. Khi bật, AI được phép đề xuất tối đa **5 Account mới** mỗi lần chạy theo quy tắc ở Bước 5.
- **Danh mục giá trị chuẩn:** lấy trực tiếp từ **Tab 5 (`Legend & Scoring`)** và danh sách thả xuống (**data validation**) của file. AI chỉ được chọn giá trị có trong danh mục, tuyệt đối không tự tạo giá trị mới.
- **Lịch chạy:**
  - **Định kỳ:** **20:00 Chủ nhật hằng tuần** (giờ Việt Nam, `Asia/Ho_Chi_Minh`), để dữ liệu sẵn sàng trước sáng thứ Hai.
  - **Đột xuất:** khi Marketing gửi yêu cầu cập nhật, có thể kèm danh sách Account và yêu cầu bật chế độ chủ động.

### 2.1. File báo cáo đích và nhận diện các tab
- **File báo cáo đích:** Thực hiện bắt buộc theo **Bước 0** trước khi chạy bất kỳ bước nào tiếp theo.
- **Nhận diện tự động 5 tab (không hỏi lại người dùng trừ khi nhập nhằng):**
  - Liệt kê toàn bộ các tab của file và tự nhận diện theo tiền tố số / tên tab:
    - **Tab 1 (`Dashboard`)** — chỉ đọc, trừ ô duy nhất `"Cập nhật lần cuối"`.
    - **Tab 2 (`Account Master`)**, VD: `"2. Account Master"`.
    - **Tab 3 (`Signal Tracker`)**, VD: `"3. Signal Tracker"`.
    - **Tab 4 (`Buying Committee`)**, VD: `"4. Buying Committee"`.
    - **Tab 5 (`Legend & Scoring`)**, VD: `"5. Legend & Scoring"` — chỉ đọc.
  - Chỉ hỏi lại người dùng nếu có tab **không thể khớp rõ ràng và duy nhất** (trong chế độ chạy theo lịch thì dừng ngay và báo rõ tab nào không khớp được).

---

## 3. Nguyên tắc bắt buộc (9 nguyên tắc)

1. **Không bịa thông tin.** Mọi dữ kiện ghi vào file phải có trong nguồn và có link kiểm chứng được. Không suy đoán tên người, chức danh, số liệu, giá trị cơ hội, đối thủ hay thời hạn. Nhận định của AI chỉ được ghi ở cột `"3. Đây có thể là sáng kiến/vấn đề gì?"` và phải mở đầu bằng `"[Suy luận]"`.
2. **Khung thời gian (tính theo ngày đăng của nguồn, lùi lại từ ngày chạy):**
   - **Account đang theo dõi** (đã có ít nhất 1 dòng ở Tab 3, kể cả dòng `"Không có tín hiệu mới"`): quét từ `Ngày phát hiện` mới nhất của Account đó ở Tab 3, **lùi thêm 2 ngày** để bắt các bài đăng muộn (thường khoảng 9 ngày). **Không mở rộng khung thời gian.**
   - **Account mới** (chưa có dòng nào ở Tab 3): quét **14 ngày** gần nhất; nếu **không có tin** thì mở rộng lên **28 ngày**. Sau lần quét đầu tiên, Account được tính là đang theo dõi.
   - Nếu không có tin trong khung thời gian tương ứng thì ghi 1 dòng `"Không có tín hiệu mới"` (xem mục 5.2).
3. **Phân loại nguồn:**
   - **Nguồn chính thống:** website của doanh nghiệp, thông cáo báo chí, trang thông tin của Chính phủ và cơ quan quản lý (`NHNN`, Bộ, Sở…), báo chí lớn (VnExpress, Dân Trí, Báo Chính phủ, Thời báo Ngân hàng, VnEconomy, CafeF, The Leader, VIR…), tin tuyển dụng trên website doanh nghiệp hoặc các trang tuyển dụng lớn, thông báo mời thầu.
   - **Nguồn mạng xã hội:** Facebook, LinkedIn và các nền tảng tương tự.
   - Thông tin **chỉ có trên mạng xã hội**, không đối chiếu được với bất kỳ nguồn chính thống nào, được coi là **Tin đồn**.
4. **Xác minh đúng Account.** Tên Account phải xuất hiện trong **toàn văn** bài viết, không chỉ ở phần đầu trang. Bộ kiểm tra trong sandbox phải kiểm tra toàn văn markdown, không chỉ đoạn mở đầu.
5. **Không trùng lặp.** Đối chiếu với toàn bộ lịch sử Tab 3. Một sự kiện đã ghi ở kỳ trước thì không ghi lại. Chỉ tạo dòng mới khi sự kiện có **diễn biến mới** rõ rệt (VD từ `"Kế hoạch công bố"` chuyển sang `"RFP/Đấu thầu"`). Khi đó, cột `"Ghi chú thêm"` phải tham chiếu ID của dòng cũ.
6. **Chỉ thêm, không sửa lịch sử.** AI chỉ ghi tín hiệu mới vào hàng trống tiếp theo ở Tab 3. Không sửa, không xóa và không sắp xếp lại các dòng đã có.
7. **Không ghi vào ô có công thức.** Trước khi ghi, AI đọc **công thức** của từng cột (đọc formula, không đọc giá trị hiển thị). Cột nào có công thức (`Auto`) thì không ghi. Công thức các cột tự động đã điền sẵn tới cuối tab (Tab 2 đến dòng 1000, Tab 3 đến dòng 994), nên AI chỉ ghi giá trị vào các cột AI. Khi phải thêm hàng mới ở cuối tab, AI sao chép công thức, định dạng và danh sách thả xuống từ hàng phía trên xuống.
8. **Không ghi vào cột do Marketing quản lý (`MKT`)** (liệt kê ở mục 5), kể cả khi cột đó không có công thức.
9. **Ngôn ngữ.** Toàn bộ nội dung viết bằng **tiếng Việt**, văn phong chuyên nghiệp, ngắn gọn, dễ hiểu. Tiếng Anh chỉ dùng cho thuật ngữ chuyên ngành hoặc tên sản phẩm (`CRM`, `Data Cloud`, `RFP`, `PoC`, `Open API`, `GenAI`…). Không viết câu trộn Anh – Việt. Chỉ được dùng các viết tắt sau: `KH`, `DN`, `DNNVV`, `TGĐ`, `HĐQT`, `CNTT`, `MKT`, `NHNN`.

---

## 4. Quy trình thực hiện (7 bước + Code Mode Connector)

> **Quy tắc gọi Connector (`v4.1.0` — 2-Tool Code Mode):**
> - Remote MCP expose đúng **2 tools**: `search_api` (tra cứu schema `api.*`) và `execute_code` (chạy JavaScript ES2020 đồng bộ trong Deno sandbox).
> - Mỗi lượt `execute_code` chỉ được gọi tối đa **`30` lời gọi `api.*`**, kết quả JSON trả về **`< 100 KB`** (giới hạn thực thi sandbox: timeout `90s`, RAM `64 MB`). Nếu danh sách Account từ Tab 2 nhiều, **chia nhỏ thành nhiều batch** (mỗi batch 3–4 Account) qua nhiều lượt `execute_code`.
> - Tuyệt đối **không truyền `news.google.com`** vào bất kỳ hàm `api.*` nào.
> - **Trang LinkedIn / Facebook không cào trực tiếp** bằng `api.scrapeUrl` / `api.scrapeUrls` (chỉ đọc thông tin qua kết quả tìm kiếm `api.search` / `api.trackJobs`).

### Bước 1 – Đọc hiện trạng file
Chỉ bắt đầu khi đã chốt file ở **Bước 0**.
- Đọc **Tab 2 (`Account Master`)** để lấy danh sách Account (`accounts`), `Tier`, `Khu vực` và `SBU liên quan chính`. Nếu Account được Marketing chỉ định chưa có trong Tab 2, ghi Account đó vào hàng trống tiếp theo của Tab 2 theo quy tắc mục 5.1 trước khi quét.
- Đọc **Tab 3 (`Signal Tracker`)** để lấy toàn bộ tín hiệu đã ghi (phục vụ chống trùng lặp), `ID` lớn nhất và ngày `"Ngày phát hiện"` gần nhất của từng Account. Tính khung thời gian `days_back` cho từng Account:
  - Account đang theo dõi: `days_back = (ngày_chạy - ngày_phát_hiện_gần_nhất) + 2` (không mở rộng).
  - Account mới: `days_back = 14`, cho phép mở rộng lên `28` nếu không có tin.
- Đọc **Tab 4 (`Buying Committee`)** để lấy danh sách người đã có (theo cặp `Account` + `Họ tên`).
- Đọc **Tab 5 (`Legend & Scoring`)**, công thức (`formula`) và danh sách thả xuống (`data validation`) của từng cột trên Tab 2, Tab 3, Tab 4 để xác định cột AI được ghi và tập giá trị hợp lệ.

### Bước 2 – Quét nguồn theo từng Account (qua `execute_code`)
Tìm theo **tên viết tắt** và **tên đầy đủ** của từng Account, kết hợp với **7 nhóm từ khóa**:
1. *Chiến lược:* kế hoạch, chiến lược, chuyển đổi số.
2. *Tổ chức, nhân sự:* bổ nhiệm, thành lập khối hoặc công ty mới.
3. *Công nghệ, hạ tầng:* triển khai hệ thống, dữ liệu, AI, core banking, ERP, CRM, cloud.
4. *Tài chính:* kết quả kinh doanh, phát hành, huy động vốn.
5. *Pháp lý:* quy định, thông tư liên quan.
6. *Đối tác:* ký kết, hợp tác, chọn nhà cung cấp.
7. *Mua sắm và tuyển dụng:* mời thầu, tuyển dụng vị trí CNTT, dữ liệu, AI, ERP, CRM.

**Thứ tự ưu tiên nguồn:** website và thông cáo của Account → thông báo mời thầu → nguồn Chính phủ → báo chí lớn → tin tuyển dụng → mạng xã hội.

**Lưu ý kỹ thuật khi gọi Connector v4.1.0:**
- `api.searchNews` mặc định chỉ quét 6 domain (`cafef.vn`, `vneconomy.vn`, `vietnamnet.vn`, `baodautu.vn`, `thoibaonganhang.vn`, `sbv.gov.vn`), cắt tối đa 6 từ khóa đầu trong `keywords`, và mặc định `fallback_days_back = 30`. Vì vậy:
  - Với **Account đang theo dõi**, bắt buộc truyền `fallback_days_back: null` để **không tự động mở rộng** khung thời gian.
  - Với **Account mới**, truyền `days_back: 14, fallback_days_back: 28, min_results_before_expand: 1` (chỉ mở rộng lên 28 ngày khi khung 14 ngày có `0` kết quả).
- Các nguồn ngoài 6 domain mặc định (VnExpress, Dân Trí, Báo Chính phủ, The Leader, VIR, cổng mời thầu, website chính thức của Account, trang tuyển dụng Việt Nam, kết quả tìm kiếm mạng xã hội) đi qua **`api.search({ query, limit })`** (SearXNG) hoặc truyền `allowed_domains` riêng cho `api.searchNews` / `api.crawlFeed`.
- `api.searchNews` tự loại bỏ ở phía connector các kết quả mà `title`/`snippet`/`url` không nhắc tới tên Account, nên các bài chỉ nhắc Account trong phần thân bài viết sẽ được phát hiện qua `api.search`, không qua `api.searchNews`.
- Cào toàn văn bằng `api.scrapeUrls` (tối đa 15 URL/lượt) hoặc `api.scrapeUrl` với `max_chars` lớn (VD `25000`, tối đa `40000`) và **kiểm tra tên viết tắt/tên đầy đủ trong toàn văn ngay trong sandbox**, chỉ trả về kết quả xác minh cùng đoạn trích gọn (~`1500` ký tự quanh vị trí khớp đầu tiên) để tổng JSON luôn `< 100 KB`.

```js
// Mỗi Account dùng 4 lời gọi api.* + 1 lần api.scrapeUrls ở cuối batch (4*N + 1 <= 30 => tối đa 7 Account/batch;
// khuyến nghị 3-4 Account mỗi lượt execute_code vì timeout 90s và tối đa 15 URL cào/batch).
const accounts = [
  // Nạp động từ Tab 2 & Tab 3 trước khi gọi execute_code:
  // { name: "<Tên Account A>", aliases: ["<Tên đầy đủ A>"], is_new: false, days_back: 9, website_domain: "<tên-miền-a>" },
  // { name: "<Tên Account B>", aliases: ["<Tên đầy đủ B>"], is_new: true, days_back: 14, website_domain: "<tên-miền-b>" }
];

const kwNews = ["chuyển đổi số", "AI", "cloud", "CRM", "ERP", "mời thầu"];
const kwSearch = '"chuyển đổi số" OR "AI" OR "cloud" OR "ERP" OR "CRM" OR "mời thầu" OR "bổ nhiệm" OR "hợp tác"';
const extraDomains = "site:vnexpress.net OR site:dantri.com.vn OR site:baochinhphu.vn OR site:theleader.vn OR site:vir.com.vn OR site:muasamcong.mpi.gov.vn";

const perAccount = [];
const urlToAccount = {};
const urlsToScrape = [];

for (const acc of accounts) {
  const news = api.searchNews({
    account_name: acc.name,
    keywords: kwNews,
    days_back: acc.days_back,
    fallback_days_back: acc.is_new ? 28 : null,
    min_results_before_expand: 1,
    deep_scrape: false
  });

  // Quét tuyển dụng tech trên LinkedIn (site:linkedin.com/jobs; chỉ dùng 4 target_roles đầu)
  const jobs = api.trackJobs({
    account_name: acc.name,
    target_roles: ["Data", "AI", "Cloud", "CRM"],
    days_back: acc.days_back,
    fallback_days_back: acc.is_new ? 28 : null,
    min_results_before_expand: 1
  });

  // Quét nguồn ngoài 6 domain mặc định qua SearXNG (báo lớn khác, mời thầu, website chính thức)
  const extraQuery = acc.website_domain
    ? `"${acc.name}" (${kwSearch}) (site:${acc.website_domain} OR ${extraDomains})`
    : `"${acc.name}" (${kwSearch}) (${extraDomains})`;
  const extra = api.search({ query: extraQuery, limit: 8 });

  // Quét riêng mạng xã hội qua SearXNG (không cào trực tiếp trang LinkedIn/Facebook)
  const social = api.search({
    query: `"${acc.name}" (site:linkedin.com OR site:facebook.com)`,
    limit: 5
  });

  const candidates = [
    ...(news.articles || []).map(a => ({ url: a.url, title: a.title, published_at: a.published_at })),
    ...(extra.results || []).map(r => ({ url: r.url, title: r.title, published_at: r.publishedDate || null }))
  ];

  for (const item of candidates) {
    const u = (item.url || "").trim();
    if (!u || urlToAccount[u]) continue;
    // Cấm news.google.com; không cào trực tiếp trang LinkedIn/Facebook
    if (/news\.google\.com|facebook\.com|linkedin\.com/i.test(u)) continue;
    if (urlsToScrape.length < 15) {
      urlToAccount[u] = acc;
      urlsToScrape.push(u);
    }
  }

  perAccount.push({
    account: acc.name,
    applied_days_back: news.applied_window_days,
    news_found: news.total_found,
    extra_found: extra.total,
    jobs: jobs.jobs || [],
    social_search_hits: (social.results || [])
      .map(r => ({ title: r.title, url: r.url, publishedDate: r.publishedDate || "", snippet: (r.snippet || "").slice(0, 400) }))
  });
}

// Cào toàn văn với max_chars lớn và xác minh tên Account ngay trong sandbox
const scraped = urlsToScrape.length
  ? api.scrapeUrls(urlsToScrape, { max_chars: 25000 })
  : { total: 0, articles: [] };

const verifiedArticles = (scraped.articles || []).map(a => {
  const acc = urlToAccount[a.url];
  const md = a.markdown || "";
  const fullText = md.toLowerCase();
  const terms = acc ? [acc.name, ...(acc.aliases || [])].filter(Boolean) : [];
  const matchedTerm = terms.find(t => fullText.includes(t.toLowerCase())) || "";
  const hitIdx = matchedTerm ? fullText.indexOf(matchedTerm.toLowerCase()) : -1;
  const start = hitIdx >= 0 ? Math.max(0, hitIdx - 750) : 0;
  return {
    account: acc ? acc.name : "",
    url: a.url,
    title: a.title,
    ok: Boolean(a.ok),
    error: a.error || null,
    chars: a.chars || 0,
    account_verified_in_full_text: Boolean(matchedTerm),
    matched_term: matchedTerm,
    excerpt: md.slice(start, start + 1500)
  };
});

return { accounts: perAccount, articles: verifiedArticles };
```

- Khi cần quét chuyên mục tin tức/thông cáo trên website chính thức của Account, cổng Chính phủ, blog vendor hoặc cào riêng một link dài: dùng thêm `api.crawlFeed({ section_url, days_back, fallback_days_back, min_results_before_expand: 1, max_scan: 10, filter_keywords })`, `api.scrapeUrl({ url, max_chars: 25000 })`, hoặc `api.search({ query, limit: 8 })` cho tin mạng xã hội / tuyển dụng khác (VietnamWorks, TopCV, ITviec…) ngay trong `execute_code`.
- Sau khi `execute_code` trả về `excerpt` (1500 ký tự) và verdict xác minh toàn văn, nếu cần đọc thêm phần cuối của một bài đã đạt xác minh để lấy số liệu/tên người, có thể gọi riêng `api.scrapeUrl({ url, max_chars: 25000 })` rồi trích đúng đoạn cần trong sandbox.

### Bước 3 – Lọc và xác minh
- Loại bỏ tin ngoài khung thời gian áp dụng cho từng Account, tin không có tên Account trong toàn văn (`account_verified_in_full_text === false`), tin vô thưởng vô phạt (lãi suất tiết kiệm, khuyến mãi thẻ nhỏ lẻ…), và tin trùng với lịch sử Tab 3 (trừ khi có diễn biến mới rõ rệt).
- Tin **chỉ có trên mạng xã hội** (không đối chiếu được với nguồn chính thống): vẫn ghi vào file, nhưng bắt buộc chọn `Độ chín thông tin` = `"Tin đồn"`, `Độ tin cậy` = `"Thấp"` và `Loại hành động đề xuất` = `"Theo dõi thêm"`. **Không đề xuất Sales tiếp cận dựa trên tin đồn.**
- Một bài viết nêu **nhiều sự kiện khác nhau** của cùng một Account thì **tách thành nhiều dòng** nếu các sự kiện khác `Loại thay đổi` hoặc khác `Khối/đơn vị thay đổi`.

### Bước 4 – Phân tích và điền thông tin
- Điền các trường theo quy tắc mục 5.2 (**Tab 3**). Nếu Account không có tín hiệu nào hợp lệ trong khung thời gian áp dụng, lập đúng 1 dòng `"Không có tín hiệu mới"`.
- Với người được nêu **đủ họ tên và chức danh** trong nguồn, chuẩn bị dữ liệu thêm mới hoặc cập nhật vào **Tab 4** theo mục 5.3.

### Bước 5 – Đề xuất Account mới (chỉ khi bật chế độ chủ động)
- Tối đa **5 Account mới** mỗi lần chạy.
- Chỉ đề xuất khi Account có **ít nhất 1 tín hiệu từ nguồn chính thống trong 28 ngày gần nhất** và **phù hợp với ít nhất 1 SBU**.
- Ghi Account mới vào hàng trống tiếp theo của **Tab 2** (mục 5.1) và ghi ít nhất 1 tín hiệu của Account đó vào **Tab 3**. Ở cột `"Ghi chú thêm"` của tín hiệu đầu tiên, ghi đúng mẫu: `"Account do AI đề xuất – chờ Marketing duyệt. Lý do: …"`.

### Bước 6 – Ghi vào file (theo môi trường chạy)
1. **Môi trường có Google Sheets / Workspace MCP (Production):**
   - Ghi theo đúng thứ tự: **Tab 2** (Account mới) → **Tab 3** (tín hiệu mới) → **Tab 4** (người mới hoặc cập nhật).
   - Ở cả 3 tab, dữ liệu mới luôn ghi vào **hàng trống tiếp theo**. Nếu tab đã hết hàng trống (Tab 2 hết dòng 1000, Tab 3 hết dòng 994), thêm hàng mới ở cuối tab, **giữ nguyên định dạng, danh sách thả xuống và sao chép công thức** từ hàng phía trên xuống.
   - Tuyệt đối không ghi vào các cột `Auto` hoặc `MKT`.
   - Sau khi ghi xong cả 3 tab, cập nhật ô `"Cập nhật lần cuối"` trên **Tab 1 (`Dashboard`)** theo định dạng `dd/mm/yyyy hh:mm`. Đây là **ô duy nhất** AI được ghi ở Tab 1.

> **Cách ghi an toàn vào Sheet (bắt buộc cho Tab 2, Tab 3 và Tab 4):**
> 1. **Ánh xạ cột từ hàng tiêu đề:** Đọc hàng tiêu đề trước để ánh xạ tên cột sang chữ cái cột (hàng tiêu đề của Tab 3 là **hàng 3**; khớp theo tên tiêu đề, không theo vị trí cố định).
> 2. **Dùng JSON `null` để bỏ qua ô, tuyệt đối không gửi `""`:** Khi ghi một dòng mới dưới dạng mảng 2D phủ toàn bộ chiều rộng hàng, đặt **`null`** (JSON `null`, không phải `""` và không phải `","`) vào mọi cột `Auto`, mọi cột `MKT` và mọi cột `AI` cố ý để trống; **hoặc** chỉ ghi riêng từng dải cột `AI`. Trong Google Sheets API, `""` sẽ **xóa trắng** ô (làm mất công thức sẵn có), còn `null` mới bỏ qua ô. Không bao giờ gửi `""` vào bất kỳ ô nào của dòng mới; trường `AI` trống giữ nguyên `null`.
> 3. **Không ghi giá trị chỉ có dấu câu:** Tuyệt đối không ghi giá trị chỉ chứa dấu câu (`","`, `";"`, `"-"`).
> 4. **Kiểm tra lại công thức sau khi ghi:** Sau khi ghi xong, đọc lại công thức của các dòng vừa ghi (`get_spreadsheet` với `includeGridData` và `userEnteredValue`, hoặc tương đương) để xác nhận mọi cột `Auto` vẫn giữ nguyên công thức và hiển thị giá trị hợp lệ (VD `Mức ưu tiên (cuối cùng)` = `Hot`/`Warm`/`Cold`). Nếu công thức bị mất, sao chép lại từ hàng phía dưới bằng `copyPaste` với `PASTE_FORMULA` và báo cáo rõ trong bản tóm tắt kết quả chạy.
> 5. **Kiểm tra `Link nguồn/bằng chứng`:** Bắt buộc khác rỗng với mọi dòng trừ dòng `"Không có tín hiệu mới"`; dòng nào thiếu link sẽ không đạt QA và không được ghi.

2. **Môi trường Local Agent (Antigravity / Claude Code / CoWork gắn local workspace):**
   - Thực hiện ghi vào Sheet (nếu có Workspace connector), đồng thời lưu bản Markdown đầy đủ vào `reports/signal-tracker-YYYY-MM-DD.md` để lưu vết và kiểm tra chéo.
3. **Môi trường Chat thuần chưa gắn Google Sheets:**
   - Xuất trọn vẹn bảng Markdown khớp các cột **Tab 3** ở mục 5.2 (cùng bảng Tab 2 / Tab 4 nếu phát sinh Account mới hoặc Buying Committee; ghi rõ cột `Auto` và `MKT` để trống khi dán) để Marketing copy-paste trực tiếp vào file báo cáo.

### Bước 7 – Kiểm tra chất lượng và báo cáo kết quả chạy
- Kiểm tra toàn bộ dòng mới theo **11 tiêu chí QA ở mục 6**. Dòng không đạt QA thì **không ghi vào file** và phải liệt kê trong báo cáo kết quả chạy.
- Gửi cho Marketing bản tóm tắt gồm đủ **5 nội dung**:
  1. Số Account đã quét.
  2. Số tín hiệu mới, trong đó có bao nhiêu tín hiệu `Hot`, `Warm`, `Cold` *(đọc từ kết quả tính của cột `Mức ưu tiên (cuối cùng)` trên file sau khi công thức chạy)*.
  3. Các Account không có tín hiệu mới.
  4. Các Account mới được đề xuất *(và danh sách dòng bị loại do không đạt QA, nếu có)*.
  5. Các lỗi hoặc nguồn không truy cập được.

---

## 5. Quy tắc từng cột (Tab 2, Tab 3, Tab 4)

Ký hiệu nguồn ghi của từng cột: **`AI`** = AI điền; **`Auto`** = có công thức, không ghi; **`MKT`** = Marketing tự điền, AI không ghi.

### 5.1. Tab 2 – Account Master
AI chỉ ghi Account mới vào hàng trống tiếp theo của Tab 2. Với Account đã có, **AI không sửa nội dung**. Nếu AI thấy cần đổi `Tier`, AI ghi đề xuất ở cột `"Ghi chú thêm"` của tín hiệu liên quan trong Tab 3, **không tự đổi**.

| Cột | Nguồn ghi | Quy tắc |
| :--- | :---: | :--- |
| `#` | AI | Số tiếp theo sau số lớn nhất hiện có. |
| `Tên viết tắt` | AI | Tên thường dùng trên báo chí (ví dụ: `<Tên Account>`). |
| `Tên đầy đủ` | AI | Tên pháp lý theo website hoặc đăng ký kinh doanh. |
| `Phân khúc` | AI | Ghi theo mẫu hiện có trong cột (nhóm ngân hàng hoặc ngành doanh nghiệp). |
| `Tier` | AI | Chấm theo tiêu chí Tier ở mục 1.2 (mục C của Playbook nội bộ). |
| `Trạng thái quan hệ với Gimasys` | MKT | Để trống. |
| `SBU liên quan chính` | AI | Dùng mã SBU theo mục B của Playbook nội bộ (quy tắc ghi khi phù hợp nhiều SBU cũng ở mục B). |
| `Account Owner` | MKT | Để trống. |
| `Khu vực` | AI | `"Miền Bắc"` hoặc `"Miền Nam"`, theo nơi đặt trụ sở chính. |
| `Số tín hiệu ghi nhận` | Auto | Không ghi. |

### 5.2. Tab 3 – Signal Tracker

| Cột | Nguồn ghi | Quy tắc |
| :--- | :---: | :--- |
| `ID` | AI | Số tiếp theo sau ID lớn nhất. |
| `Tuần/Kỳ` | AI | Tuần ISO của ngày chạy, định dạng `W49-2026`. |
| `Ngày phát hiện` | AI | Ngày chạy, ghi dưới dạng **giá trị ngày** (không ghi dạng chữ), hiển thị `dd/mm/yyyy`. Filter view `"Kỳ mới nhất"` dựa vào cột này để xác định kỳ cần hiển thị. |
| `Account` | AI | Đúng tên viết tắt như ở Tab 2. |
| `Khối/đơn vị thay đổi` | AI | Ghi khối/đơn vị nêu trong nguồn. Nếu nguồn không nêu: `"Toàn ngân hàng / Chưa rõ khối"` (với doanh nghiệp: `"Toàn doanh nghiệp / Chưa rõ khối"`). |
| `Tier`, `Khu vực` | Auto | Không ghi. |
| `Loại thay đổi` | AI | Chọn một trong: `Chiến lược`; `Tổ chức-Nhân sự`; `Công nghệ-Hạ tầng`; `Tài chính-KQKD`; `Quy định-Pháp lý`; `Đối tác-Vendor`. |
| `Độ chín thông tin` | AI | Chọn một trong: `Tin đồn`; `Kế hoạch công bố`; `Đang triển khai`; `Đã hoàn thành`. |
| `1. Account đang có gì thay đổi?` | AI | Mẫu: `"<Tên nguồn> dd/mm/yyyy: <tóm tắt sự kiện>"`. Chỉ ghi dữ kiện có trong nguồn, 2–4 câu, có số liệu nếu nguồn có. Nếu Account không có tin trong khung thời gian áp dụng, ghi đúng cụm `"Không có tín hiệu mới"`. |
| `2. Thay đổi này tác động gì tới Gimasys?` | AI | Nêu từng SBU liên quan và giải pháp cụ thể trong ngoặc, theo quy tắc ghi ở mục B của Playbook nội bộ (cách nối khi có nhiều SBU và ví dụ mẫu cũng ở mục B). |
| `Mức độ liên quan tới Gimasys` | AI | `"Trực tiếp"` nếu tín hiệu nói rõ nhu cầu về giải pháp Gimasys đang cung cấp. `"Gián tiếp"` nếu chỉ là bối cảnh có thể dẫn tới nhu cầu. |
| `3. Đây có thể là sáng kiến/vấn đề gì?` | AI | Mở đầu bằng `"[Suy luận]"`. Nêu sáng kiến hoặc bài toán có thể phát sinh, dựa trên dữ kiện ở cột 1. |
| `Sáng kiến đang ở giai đoạn nào?` | AI | Chọn một trong danh sách thả xuống của cột (giá trị đầu tiên là giai đoạn thăm dò thị trường), gồm: giá trị thăm dò thị trường; `RFP/Đấu thầu`; `PoC / Đánh giá giải pháp`; `Đã chọn vendor`; `Triển khai`; `Không rõ`. |
| `4. Ai sẽ tham gia quyết định mua?` | AI | Mẫu: `"Họ tên - Chức danh"` nếu nguồn có nêu tên. Nếu không: `"Chức danh - chưa rõ tên"`. Các người cách nhau bằng dấu `;`. |
| `5. Gimasys nên làm gì tiếp theo?` | AI | Đề xuất riêng cho Sales (ghi rõ SBU) và cho MKT, cụ thể và hành động được ngay. Mẫu: `"Sales <SBU> …; MKT …"`. Nếu có hạn chót (VD hạn đóng thầu) thì phải nêu. |
| `Loại hành động đề xuất` | AI | Chọn một trong: `Outreach trực tiếp`; `Content`; `Event`; `Qua đối tác`; `Theo dõi thêm` *(xem tiêu chí chọn ngay dưới bảng)*. |
| `Nguồn tín hiệu` | AI | Tên nguồn, ví dụ: `VnExpress`, `Website <Tên Account>`. |
| `Độ tin cậy` | AI | Theo Tab 5. `Cao`: nguồn chính thức (website DN, thông cáo, văn bản cơ quan nhà nước, thông báo mời thầu, báo cáo tài chính). `Trung bình`: báo chí, tin tuyển dụng, LinkedIn của lãnh đạo khi có nguồn chính thống đối chiếu. `Thấp`: `Tin đồn`. |
| `Số tín hiệu tương tự`, `Điểm tín hiệu`, `Mức ưu tiên (tự động)`, `Mức ưu tiên (cuối cùng)` | Auto | Không ghi. |
| `Cần điều chỉnh lại mức ưu tiên? (ghi đè)` | MKT | Để trống. |
| `SBU liên quan` | AI | Chọn một giá trị trong danh sách thả xuống của Tab 3; danh sách SBU hợp lệ và quy tắc chọn khi tín hiệu phù hợp từ 2 SBU trở lên: mục B của Playbook nội bộ. Không tự tạo giá trị mới. |
| `Đối thủ nào đang tiếp cận?` | AI | Chỉ ghi khi nguồn nêu rõ. Nếu không: `"Chưa ghi nhận"`. |
| `Giá trị cơ hội ước tính (VND)` | AI | Chỉ ghi khi nguồn công bố, ví dụ giá gói thầu. Nếu không: để trống. |
| `Cần hành động trước khi nào?` | AI | Chỉ ghi khi nguồn có mốc thời gian cụ thể, ví dụ `"11/12/2026 (hạn đóng thầu)"`. Nếu không: để trống. |
| `Người phụ trách`, `Trạng thái xử lý` | MKT | Để trống. |
| `Link nguồn/bằng chứng` | AI | Bắt buộc, trừ dòng `"Không có tín hiệu mới"`. Link trực tiếp tới bài viết và phải truy cập được. |
| `Ghi chú thêm` | AI | Ghi khi cần: nguồn đối chiếu thứ hai; ID dòng cũ nếu là diễn biến mới; đề xuất đổi Tier; ghi chú Account do AI đề xuất. |
| `Đã quá hạn xử lý chưa?` | MKT | Không ghi. |
| `Đã biết ai trong buying committee chưa?`, `Rank Key` | Auto | Không ghi. |

> **Tiêu chí chọn `Loại hành động đề xuất`:**
> - `Outreach trực tiếp`: Tín hiệu nêu rõ cơ hội cụ thể cho một Account: thông báo mời thầu/RFP, chọn nhà cung cấp, hoặc có người quyết định mua được nêu tên có thể tiếp cận ngay (thường `Sáng kiến đang ở giai đoạn nào?` = `RFP/Đấu thầu` hoặc `PoC / Đánh giá giải pháp`; nếu Account đã chọn vendor hoặc đang triển khai với vendor khác thì không chọn Outreach).
> - `Event`: Sáng kiến quy mô lớn ở giai đoạn đầu (giá trị thăm dò thị trường của `Sáng kiến đang ở giai đoạn nào?` hoặc `Kế hoạch công bố`), phù hợp để Gimasys tổ chức webinar hoặc sự kiện offline giới thiệu giải pháp cho Account đó và các Account tương đồng.
> - `Content`: Xu hướng ngành, quy định mới (`NHNN`, Bộ…) hoặc chủ đề nhiều Account cùng quan tâm, phù hợp viết blog/social mà không nêu tên Account.
> - `Qua đối tác`: Tín hiệu cho thấy Account đang làm việc với hãng đối tác của Gimasys (danh sách hãng đối tác: mục B của Playbook nội bộ) hoặc một SI/đối tác có thể kết nối, nên hướng tiếp cận tốt nhất là đi qua đối tác đó.
> - `Theo dõi thêm`: Tin đồn / chỉ có trên mạng xã hội *(quy tắc bắt buộc)*, độ tin cậy thấp, hoặc chưa đủ dữ kiện; đồng thời luôn dùng cho dòng `"Không có tín hiệu mới"`.
> - **Thứ tự ưu tiên khi nhiều tiêu chí cùng phù hợp:** `Outreach trực tiếp` > `Event` > `Qua đối tác` > `Content` > `Theo dõi thêm` *(quy tắc bắt buộc hiện có như tin chỉ có trên mạng xã hội → `Theo dõi thêm` luôn được ưu tiên áp dụng)*.
> - **Liên thông sang Bước C (đề xuất content / campaign / event):** Bước C sử dụng các dòng `Hot`/`Warm` có nhãn `Content` hoặc `Event`, cùng các dòng `Hot` có nhãn `Outreach trực tiếp` *(với nhóm `Outreach trực tiếp` này, nội dung được viết ở mức ngành, không nêu tên Account)*.

> **Quy tắc dòng `"Không có tín hiệu mới"`:** chỉ điền `ID`, `Tuần/Kỳ`, `Ngày phát hiện`, `Account`, cột `"1. Account đang có gì thay đổi?"` = `"Không có tín hiệu mới"` và `Loại hành động đề xuất` = `"Theo dõi thêm"`. **Để trống các cột còn lại.** Tuyệt đối ghi đúng cụm `"Không có tín hiệu mới"`, không thêm ký tự nào khác, để các công thức trên file loại đúng dòng này khỏi điểm tín hiệu, mức ưu tiên, số tín hiệu ở Tab 2 và các phép đếm trên Dashboard.

### 5.3. Tab 4 – Buying Committee
- Chỉ thêm người được nêu **đủ họ tên và chức danh** trong nguồn, ghi vào hàng trống tiếp theo của Tab 4.
- Nếu người đó **đã có** (cùng `Account`, cùng `Họ tên`): cập nhật `Chức danh` (nếu thay đổi), `Tín hiệu gần nhất liên quan người này` và `Ngày xác minh gần nhất`. Không tạo dòng trùng.

| Cột | Nguồn ghi | Quy tắc |
| :--- | :---: | :--- |
| `Account`, `Họ tên`, `Chức danh` | AI | Ghi đúng như nguồn. |
| `Vai trò trong buying process` | AI | Chọn theo định nghĩa ở Tab 5: `Economic Buyer`; `Champion`; `Influencer`; `User Buyer`; `Blocker`; `Gatekeeper`. |
| `Mức ảnh hưởng` | AI | `Cao` (Ban điều hành, Giám đốc khối); `Trung bình` (cấp quản lý); `Thấp` (đầu mối liên hệ, mua sắm). |
| `Thái độ với Gimasys` | AI khi tạo dòng | Mặc định `"Chưa rõ"`. Sau đó không sửa. |
| `Tín hiệu gần nhất liên quan người này` | AI | Mẫu: `"dd/mm/yyyy – <Nguồn> \"<Tiêu đề>\": <nội dung liên quan người này>"`. |
| `LinkedIn / Liên hệ` | AI | Chỉ ghi link LinkedIn đã xác minh đúng người. Nếu không có, ghi link nguồn tin. Không tự tạo hoặc đoán đường dẫn. |
| `Người phụ trách quan hệ` | MKT | Để trống. |
| `Ngày xác minh gần nhất` | AI | Ngày chạy. |
| `Tần suất rà soát đề xuất` | AI | `"2 tuần/lần (account Hot)"` nếu Account có tín hiệu Hot trong kỳ; `"Hàng tháng (account Warm)"` nếu mức cao nhất là Warm; `"Theo dịp (account Cold)"` nếu chỉ có tín hiệu Cold. |
| `Đã xác minh` | AI | `"Có"` khi họ tên và chức danh được xác nhận từ nguồn chính thống; ngược lại ghi `"Chưa"`. |

---

## 6. Tiêu chí kiểm tra chất lượng (11 tiêu chí QA)

Mỗi lần chạy, mọi dòng mới phải đạt **toàn bộ 11 tiêu chí** sau. Dòng không đạt thì **không ghi vào file** và được liệt kê trong báo cáo kết quả chạy. *(Ngoại lệ: dòng `"Không có tín hiệu mới"` không cần đạt tiêu chí 1 và 2 vì không có link nguồn và ngày đăng).*

1. Có link nguồn truy cập được. Tên Account xuất hiện trong toàn văn bài viết.
2. Ngày đăng của nguồn nằm trong khung thời gian áp dụng cho Account đó (Account đang theo dõi hoặc Account mới, theo nguyên tắc Khung thời gian).
3. Không trùng với sự kiện đã ghi ở Tab 3.
4. Dữ kiện ở cột 1 khớp với nguồn: tên người, chức danh, số liệu, ngày tháng.
5. Cột 3 mở đầu bằng `"[Suy luận]"`.
6. Mọi cột chọn giá trị đều dùng đúng giá trị trong danh mục, không tự tạo giá trị mới.
7. Không có ô công thức nào bị ghi đè hay xóa trắng bằng `""` hoặc dấu câu rời (`","`, `";"`, `"-"`). Không có cột `MKT` nào bị ghi *(dùng JSON `null` để bỏ qua các ô `Auto`/`MKT` khi ghi cả hàng)*.
8. Công thức các cột `Auto` đã được áp dụng cho dòng mới và cho ra kết quả *(đã đọc lại `userEnteredValue` sau khi ghi theo mục `Cách ghi an toàn vào Sheet` để xác nhận còn công thức và giá trị; nếu mất phải khôi phục bằng `PASTE_FORMULA`)*.
9. Nội dung bằng tiếng Việt, không trộn Anh – Việt ngoài thuật ngữ chuyên ngành.
10. Tin chỉ có trên mạng xã hội được gắn nhãn `Tin đồn` / `Thấp` / `Theo dõi thêm`.
11. Không có đề xuất vi phạm ràng buộc giải pháp ở mục B của Playbook nội bộ.
