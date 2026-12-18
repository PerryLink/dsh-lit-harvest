<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-lit-harvest/main/docs/assets/dsh-lit-harvest-tool-card-2026-12-13.png" width="100%" alt="dsh-lit-harvest का वास्तविक टूल-परिणाम कार्ड: DeepSeek Harness Web UI में lit_sufficiency कॉल खुला हुआ, उसके इनपुट आर्ग्युमेंट और sufficiency रिपोर्ट (insufficient: core 1/2, total 1/4; gaps damage mechanisms और repair methods, साथ में अगली राउंड की deterministic queries; उसी टर्न का lit_search OpenAlex, Crossref, arXiv और Europe PMC द्वारा देखे गए एक ही DOI को एक record में merge करता है)">

<sub>वास्तविक स्क्रीनशॉट (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): <code>lit_sufficiency</code> टूल-परिणाम का Web UI रेंडर — इनपुट रिपॉज़िटरी के `test/helpers.ts` में चारों स्रोतों के scripted fixtures (OpenAlex / Crossref / arXiv / Europe PMC) है और आउटपुट sufficiency रिपोर्ट (insufficient: core 1/2, total 1/4; gaps damage mechanisms और repair methods, साथ में अगली राउंड की deterministic queries; उसी टर्न का lit_search OpenAlex, Crossref, arXiv और Europe PMC द्वारा देखे गए एक ही DOI को एक record में merge करता है)। सत्र वास्तविक टूल-आउटपुट से बनाए fixture से लोड हुआ, कोई mockup नहीं।</sub>

# dsh-lit-harvest

**चार इंडेक्स खोजें, open-access PDFs resolve करें, और जब प्रमाण पर्याप्त हो तो रुकें — पूरी तरह deterministic।**

*OpenAlex + Crossref + arXiv + Europe PMC एक ही कॉल में, OA links के लिए Unpaywall, स्पष्ट gaps के साथ quota + subtopic coverage, और एक सीमित harvest loop जिसका run record REP में जाता है। loop में कोई LLM नहीं, कोई scraping नहीं, paywall bypass नहीं।*

अंतिम सत्यापन: DeepSeek Harness `dsh-v0.3.0-rc.4` (2026-12-18).

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()
[![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

</div>

---

## यह क्या करता है

| टूल | काम |
|---|---|
| `lit_search` | मांगे गए स्रोतों पर खोज फैलाता है, DOI → arXiv id → सामान्यीकृत शीर्षक से dedupe करता है, source/PDF fields merge करता है, प्रति-स्रोत errors बताता है |
| `lit_resolve_oa` | स्रोत ने जो links पहले ही दिए उन्हें रखता है; Unpaywall में DOIs खोजता है (`mailto` आवश्यक); प्रति-item विफलताएँ बताता है |
| `lit_sufficiency` | शीर्षक/abstract/keywords पर quota (core/total) + subtopic coverage, CJK unigrams + bigrams; `gaps[]` और `nextQueries[]` लौटाता है |
| `lit_harvest_run` | सीमित loop: search → sufficiency → gaps-चालित अगला round; sufficiency या `maxRounds` पर रुकता है; एक run record persist करता है |

हर hit अपना source, source id, `fetchedAt` और उसे खोजने वाली query साथ रखता है। किसी स्रोत की विफलता `{source, code, message}` के रूप में दर्ज होती है और कभी खाली परिणाम-समुच्चय नहीं बनती।

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-lit-harvest-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-lit-harvest/main/docs/assets/dsh-lit-harvest-flow-v5-light.svg" width="100%" alt="dsh-lit-harvest संरचना: एक query OpenAlex, Crossref, arXiv और Europe PMC तक फैलती है, hits पहले DOI से, फिर arXiv id से, फिर सामान्यीकृत शीर्षक से merge होते हैं, quota और subtopic coverage स्पष्ट gaps व अगले round की queries देते हैं, और सीमित loop एक REP run record persist करता है; आरेख के भीतर के लेबल असली tool और field नाम हैं">
</picture>

*संरचना: search → merge → suffice; `sufficiency` और run record दो outputs हैं, और `lit_harvest_run` तब तक दोहराता है जब तक quota व subtopic coverage संतुष्ट न हों या `maxRounds` न पहुँच जाए। आरेख के भीतर के लेबल असली tool और field नाम हैं, इसलिए एक ही चित्र पाँचों भाषाओं के लिए है।*

README का hero अब **वास्तविक टूल-परिणाम स्क्रीनशॉट** है, `docs/assets/dsh-lit-harvest-tool-card-2026-12-13.png`: `lit_sufficiency` रिपॉज़िटरी के `test/helpers.ts` में चारों स्रोतों के scripted fixtures (OpenAlex / Crossref / arXiv / Europe PMC) पर वास्तव में चलाया गया (स्थानीय रूप से `tool.execute()` + `tool.output.render()`; इनपुट और provider उत्तर रिपॉज़िटरी के टेस्ट fixtures या बंडल संसाधनों से हैं, और इनपुट निर्माण पास के `capture.json` में दर्ज है); इसका आउटपुट `make-session.mjs` से होस्ट द्वारा सत्यापित v4 सत्र fixture बनाया गया, अलग `DSH_HOME` में DSH dsh-v0.3.0-rc.1 Web UI ने उसे रेंडर किया और Playwright से स्क्रीनशॉट लिया गया (2026-12-13; कैप्चर पाइपलाइन: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md))। पुराने प्रोग्रामेटिक hero, फ़्लो डायग्राम और डेमो चित्र बाहरी लिंक के लिए `docs/assets/` में बने रहते हैं और इलस्ट्रेटिव mockups ही हैं।

## डेटा स्रोत

| स्रोत | Query | OA link |
|---|---|---|
| OpenAlex | `api.openalex.org/works` | `best_oa_location.pdf_url` |
| Crossref | `api.crossref.org/works` | केवल landing page |
| arXiv | `export.arxiv.org/api/query` | `link[title=pdf]` |
| Europe PMC | `www.ebi.ac.uk/europepmc/rest/search` | `fullTextUrlList` का PDF |
| Unpaywall | `api.unpaywall.org/v2/{doi}` | `best_oa_location` + `oa_locations` |

केवल यही पाँच hosts अनुमत हैं। redirects अस्वीकार होते हैं, timeouts स्पष्ट हैं, और requests हर host के लिए अंतराल के साथ क्रमबद्ध होती हैं।

## इंस्टॉल

```sh
dsh plugin --profile <name> add dsh-lit-harvest
dsh --profile <name> --dump-config | grep dsh-lit-harvest
```

DOIs resolve करने से पहले संपर्क पता सेट करें:

```yaml
mailto: you@example.org
```

`mailto` खोज के लिए वैकल्पिक है (OpenAlex/Crossref बस polite pool का लाभ खो देते हैं) और Unpaywall DOI lookups के लिए **आवश्यक** है; न होने पर यह typed `MAILTO_REQUIRED` परिणाम है, चुपचाप खाली link सूची नहीं।

## हार्वेस्ट रिकॉर्ड

`lit_harvest_run` प्रति run एक JSON snapshot persist करता है:

```text
topic, subtopics, generatedAt, plugin/version, settings,
rounds[{round, query, found, newPapers, sufficient, gaps, perSource, errors}],
papers[] (merged, deduplicated),
sufficiency{coreCount, totalCount, minCore, minTotal, coverage[], gaps[], nextQueries[]}
```

- `ctx.researchEvidence` mounted → `source-status` check के साथ एक REP evidence item (media type `application/json`)।
- mounted नहीं → `<root>/runs/<runId>.json` (डिफ़ॉल्ट `.lit-harvest`)।
- `persist: false` → कुछ भी नहीं लिखा जाता।

run id `sha256(topic, subtopics, queries, paper identifiers)[:16]` है, इसलिए वही खोज दोहराने पर वही id मिलती है।

## यह क्या नहीं करता

- **LLM से relevance का फ़ैसला नहीं।** quota, coverage और gaps lexical तथा पुनर्गणनीय हैं; semantic reranking दायरे से बाहर है।
- **full-text download या parsing नहीं।** वह `dsh-doc-anchor` का काम है; यह plugin केवल links देता है।
- **CNKI scraping नहीं।** चीनी साहित्य `dsh-source-cnki` के exports से आता है।
- **paywall bypass नहीं।** केवल वे OA links जो providers खुद देते हैं।
- **retraction जाँच नहीं।** वह `dsh-retraction-watch` का काम है।
- **चुपचाप सुधार नहीं।** विफल स्रोत `errors[]` में रहता है; आंशिक run आंशिक के रूप में चिह्नित होती है।

## अनुकूलता

| | |
|---|---|
| DeepSeek Harness | `dsh-v0.3.0-rc.4` (2026-12-18 को सत्यापित); `engines.dsh`: `>=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0`; DSH peer श्रेणियाँ `package.json` में हैं। |
| Node | `^22.19.0 \|\| >=24.9.0` (`24.22.1` पर परीक्षित), केवल ESM |
| Peers | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 || ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 || ~3.20.0-alpha.3` |
| runtime dependencies | **शून्य** |

## कॉन्फ़िगरेशन

| Key | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `enabled` | `true` | `false` होने पर कुछ भी mount नहीं होता |
| `root` | `.lit-harvest` | run records के लिए fallback जड़ |
| `mailto` | — | polite pool संपर्क; Unpaywall के लिए आवश्यक |
| `userAgent` | `dsh-lit-harvest/0.1.0 (…)` | हर स्रोत को भेजा जाता है |
| `timeoutMs` | `15000` | प्रति request समय-सीमा |
| `minIntervalMs` | `150` | प्रति host अंतराल |
| `retries` | `1` | 429/503 के लिए पुनः प्रयास |
| `maxResults` | `25` | `lit_search` का प्रति-स्रोत टोप |
| `maxRounds` / `perRound` | `3` / `10` | harvest loop की सीमाएँ |
| `minCore` / `minTotal` | `5` / `10` | डिफ़ॉल्ट quotas |

## डेवलपमेंट

![dsh-lit-harvest टेस्ट सूट: 6 टेस्ट फ़ाइलों की इलस्ट्रेटिव मॉकअप — 4 sufficiency टेस्ट, 3 package टेस्ट, 3 merge/dedupe टेस्ट, 6 runtime टेस्ट, 5 provider टेस्ट और mount contract सभी पास](https://raw.githubusercontent.com/PerryLink/dsh-lit-harvest/main/docs/assets/dsh-lit-harvest-demo.gif)

*एनिमेटेड: 2026-11-21 की असली `pnpm test` output (6 टेस्ट फ़ाइलें, 22 टेस्ट, scripted HTTP — कोई नेटवर्क नहीं)। इस plugin का CLI नहीं है, इसलिए उसका अपना suite ही वह रन है — चार स्रोत parse हुए, एक DOI merge हुआ, gaps और run record।*

```sh
pnpm install
pnpm run check:lockfile
pnpm typecheck
pnpm test
pnpm build
pnpm verify:package
```

lockfile ठीक वैसे ही commit होता है जैसे `pnpm install --lockfile-only` उसे लिखता है (दो दस्तावेज़: pnpm का अपना package-manager दस्तावेज़, फिर project दस्तावेज़), इसलिए स्थानीय install उसे दोबारा नहीं लिखता। `pnpm run check:lockfile` तब विफल होता है जब lockfile `package.json` से हट जाए या वह रूप खो दे।

टेस्ट scripted HTTP client और inline fixtures का उपयोग करते हैं; किसी नेटवर्क की आवश्यकता नहीं।

## लाइसेंस

Apache-2.0. देखें [LICENSE](LICENSE).

## परिवार और आभार

<details>
<summary>सभी प्लगइन खोलें</summary>

| प्लगइन | स्थिति |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
