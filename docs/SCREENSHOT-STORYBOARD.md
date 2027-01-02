# dsh-lit-harvest Screenshot Storyboard

Purpose: capture clean, sanitized 1440x900 desktop screenshots using public scholarly queries and placeholder `mailto` (`you@example.org`), exposing zero private emails or local user paths.

## Shot 1 — Multi-Source Search & Dedup Card (`docs/assets/dsh-lit-harvest-tool-card-2026-12-13.png`)
- **Surface**: DeepSeek Harness Web UI showing `lit_search` across OpenAlex and arXiv for `"retrieval augmented generation"`.
- **Key Visual Elements**: Deduplicated hit count, per-source provenance badges, and explicit per-source status.

## Shot 2 — Sufficiency Gaps & Next Queries (`lit_sufficiency`)
- **Surface**: Chat result evaluating `minCore` / `minTotal` quotas and bilingual subtopic coverage.
- **Key Visual Elements**: Covered vs. missing subtopics, deterministic `gaps[]`, and generated `nextQueries[]`.

## Shot 3 — Bounded Multi-Round Run & OA Links (`lit_harvest_run` / `lit_resolve_oa`)
- **Surface**: Completed multi-round summary showing deterministic `runId`, resolved Unpaywall OA links, and saved REP v1 record path.
