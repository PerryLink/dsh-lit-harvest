# `dsh-lit-harvest` Configuration & Tool Reference

## Plugin Configuration

| Key | Default | Meaning |
| --- | --- | --- |
| `enabled` | `true` | Set to `false` to disable tool registration |
| `root` | `.lit-harvest` | Fallback run-record root when `ctx.researchEvidence` is not mounted |
| `mailto` | — | Polite-pool contact email; optional for search, **required** for Unpaywall OA lookups (`MAILTO_REQUIRED`) |
| `userAgent` | `dsh-lit-harvest/0.1.5 (...)` | User-Agent header sent to upstream registries |
| `timeoutMs` | `15000` | Per-request timeout in milliseconds |
| `minIntervalMs` | `150` | Minimum per-host request spacing in milliseconds |
| `retries` | `1` | Retry count for HTTP 429 / 503 responses |
| `maxResults` | `25` | Per-source hit cap for `lit_search` |
| `maxRounds` | `3` | Maximum harvest rounds for `lit_harvest_run` |
| `perRound` | `10` | Per-round result target for `lit_harvest_run` |
| `minCore` | `5` | Default minimum core-paper sufficiency quota |
| `minTotal` | `10` | Default minimum total-paper sufficiency quota |

## Allowed Data Sources

| Source | Endpoint | OA Link Source |
| --- | --- | --- |
| OpenAlex | `api.openalex.org/works` | `best_oa_location.pdf_url` |
| Crossref | `api.crossref.org/works` | Landing page only |
| arXiv | `export.arxiv.org/api/query` | `link[title=pdf]` |
| Europe PMC | `www.ebi.ac.uk/europepmc/rest/search` | `fullTextUrlList` PDF |
| Unpaywall | `api.unpaywall.org/v2/{doi}` | `best_oa_location` + `oa_locations` |

## Tools

- `lit_search`: Fans out to requested sources, deduplicates by DOI -> arXiv ID -> normalized title, merges fields, and reports per-source errors explicitly.
- `lit_resolve_oa`: Preserves existing OA links and resolves DOIs via Unpaywall (requires `mailto`).
- `lit_sufficiency`: Checks core/total quotas and lexical subtopic coverage (including CJK unigrams + bigrams), returning `gaps[]` and deterministic `nextQueries[]`.
- `lit_harvest_run`: Bounded loop (`search -> sufficiency -> nextQueries`) stopping at sufficiency or `maxRounds`, persisting one deterministic run record (`sha256(topic, subtopics, queries, paper identifiers)[:16]`).
