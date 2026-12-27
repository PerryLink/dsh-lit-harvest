# dsh-lit-harvest

**面向 DeepSeek Harness 的确定性多源文献收割插件：聚合 OpenAlex、Crossref、arXiv 与 Europe PMC，结合 Unpaywall 开放获取解析、充分性缺口评估与 REP v1 运行记录。**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]() [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[English](README-en.md)

![dsh-lit-harvest 在 DeepSeek Harness Web UI 中的真实工具结果卡片](docs/assets/dsh-lit-harvest-tool-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> npm 累计下载量：**2,862**（2026-11-10 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-10:2026-12-21/dsh-lit-harvest)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-lit-harvest` 在单次确定性调用中并发检索 **OpenAlex**、**Crossref**、**arXiv** 与 **Europe PMC**，按 DOI、arXiv 编号与归一化标题自动去重合并，通过 **Unpaywall** 解析开放获取（OA）PDF 链接，基于配额与子主题词元覆盖（支持中文一元组与二元组）输出显式缺口，并将整轮运行留痕为 **REP v1** 记录。

每条命中记录均保留来源、来源 ID、抓取时间与检索式；单个来源失败时明确记入 `errors[]`，绝不静默伪装为空结果。

## 快速上手

在 DeepSeek Harness 配置中安装该插件：

```bash
dsh plugin --profile <name> add dsh-lit-harvest
```

在配置中填写联系邮箱，以启用礼貌池与 Unpaywall 开放获取查询：

```yaml
mailto: you@example.org
```

安装后在对话中直接试一句：`用 lit_search 在 OpenAlex 和 arXiv 检索“retrieval augmented generation”近期论文，再用 lit_sufficiency 检查子主题覆盖缺口`（解析开放获取链接用 `lit_resolve_oa`，多轮补检用 `lit_harvest_run`）。

## 核心能力

- **四源并发检索与去重（`lit_search`）**：同时查询 OpenAlex、Crossref、arXiv 与 Europe PMC，按 DOI → arXiv ID → 归一化标题去重并合并元数据与 PDF 链接。
- **开放获取链接解析（`lit_resolve_oa`）**：保留上游自带 PDF 链接，并通过 Unpaywall 查询 DOI 开放获取状态（未设 `mailto` 时明确返回 `MAILTO_REQUIRED`）。
- **确定性充分性与缺口分析（`lit_sufficiency`）**：校验核心/总文献配额与标题/摘要/关键词上的子主题词元覆盖（含 CJK 字符切分），输出 `gaps[]` 与下一轮确定性检索式 `nextQueries[]`。
- **有界多轮收割循环（`lit_harvest_run`）**：按“检索 → 充分性评估 → 缺口补检”循环，直至满足阈值或达到 `maxRounds`，并生成确定性运行 ID（`sha256(topic, subtopics, queries, paper identifiers)[:16]`）。

## 工作原理

![dsh-lit-harvest 检索与充分性评估流程图](docs/assets/dsh-lit-harvest-flow-v5-light.svg)

1. `lit_search` 仅向白名单内的五个学术接口发起限速、禁重定向、带超时的请求。
2. 合并去重后的文献列表送入 `lit_sufficiency`，按 `minCore`、`minTotal` 与子主题清单计算覆盖度与缺口。
3. `lit_harvest_run` 在 `maxRounds` 上限内执行补检，并将结果写入 `ctx.researchEvidence`（独立运行时写入 `.lit-harvest/runs/<runId>.json`）。

## 命令、工具与界面

| 工具名 | 用途 |
| --- | --- |
| `lit_search` | 并发检索 OpenAlex、Crossref、arXiv 与 Europe PMC 并去重合并 |
| `lit_resolve_oa` | 保留来源 OA 链接并通过 Unpaywall 解析 DOI 开放获取地址 |
| `lit_sufficiency` | 评估核心/总量配额与子主题词元覆盖，返回缺口与下一轮检索式 |
| `lit_harvest_run` | 执行有界多轮文献收割并持久化确定性 REP 运行记录 |

## 配置

五个白名单接口地址、`mailto` 配置、速率限制、轮次与配额默认值请参阅 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **严格域名白名单**：仅允许访问 `api.openalex.org`、`api.crossref.org`、`export.arxiv.org`、`www.ebi.ac.uk` 与 `api.unpaywall.org`，拒绝重定向并按主机串行限速。
- **无模型相关性打分、无爬虫、不绕过付费墙**：充分性判定完全基于可复算词元覆盖，且仅返回数据源公开提供的 OA 链接。
- **职责拆分**：全文解析请交由 `dsh-doc-anchor`，中文知网导出请配合 `dsh-source-cnki`，撤稿排查请配合 `dsh-retraction-watch`。

## 兼容性

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1` · Node.js `>=24.9.0 <25 || >=26.13.1` · 系统：Windows / macOS / Linux · 许可证：Apache-2.0
<!-- automd:compat -->

## 扩展与进阶

- **联动 `dsh-sr-ledger` 与 `dsh-cite-verify`**：将收割结果直接导入 `dsh-sr-ledger` 开展 PRISMA 筛选，或使用 `dsh-cite-verify` 逐条复核元数据。

## FAQ

**为什么调用 `lit_resolve_oa` 时返回 `MAILTO_REQUIRED`？**
Unpaywall 接口强制要求携带联系邮箱；在插件配置中设置 `mailto` 即可正常解析。

**重复执行相同的收割任务会产生重复的运行 ID 吗？**
不会。运行 ID 由主题、子主题、检索式与文献标识共同哈希生成，相同输入对应确定性 ID。

## 生态与互操作

`dsh-lit-harvest` 与 `dsh-research-core`、`dsh-doc-anchor`、`dsh-sr-ledger`、`dsh-source-cnki` 及 `dsh-retraction-watch` 协同工作。完整 99 个插件目录请参阅 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm test
pnpm build
```

基于 [Apache-2.0 许可证](LICENSE) 开源。社区插件，与 DeepSeek 官方无关。

<!-- automd:footer -->
