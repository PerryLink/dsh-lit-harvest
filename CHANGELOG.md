# Changelog

## [Unreleased]

## [0.1.19] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.1.18] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.1.17] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.1.16] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.15] - 2026-12-22

- Migrate dependencies from scoped `@perrylink/dsh-research-core` / `@perrylink/dsh-claim-check` to bare `dsh-research-core` / `dsh-claim-verify`; update pinned dependency versions and lockfile.

## [0.1.14] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.13] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.


## [0.1.12] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.11] - 2026-12-15

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies aligned to the 0.3 line.

## [0.1.10] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-lit-harvest-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool results are this plugin's genuine `lit_search` + `lit_sufficiency` output on the repo's scripted provider fixtures (OpenAlex / Crossref / arXiv / Europe PMC): one DOI seen by all four sources merges into one record, and the sufficiency report is insufficient with core 1/2, total 1/4, gaps damage mechanisms / repair methods and deterministic next-round queries. `capture.json` (new) and `screenshots.json` (new) record the capture as `real: true` together with the session fixture, generation command, selectors, assertions and sha256, plus how the input was constructed (scripted offline test fixtures; no network). `src/version.ts` bumped with `package.json`. Generated banner/flow/demo images stay in docs/assets as illustrative mockups. No code/API change.

## [0.1.9] - 2026-12-13

### Fixed

- Docs: removed a duplicated compatibility section and a reference to a non-existent `docs/compatibility.md` (five-language parity).

## [0.1.8] - 2026-12-13

### Changed

- Docs structure: added the canonical PerryLink family table where missing, made relative image URLs absolute (raw.githubusercontent.com), and added a compatibility section where absent. No code/API change.

## [0.1.7] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.1.6] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.1.5] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.4] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.3] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-11-10

### Added

- `lit_search`: OpenAlex / Crossref / arXiv / Europe PMC fan-out, merge by DOI →
  arXiv id → normalized title, per-source counts and typed errors.
- `lit_resolve_oa`: keep source links, resolve DOIs through Unpaywall when
  `mailto` is configured, report per-item failures.
- `lit_sufficiency`: quota plus subtopic coverage (CJK unigrams + bigrams),
  explicit `gaps[]` and deterministic `nextQueries[]`.
- `lit_harvest_run`: bounded search → sufficiency → gap-driven round loop; one
  run record persisted as a REP evidence snapshot or `<root>/runs/*.json`.
- Bounded HTTP client: five-host allowlist, refused redirects, timeouts,
  per-host interval, 429/503 retry budget.
