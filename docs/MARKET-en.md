# Literature Harvesting (dsh-lit-harvest)

`dsh-lit-harvest` brings deterministic multi-source literature harvesting to DeepSeek Harness: fans out queries across **OpenAlex**, **Crossref**, **arXiv**, and **Europe PMC**, deduplicates by DOI, arXiv ID, and normalized title, resolves open-access PDFs via **Unpaywall**, evaluates quota and lexical subtopic sufficiency (including CJK unigrams and bigrams), and records bounded **REP v1** run snapshots.

## Highlights

- **Multi-Source Fan-Out & Dedup (`lit_search`)**: Merges hits across four public scholarly APIs with explicit provenance (`source`, `sourceId`, `fetchedAt`, `query`) and surfaced per-source errors.
- **Open-Access Resolution (`lit_resolve_oa`)**: Keeps provider PDF URLs and queries Unpaywall for DOIs (returning `MAILTO_REQUIRED` when `mailto` is unset).
- **Deterministic Sufficiency & Gaps (`lit_sufficiency`)**: Checks `minCore`/`minTotal` quotas and bilingual lexical subtopic coverage, emitting `gaps[]` and `nextQueries[]`.
- **Bounded Multi-Round Loop (`lit_harvest_run`)**: Runs `search → sufficiency → nextQueries` up to `maxRounds` and persists a deterministic `runId` REP v1 record.

## Quick Install

```bash
dsh plugin --profile <name> add dsh-lit-harvest
```

## Boundaries & Privacy

- Strict host allowlist (`api.openalex.org`, `api.crossref.org`, `export.arxiv.org`, `www.ebi.ac.uk`, `api.unpaywall.org`), no HTTP redirects, per-host throttling.
- Zero LLM relevance scoring, scraping, or paywall bypass; returns only provider-exposed OA links.
- Pairs with `dsh-doc-anchor` (full-text parsing), `dsh-source-cnki` (CNKI exports), and `dsh-retraction-watch` (retraction screening).
