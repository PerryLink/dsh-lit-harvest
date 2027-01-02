# dsh-lit-harvest

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Deterministic multi-source literature harvesting across OpenAlex, Crossref, arXiv, and Europe PMC — with Unpaywall OA links, sufficiency gap analysis, and REP v1 run records.**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)]() [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

![dsh-lit-harvest real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-lit-harvest-tool-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> npm 累计下载量：**2,862**（2026-11-10 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-10:2026-12-21/dsh-lit-harvest)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### Try This First

> Use `lit_search` to harvest recent papers on retrieval-augmented generation across OpenAlex and arXiv, then check coverage gaps with `lit_sufficiency`.

## Overview

`dsh-lit-harvest` fans out literature searches across **OpenAlex**, **Crossref**, **arXiv**, and **Europe PMC** in a single deterministic call, deduplicates hits by DOI, arXiv ID, and normalized title, resolves open-access PDF links via **Unpaywall**, evaluates quota and lexical subtopic sufficiency (including CJK unigrams and bigrams), and records a bounded **REP v1** harvest run.

Every hit carries its source, source ID, `fetchedAt` timestamp, and query; per-source errors are surfaced explicitly rather than turned into empty result sets.

## Quick Start

Install into your DeepSeek Harness profile:

```bash
dsh plugin --profile <name> add dsh-lit-harvest
```

Configure a `mailto` contact address for polite-pool access and Unpaywall DOI lookups:

```yaml
mailto: you@example.org
```

Try a first prompt in chat: `Use lit_search to harvest recent papers on "retrieval augmented generation" across OpenAlex and arXiv, then check coverage gaps with lit_sufficiency` (use `lit_resolve_oa` for OA PDFs or `lit_harvest_run` for multi-round harvesting).

## Core Capabilities

- **Multi-Source Fan-Out & Deduplication (`lit_search`)**: Queries OpenAlex, Crossref, arXiv, and Europe PMC, deduplicating by DOI → arXiv ID → normalized title and merging metadata and OA links.
- **Open-Access Link Resolution (`lit_resolve_oa`)**: Retains existing provider PDF URLs and queries Unpaywall for DOIs (returning a typed `MAILTO_REQUIRED` error if `mailto` is unset).
- **Deterministic Sufficiency & Gap Analysis (`lit_sufficiency`)**: Evaluates core/total paper quotas and lexical subtopic coverage (supporting CJK unigrams + bigrams), returning `gaps[]` and deterministic `nextQueries[]`.
- **Bounded Harvest Loop (`lit_harvest_run`)**: Runs `search → sufficiency → nextQueries` until quotas and subtopics are satisfied or `maxRounds` is reached, persisting one deterministic run snapshot (`sha256(topic, subtopics, queries, paper identifiers)[:16]`).

## How It Works

![dsh-lit-harvest search and sufficiency pipeline](docs/assets/dsh-lit-harvest-flow-v5-light.svg)

1. `lit_search` queries only the five allowlisted API hosts with explicit timeouts, per-host throttling, and no redirects.
2. Merged records are evaluated by `lit_sufficiency` against configured `minCore`, `minTotal`, and subtopic lists.
3. `lit_harvest_run` iterates gap-driven queries up to `maxRounds` and saves the run record to `ctx.researchEvidence` (or `.lit-harvest/runs/<runId>.json` when standalone).

## Commands, Tools & UI

| Tool | Purpose |
| --- | --- |
| `lit_search` | Searches OpenAlex, Crossref, arXiv, and Europe PMC, deduplicating and merging hits |
| `lit_resolve_oa` | Resolves open-access PDF links via provider metadata and Unpaywall |
| `lit_sufficiency` | Checks core/total quotas and lexical subtopic coverage, returning gaps and next queries |
| `lit_harvest_run` | Executes a bounded multi-round harvest loop and persists a deterministic REP run record |

## Configuration

All allowed upstream endpoints, polite-pool `mailto` rules, rate limits, and quota defaults are documented in [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **Strict host allowlist**: Connects only to `api.openalex.org`, `api.crossref.org`, `export.arxiv.org`, `www.ebi.ac.uk`, and `api.unpaywall.org`; refuses HTTP redirects and serializes requests per host.
- **No LLM relevance scoring, scraping, or paywall bypass**: Sufficiency checks are purely lexical and recomputable; only provider-exposed OA links are returned.
- **Delegated responsibilities**: Use `dsh-doc-anchor` for full-text parsing, `dsh-source-cnki` for CNKI exports, and `dsh-retraction-watch` for retraction screening.

## Compatibility

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC default mode compatible) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · License: Apache-2.0
<!-- /automd:compat -->

## Extensions & Advanced Usage

- **Pair with `dsh-sr-ledger` and `dsh-cite-verify`**: Feed harvested paper lists into `dsh-sr-ledger` for PRISMA screening or verify DOIs via `dsh-cite-verify`.

## FAQ

**Why did `lit_resolve_oa` return `MAILTO_REQUIRED`?**
Unpaywall requires a valid contact email in the request query; configure `mailto` in your plugin settings to enable Unpaywall lookups.

**Does rerunning the same harvest produce a duplicate run ID?**
No. The run ID is computed deterministically from `sha256(topic, subtopics, queries, paper identifiers)[:16]`.

## Ecosystem & Interoperability

`dsh-lit-harvest` integrates with `dsh-research-core`, `dsh-doc-anchor`, `dsh-sr-ledger`, `dsh-source-cnki`, and `dsh-retraction-watch`. See the live PerryLink plugin roster in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm test
pnpm build
```

Licensed under the [Apache-2.0 License](LICENSE). Community plugin, not affiliated with DeepSeek.

<!-- automd:footer -->

### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。
<!-- /automd:footer -->
