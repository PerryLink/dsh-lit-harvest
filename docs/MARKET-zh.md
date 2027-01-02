# 文献收割（dsh-lit-harvest）

`dsh-lit-harvest` 为 DeepSeek Harness 提供确定性多源文献收割能力：一次调用并行检索 **OpenAlex**、**Crossref**、**arXiv** 与 **Europe PMC**，按 DOI、arXiv ID 与归一化标题去重，结合 **Unpaywall** 解析开放获取 PDF 链接，基于可重算的词元统计评估配额与子主题充分性缺口（支持中英文词元），并持久化有界 **REP v1** 运行快照。

## 核心亮点

- **多源检索与去重（`lit_search`）**：聚合四大公开学术源，保留来源、来源 ID、`fetchedAt` 时间戳与查询词，并显式上报单源错误。
- **开放获取链接解析（`lit_resolve_oa`）**：保留上游 PDF 链接，并按 DOI 查询 Unpaywall（未配置 `mailto` 时返回类型化 `MAILTO_REQUIRED`）。
- **确定性充分性与缺口分析（`lit_sufficiency`）**：校验核心/总量配额与子主题词元覆盖（含 CJK 单字与双字词元），输出 `gaps[]` 与 `nextQueries[]`。
- **有界多轮补检闭环（`lit_harvest_run`）**：循环执行 `search → sufficiency → nextQueries` 直至达标或触达 `maxRounds`，写入确定性 `runId` 的 REP v1 记录。

## 快速安装

```bash
dsh plugin --profile <name> add dsh-lit-harvest
```

## 适用边界与隐私说明

- 严格主机白名单，仅连接 `api.openalex.org`、`api.crossref.org`、`export.arxiv.org`、`www.ebi.ac.uk` 与 `api.unpaywall.org`，拒绝 HTTP 重定向并按主机串行限速。
- 不做 LLM 相关性打分、不爬虫、不绕过付费墙，仅返回上游公开的 OA 链接。
- 全文解析请配合 `dsh-doc-anchor`，知网导出请配合 `dsh-source-cnki`，撤稿核查请配合 `dsh-retraction-watch`。
