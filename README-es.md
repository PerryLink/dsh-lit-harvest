<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-lit-harvest/main/docs/assets/dsh-lit-harvest-tool-card-2026-12-13.png" width="100%" alt="Tarjeta real del resultado de dsh-lit-harvest: la llamada lit_sufficiency expandida en la interfaz web de DeepSeek Harness, con sus argumentos de entrada y el informe de suficiencia (insufficient: core 1/2, total 1/4; huecos damage mechanisms y repair methods, con las consultas deterministas de la siguiente ronda; el lit_search del mismo turno fusiona en un solo registro el DOI visto por OpenAlex, Crossref, arXiv y Europe PMC)">

<sub>Captura real (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): representación de la interfaz web del resultado de <code>lit_sufficiency</code> — la entrada es los fixtures con script de los cuatro orígenes en `test/helpers.ts` del repositorio (OpenAlex / Crossref / arXiv / Europe PMC) y la salida es informe de suficiencia (insufficient: core 1/2, total 1/4; huecos damage mechanisms y repair methods, con las consultas deterministas de la siguiente ronda; el lit_search del mismo turno fusiona en un solo registro el DOI visto por OpenAlex, Crossref, arXiv y Europe PMC). La sesión es un fixture construido a partir de la salida real de la herramienta y cargado por el host, no un mockup.</sub>

# dsh-lit-harvest

**Busca en cuatro índices, resuelve PDFs de acceso abierto y detente cuando la evidencia es suficiente — de forma determinista.**

*OpenAlex + Crossref + arXiv + Europe PMC en una sola llamada, Unpaywall para enlaces OA, cuota + cobertura de subtemas con gaps explícitos, y un bucle de recolección acotado cuyo registro de ejecución aterriza en REP. Sin LLM en el bucle, sin scraping, sin saltarse paywalls.*

Última verificación: DeepSeek Harness `dsh-v0.3.0-rc.1` (2026-12-12).

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()
[![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

</div>

---

## Qué hace

| Herramienta | Trabajo |
|---|---|
| `lit_search` | Despliega la búsqueda a los orígenes pedidos, deduplica por DOI → arXiv id → título normalizado, fusiona campos de origen/PDF y reporta errores por origen |
| `lit_resolve_oa` | Conserva los enlaces que un origen ya dio; busca DOIs en Unpaywall (requiere `mailto`); reporta fallos por ítem |
| `lit_sufficiency` | Cuota (core/total) + cobertura de subtemas sobre título/abstract/keywords, unigramas + bigramas CJK; devuelve `gaps[]` y `nextQueries[]` |
| `lit_harvest_run` | Bucle acotado: búsqueda → suficiencia → siguiente ronda guiada por gaps; se detiene al alcanzar suficiencia o `maxRounds`; persiste un registro de ejecución |

Cada hit lleva su origen, su id de origen, `fetchedAt` y la query que lo encontró. Un fallo de un origen se reporta como `{source, code, message}` y nunca se convierte en un conjunto de resultados vacío.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-lit-harvest-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-lit-harvest/main/docs/assets/dsh-lit-harvest-flow-v5-light.svg" width="100%" alt="dsh-lit-harvest estructura: una query se despliega a OpenAlex, Crossref, arXiv y Europe PMC, los hits se fusionan por DOI, luego arXiv id y luego título normalizado, la cuota y la cobertura de subtemas producen gaps explícitos y queries de la siguiente ronda, y el bucle acotado persiste un registro REP de la ejecución; las etiquetas dentro del diagrama son los nombres reales de herramientas y campos">
</picture>

*Estructura: búsqueda → fusión → suficiencia; `sufficiency` y el registro de ejecución son las dos salidas, y `lit_harvest_run` sigue iterando hasta que la cuota y la cobertura de subtemas se satisfacen o se alcanza `maxRounds`. Las etiquetas dentro del diagrama son los nombres reales de herramientas y campos, así que la misma imagen sirve para los cinco idiomas.*

El hero del README es ahora una **captura real de la tarjeta de resultado de la herramienta**, `docs/assets/dsh-lit-harvest-tool-card-2026-12-13.png`: `lit_sufficiency` se ejecutó de verdad sobre los fixtures con script de los cuatro orígenes en `test/helpers.ts` del repositorio (OpenAlex / Crossref / arXiv / Europe PMC) (ejecución local de `tool.execute()` + `tool.output.render()`; las entradas y respuestas de los proveedores vienen de fixtures del repositorio o recursos incluidos, y la construcción de la entrada está registrada en el `capture.json` contiguo); su salida se convirtió con `make-session.mjs` en una sesión fixture v4 validada por el host, la renderizó la interfaz web de DSH dsh-v0.3.0-rc.1 en un `DSH_HOME` aislado y se capturó con Playwright (2026-12-13; tubería de captura: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)). Los banners hero antiguos generados, el diagrama de flujo y las imágenes de demostración permanecen en `docs/assets/` para enlaces externos y siguen siendo mockups ilustrativos.

## Fuentes de datos

| Origen | Query | Enlace OA |
|---|---|---|
| OpenAlex | `api.openalex.org/works` | `best_oa_location.pdf_url` |
| Crossref | `api.crossref.org/works` | solo landing page |
| arXiv | `export.arxiv.org/api/query` | `link[title=pdf]` |
| Europe PMC | `www.ebi.ac.uk/europepmc/rest/search` | PDF de `fullTextUrlList` |
| Unpaywall | `api.unpaywall.org/v2/{doi}` | `best_oa_location` + `oa_locations` |

Solo se permiten estos cinco hosts. Se rechazan las redirecciones, los timeouts son explícitos y las peticiones se serializan por host con un intervalo.

## Instalación

```sh
dsh plugin --profile <name> add dsh-lit-harvest
dsh --profile <name> --dump-config | grep dsh-lit-harvest
```

Configura una dirección de contacto antes de resolver DOIs:

```yaml
mailto: you@example.org
```

`mailto` es opcional para la búsqueda (OpenAlex/Crossref solo pierden el beneficio del polite pool) y **obligatorio** para las búsquedas de DOI en Unpaywall; si falta, es un resultado tipado `MAILTO_REQUIRED`, no una lista de enlaces vacía silenciosa.

## Registro de recolección

`lit_harvest_run` persiste una instantánea JSON por ejecución:

```text
topic, subtopics, generatedAt, plugin/version, settings,
rounds[{round, query, found, newPapers, sufficient, gaps, perSource, errors}],
papers[] (merged, deduplicated),
sufficiency{coreCount, totalCount, minCore, minTotal, coverage[], gaps[], nextQueries[]}
```

- `ctx.researchEvidence` montado → un elemento de evidencia REP (tipo de medio `application/json`) con una comprobación `source-status`.
- No montado → `<root>/runs/<runId>.json` (por defecto `.lit-harvest`).
- `persist: false` → no se escribe nada.

El run id es `sha256(topic, subtopics, queries, paper identifiers)[:16]`, así que repetir la misma búsqueda produce el mismo id.

## Qué no hace

- **Sin juicio de relevancia por LLM.** Cuota, cobertura y gaps son léxicos y recalculables; el reranking semántico queda fuera de alcance.
- **Sin descarga ni parseo de texto completo.** Eso es `dsh-doc-anchor`; este plugin devuelve enlaces.
- **Sin scraping de CNKI.** La literatura china pasa por las exportaciones de `dsh-source-cnki`.
- **Sin saltarse paywalls.** Solo los enlaces OA que los proveedores exponen.
- **Sin comprobación de retractaciones.** Eso es `dsh-retraction-watch`.
- **Sin reparación silenciosa.** Un origen fallido queda en `errors[]`; una ejecución parcial se etiqueta como parcial.

## Compatibilidad

| | |
|---|---|
| DeepSeek Harness | `dsh-v0.3.0-rc.1` (verificado 2026-12-12); `engines.dsh`: `>=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0`; los rangos de peers DSH están en `package.json`. |
| Node | `^22.19.0 \|\| >=24.9.0` (probado en `24.22.1`), solo ESM |
| Peers | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 || ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 || ~3.20.0-alpha.3` |
| Dependencias en tiempo de ejecución | **cero** |

## Configuración

| Clave | Valor por defecto | Significado |
|---|---|---|
| `enabled` | `true` | `false` no monta nada |
| `root` | `.lit-harvest` | raíz de respaldo para los registros de ejecución |
| `mailto` | — | contacto del polite pool; obligatorio para Unpaywall |
| `userAgent` | `dsh-lit-harvest/0.1.0 (…)` | se envía a cada origen |
| `timeoutMs` | `15000` | plazo por petición |
| `minIntervalMs` | `150` | intervalo por host |
| `retries` | `1` | reintentos para 429/503 |
| `maxResults` | `25` | tope por origen para `lit_search` |
| `maxRounds` / `perRound` | `3` / `10` | límites del bucle de recolección |
| `minCore` / `minTotal` | `5` / `10` | cuotas por defecto |

## Desarrollo

![Suite de pruebas de dsh-lit-harvest: una mockup ilustrativo (salida real renderizada) de los 6 archivos de prueba — 4 pruebas de suficiencia, 3 de paquete, 3 de fusión/dedupe, 6 de runtime, 5 de proveedores y el contrato de montaje pasan](https://raw.githubusercontent.com/PerryLink/dsh-lit-harvest/main/docs/assets/dsh-lit-harvest-demo.gif)

*Animado: la salida real de `pnpm test` el 2026-11-21 (6 archivos de prueba, 22 pruebas, HTTP con guion — sin red). El plugin no tiene CLI, así que su propia suite es la ejecución — cuatro orígenes parseados, un DOI fusionado, gaps y el registro de ejecución.*

```sh
pnpm install
pnpm run check:lockfile
pnpm typecheck
pnpm test
pnpm build
pnpm verify:package
```

El lockfile se commitea exactamente como lo escribe `pnpm install --lockfile-only` (dos documentos: el documento del gestor de paquetes de pnpm y después el documento del proyecto), así que una instalación local no lo reescribe. `pnpm run check:lockfile` falla cuando el lockfile se desvía de `package.json` o pierde esa forma.

Las pruebas usan un cliente HTTP con guion y fixtures inline; no hace falta red.

## Licencia

Apache-2.0. Ver [LICENSE](LICENSE).

## Familia y agradecimientos

<details>
<summary>Desplegar todos los plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver el README del repositorio |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver el README del repo |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
