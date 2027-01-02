# dsh-lit-harvest

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**OpenAlex, Crossref, arXiv, Europe PMC 전반의 결정론적 다중 소스 문헌 수집 — Unpaywall OA 링크, 충분성 격차 분석, REP v1 실행 기록 지원.**

![dsh-lit-harvest 도구 결과 카드](docs/assets/dsh-lit-harvest-tool-card-2026-12-13.png)

### 먼저 시도해 보기

> `lit_search`로 OpenAlex와 arXiv에서 검색 증강 생성(RAG) 최신 논문을 수집한 뒤 `lit_sufficiency`로 커버리지 격차를 확인해 줘.

## 개요

`dsh-lit-harvest`는 단일 결정론적 호출로 **OpenAlex**, **Crossref**, **arXiv**, **Europe PMC**에 문헌 검색을 분산 실행하고, DOI·arXiv ID·정규화 제목으로 중복을 제거하며, **Unpaywall**로 오픈액세스 PDF 링크를 해석합니다. 또한 쿼터 및 어휘 하위주제 충분성(CJK 유니그램·바이그램 포함)을 평가하고 제한된 **REP v1** 수집 실행 기록을 저장합니다.

모든 결과에는 출처, 출처 ID, `fetchedAt` 타임스탬프, 쿼리가 포함되며 소스별 오류는 빈 결과로 숨기지 않고 명시적으로 노출됩니다.

## 빠른 시작

DeepSeek Harness 프로필에 설치합니다.

```bash
dsh plugin --profile <name> add dsh-lit-harvest
```

Polite-pool 접속 및 Unpaywall DOI 조회를 위해 `mailto` 연락 주소를 설정하세요.

```yaml
mailto: you@example.org
```

채팅에서 `Use lit_search to harvest recent papers on "retrieval augmented generation" across OpenAlex and arXiv, then check coverage gaps with lit_sufficiency`처럼 시도해 보세요(OA PDF는 `lit_resolve_oa`, 다중 라운드 수집은 `lit_harvest_run` 사용).

## 핵심 기능

- **다중 소스 분산 검색 및 중복 제거(`lit_search`)**: OpenAlex, Crossref, arXiv, Europe PMC를 조회해 DOI → arXiv ID → 정규화 제목 순으로 중복을 제거하고 메타데이터와 OA 링크를 병합합니다.
- **오픈액세스 링크 해석(`lit_resolve_oa`)**: 기존 제공자 PDF URL을 유지하면서 DOI에 대해 Unpaywall을 조회합니다(`mailto` 미설정 시 `MAILTO_REQUIRED` 오류 반환).
- **결정론적 충분성 및 격차 분석(`lit_sufficiency`)**: 핵심/전체 논문 쿼터와 어휘 하위주제 커버리지(CJK 유니그램+바이그램 지원)를 평가해 `gaps[]`와 결정론적 `nextQueries[]`를 반환합니다.
- **제한된 수집 루프(`lit_harvest_run`)**: 쿼터와 하위주제가 충족되거나 `maxRounds`에 도달할 때까지 `search → sufficiency → nextQueries`를 반복하고 결정론적 실행 스냅샷(`sha256(topic, subtopics, queries, paper identifiers)[:16]`)을 저장합니다.

## 동작 방식

![dsh-lit-harvest 검색 및 충분성 파이프라인](docs/assets/dsh-lit-harvest-flow-v5-light.svg)

1. `lit_search`는 명시적 타임아웃, 호스트별 속도 제한, 리다이렉트 금지 조건으로 허용 목록의 5개 API 호스트에만 연결합니다.
2. 병합된 레코드는 `lit_sufficiency`가 설정된 `minCore`, `minTotal`, 하위주제 목록과 대조합니다.
3. `lit_harvest_run`은 최대 `maxRounds`까지 격차 기반 쿼리를 반복하고 `ctx.researchEvidence`(단독 실행 시 `.lit-harvest/runs/<runId>.json`)에 저장합니다.

## 명령, 도구 및 UI

| 도구 | 용도 |
| --- | --- |
| `lit_search` | OpenAlex, Crossref, arXiv, Europe PMC 검색 및 중복 제거·병합 |
| `lit_resolve_oa` | 제공자 메타데이터 및 Unpaywall 기반 OA PDF 링크 해석 |
| `lit_sufficiency` | 핵심/전체 쿼터와 하위주제 커버리지 검사, 격차 및 다음 쿼리 반환 |
| `lit_harvest_run` | 제한된 다중 라운드 수집 루프 실행 및 결정론적 REP 기록 저장 |

## 설정

허용된 업스트림 엔드포인트, polite-pool `mailto` 규칙, 속도 제한 및 쿼터 기본값은 [docs/configuration.md](docs/configuration.md)에 문서화되어 있습니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **엄격한 호스트 허용 목록**: `api.openalex.org`, `api.crossref.org`, `export.arxiv.org`, `www.ebi.ac.uk`, `api.unpaywall.org`에만 연결하며 HTTP 리다이렉트를 거부하고 호스트별 요청을 직렬화합니다.
- **LLM 관련성 점수·스크래핑·페이월 우회 없음**: 충분성 검사는 재계산 가능한 순수 어휘 기반이며 제공자가 공개한 OA 링크만 반환합니다.
- **역할 분담**: 전문 파싱은 `dsh-doc-anchor`, CNKI 내보내기는 `dsh-source-cnki`, 철회 논문 확인은 `dsh-retraction-watch`를 사용하세요.

## 호환성

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 호환) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · 라이선스: Apache-2.0

## 확장 및 고급 사용법

- **`dsh-sr-ledger` 및 `dsh-cite-verify`와 연계**: 수집된 논문 목록을 `dsh-sr-ledger`의 PRISMA 스크리닝에 전달하거나 `dsh-cite-verify`로 DOI를 검증할 수 있습니다.

## 자주 묻는 질문

**`lit_resolve_oa`가 `MAILTO_REQUIRED`를 반환하는 이유는 무엇인가요?**
Unpaywall은 요청 쿼리에 유효한 연락 이메일을 요구합니다. 플러그인 설정에서 `mailto`를 지정하세요.

**동일한 수집을 다시 실행하면 중복 run ID가 생성되나요?**
아니요. run ID는 `sha256(topic, subtopics, queries, paper identifiers)[:16]`로 결정론적으로 계산됩니다.

## 생태계 및 상호운용성

`dsh-lit-harvest`는 `dsh-research-core`, `dsh-doc-anchor`, `dsh-sr-ledger`, `dsh-source-cnki`, `dsh-retraction-watch`와 연동됩니다. 전체 플러그인 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm test
pnpm build
```

[Apache-2.0 License](LICENSE)로 배포됩니다. 커뮤니티 플러그인이며 DeepSeek과 공식 제휴 관계가 없습니다.
