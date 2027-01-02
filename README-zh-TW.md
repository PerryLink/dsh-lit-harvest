# dsh-lit-harvest

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**跨 OpenAlex、Crossref、arXiv 與 Europe PMC 的確定性多源文獻收割外掛——整合 Unpaywall 開放取用連結、充分性缺口分析與 REP v1 執行紀錄。**

![dsh-lit-harvest 工具結果卡片](docs/assets/dsh-lit-harvest-tool-card-2026-12-13.png)

### 先試這一句

> 使用 `lit_search` 在 OpenAlex 與 arXiv 檢索近期檢索增強生成論文，再用 `lit_sufficiency` 檢查涵蓋缺口。

## 概述

`dsh-lit-harvest` 在單次確定性呼叫中同時向 **OpenAlex**、**Crossref**、**arXiv** 與 **Europe PMC** 派發檢索，依 DOI、arXiv ID 與正規化標題去重，透過 **Unpaywall** 解析開放取用 PDF 連結，評估配額與詞彙子主題充分性（支援中日韓單字與雙字詞元），並寫入有界的 **REP v1** 收割執行紀錄。

每筆命中結果均攜帶來源、來源 ID、`fetchedAt` 時間戳與查詢詞；單一來源錯誤會明確回報而非靜默轉為空集合。

## 快速開始

在 DeepSeek Harness 設定檔中安裝：

```bash
dsh plugin --profile <name> add dsh-lit-harvest
```

設定 `mailto` 聯絡信箱以啟用禮貌池（polite pool）與 Unpaywall DOI 查詢：

```yaml
mailto: you@example.org
```

在對話中嘗試：`使用 lit_search 在 OpenAlex 與 arXiv 檢索 "retrieval augmented generation" 近期論文，再用 lit_sufficiency 檢查覆蓋缺口`（可搭配 `lit_resolve_oa` 解析 OA PDF，或使用 `lit_harvest_run` 執行多輪收割）。

## 核心能力

- **多源並行檢索與去重（`lit_search`）**：查詢 OpenAlex、Crossref、arXiv 與 Europe PMC，依 DOI → arXiv ID → 正規化標題去重並合併中繼資料與 OA 連結。
- **開放取用連結解析（`lit_resolve_oa`）**：保留上游提供的 PDF 連結，並向 Unpaywall 查詢 DOI（未設定 `mailto` 時回傳明確的 `MAILTO_REQUIRED` 錯誤）。
- **確定性充分性與缺口分析（`lit_sufficiency`）**：評估核心／總文獻配額與詞彙子主題覆蓋率（支援 CJK 單字與雙字詞元），回傳 `gaps[]` 與確定性 `nextQueries[]`。
- **有界多輪收割迴圈（`lit_harvest_run`）**：執行 `search → sufficiency → nextQueries` 直至達標或到達 `maxRounds`，保存一份確定性執行快照（`sha256(topic, subtopics, queries, paper identifiers)[:16]`）。

## 運作流程

![dsh-lit-harvest 檢索與充分性管線](docs/assets/dsh-lit-harvest-flow-v5-light.svg)

1. `lit_search` 僅連線至 5 個白名單 API 主機，具明確逾時、單主機節流且禁止重新導向。
2. 合併後的紀錄由 `lit_sufficiency` 依 `minCore`、`minTotal` 與子主題清單評估。
3. `lit_harvest_run` 依缺口迭代查詢至多 `maxRounds` 輪，並將紀錄保存至 `ctx.researchEvidence`（獨立模式則寫入 `.lit-harvest/runs/<runId>.json`）。

## 指令、工具與介面

| 工具 | 用途 |
| --- | --- |
| `lit_search` | 檢索 OpenAlex、Crossref、arXiv 與 Europe PMC 並去重合併結果 |
| `lit_resolve_oa` | 透過上游中繼資料與 Unpaywall 解析開放取用 PDF 連結 |
| `lit_sufficiency` | 檢查核心／總量配額與子主題覆蓋，回傳缺口與下一輪查詢 |
| `lit_harvest_run` | 執行有界多輪收割迴圈並保存確定性 REP 執行紀錄 |

## 設定

所有允許的上游端點、禮貌池 `mailto` 規則、速率限制與配額預設詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **嚴格主機白名單**：僅連線至 `api.openalex.org`、`api.crossref.org`、`export.arxiv.org`、`www.ebi.ac.uk` 與 `api.unpaywall.org`；拒絕 HTTP 重新導向並按主機序列節流。
- **無 LLM 相關度打分、爬蟲或付費牆繞過**：充分性檢查純屬可重算的詞彙統計；僅回傳上游公開的 OA 連結。
- **職責分工**：全文解析請用 `dsh-doc-anchor`，知網匯出請用 `dsh-source-cnki`，撤稿篩查請用 `dsh-retraction-watch`。

## 相容性

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（相容 `0.4.1-alpha.1` PTC 預設模式）· Node.js `^24.22.3 || >=26.13.1` · 作業系統：Windows / macOS / Linux · 授權：Apache-2.0

## 擴充與進階用法

- **搭配 `dsh-sr-ledger` 與 `dsh-cite-verify`**：將收割論文清單匯入 `dsh-sr-ledger` 進行 PRISMA 篩選，或以 `dsh-cite-verify` 核驗 DOI。

## 常見問題

**為何 `lit_resolve_oa` 回傳 `MAILTO_REQUIRED`？**
Unpaywall 要求在請求參數中提供有效聯絡信箱；請在外掛設定中填寫 `mailto`。

**重複執行相同收割會產生重複的 run ID 嗎？**
不會。run ID 由 `sha256(topic, subtopics, queries, paper identifiers)[:16]` 確定性計算得出。

## 生態與互通

`dsh-lit-harvest` 可與 `dsh-research-core`、`dsh-doc-anchor`、`dsh-sr-ledger`、`dsh-source-cnki` 與 `dsh-retraction-watch` 搭配使用。完整外掛家族見 [docs/family.md](docs/family.md)。

## 開發與授權

```bash
pnpm install
pnpm test
pnpm build
```

採用 [Apache-2.0 License](LICENSE) 授權。社群外掛，與 DeepSeek 無官方隸屬關係。
