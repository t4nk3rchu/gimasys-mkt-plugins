---
name: gms-web-intelligence
description: >-
  Universal web research, monitoring, and scraping skill for any Gimasys team (Marketing,
  Sales, Presales, HR, Legal, Compliance) using the 2-tool Code Mode MCP (search_api +
  execute_code). Teaches agents how to dynamically choose api.* methods and pass variables.
---

# GMS Web Intelligence (Universal Agent Skill)

Use this skill whenever an agent needs to **search, monitor, or extract public web content** across any domain or department using the bundled local MCP **`gms-web-scraper`** (2-Tool Code Mode: `search_api` + `execute_code`).

---

## 1. Two-Tool Code Mode Workflow

The MCP server exposes **2 tools**:
1. **`search_api({ query? })`** — Progressive schema discovery. Call this first if you are unsure of exact parameters, return shapes, limits, or defaults for any `api.*` method.
2. **`execute_code({ code })`** — Synchronous ES2020 JavaScript runtime inside an isolated Deno sandbox (no filesystem/network/env). Write **one script** that loops, filters, deduplicates, scrapes, and returns only distilled JSON (`< 100 KB`).

---

## 2. Agent Decision Matrix — Which `api.*` Method to Choose?

Do **not** hardcode Marketing defaults when the user asks about another domain or department. Always pick the method and pass dynamic variables based on the task:

| User Intent | Choose `api.*` | Key Dynamic Variables to Pass |
| :--- | :--- | :--- |
| **Time-bounded news / market monitoring** for companies, competitors, or topics on specific sites | `api.searchNews(...)` | `account_name` (entity/topic), `keywords` (array), `allowed_domains` (array of target domains), `days_back` (e.g. `7`, `14`), `fallback_days_back` (e.g. `30`), `deep_scrape: false` |
| **Open-ended web discovery** (docs, GitHub, vendor announcements, broad queries without strict date/domain filters) | `api.search(...)` | `query` (supports `site:`, `"exact"`, `OR`), `limit` (1–20) |
| **Official portal / newsroom / blog monitoring** (e.g. `sbv.gov.vn`, `vbpl.vn`, company press pages) | `api.crawlFeed(...)` | `section_url`, `days_back`, `fallback_days_back`, `max_scan` (1–25), `filter_keywords` |
| **Hiring & org-change signals on LinkedIn** | `api.trackJobs(...)` | `account_name`, `target_roles` (e.g. `["Data", "AI"]` or `["Legal", "Compliance"]`), `location`, `days_back`, `fallback_days_back` |
| **Deep-read 1 specific URL** into clean Markdown | `api.scrapeUrl(...)` | `url`, `max_chars` (200–40000) |
| **Batch-read up to 15 URLs concurrently** (5 workers) | `api.scrapeUrls(...)` | `urls` (array, max 15), `max_chars` (keep `2000–4000` for multi-article batches) |

---

## 3. Universal JS Composition Pattern

Always follow the **Discover → Filter in JS → Batch Scrape → Distill** pattern in a single `execute_code` call:

```js
// Example: dynamic variables chosen by the agent for the user's request
const targets = ["<EntityOrTopic1>", "<EntityOrTopic2>"];
const keywords = ["<kw1>", "<kw2>", "<kw3>"];
const domains = ["<domain1.vn>", "<domain2.com>"]; // omit or pass [] if open-domain via api.search

const perTarget = [];
const urlsToRead = [];
const seen = {};

for (const target of targets) {
  const res = api.searchNews({
    account_name: target,
    keywords,
    allowed_domains: domains,
    days_back: 14,
    fallback_days_back: 30,
    deep_scrape: false
  });

  const picked = (res.articles || []).slice(0, 3);
  for (const a of picked) {
    if (a.url && !seen[a.url] && urlsToRead.length < 15) {
      seen[a.url] = target;
      urlsToRead.push(a.url);
    }
  }
  perTarget.push({
    target,
    engine: res.search_engine,
    window_days: res.applied_window_days,
    total_found: res.total_found
  });
}

const scraped = urlsToRead.length
  ? api.scrapeUrls(urlsToRead, { max_chars: 3000 })
  : { total: 0, articles: [] };

return {
  summary: perTarget,
  articles: (scraped.articles || [])
    .filter(a => a.ok)
    .map(a => ({
      target: seen[a.url] || "",
      url: a.url,
      title: a.title,
      markdown: a.markdown
    }))
};
```

---

## 4. Cross-Department Usage Examples (How to Parameterize)

- **Legal / Compliance (New Regulations):**
  - Use `api.crawlFeed({ section_url: "https://sbv.gov.vn/...", filter_keywords: ["AI", "dữ liệu", "thanh toán"], days_back: 14 })` or `api.searchNews({ account_name: "Thông tư", keywords: ["ngân hàng", "bảo mật dữ liệu"], allowed_domains: ["sbv.gov.vn", "thuvienphapluat.vn", "vbpl.vn"] })`.
- **Sales / Presales (Account & Competitor Research):**
  - Use `api.searchNews({ account_name: "<Prospect>", keywords: ["ERP", "CRM", "cloud", "đấu thầu"], allowed_domains: ["cafef.vn", "baodautu.vn", "vneconomy.vn"] })` + `api.search({ query: '"<Prospect>" annual report OR technology partner', limit: 6 })`.
- **HR / Talent Acquisition (Tech Hiring Market):**
  - Use `api.trackJobs({ account_name: "<Company>", target_roles: ["AI", "Data", "Cloud", "Architect"], location: "Vietnam" })` + `api.crawlFeed({ section_url: "<company-careers-url>", max_scan: 10 })`.
- **Marketing (Account Signal Tracking):**
  - Combine with `/gimasys-signal-tracker` when the 15-column Gimasys Signal Tracker schema and the internal playbook rules are required.

---

## 5. Hard Guardrails & Grounding Rules

- **Strictly no `news.google.com`**: Never pass `news.google.com` URLs into any `api.*` call (the server blocks them).
- **Sandbox limits**: Max **30 `api.*` calls** per `execute_code` run, **90s timeout**, **64 MB** V8 heap, and **100 KB** max JSON output. If you need >15 URLs or >5–6 entities, split into 2 `execute_code` calls.
- **No hallucination**: Every fact, number, person name, or date in your final answer must come from a real URL returned by `execute_code`. Explicitly label any strategic inference as `[Inference]`.
