# dsh-lit-harvest

**Recolección determinista de literatura multifuente en OpenAlex, Crossref, arXiv y Europe PMC — con enlaces OA de Unpaywall, análisis de brechas de suficiencia y registros de ejecución REP v1.**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]() [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![dsh-lit-harvest real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-lit-harvest-tool-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **2,862** (2026-11-10 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-10:2026-12-21/dsh-lit-harvest); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-lit-harvest` distribuye búsquedas bibliográficas en **OpenAlex**, **Crossref**, **arXiv** y **Europe PMC** en una sola llamada determinista, deduplica resultados por DOI, arXiv ID y título normalizado, resuelve enlaces PDF de acceso abierto mediante **Unpaywall**, evalúa la suficiencia de cuotas y subtemas léxicos (incluidos unigramas y bigramas CJK) y registra una ejecución acotada de recolección **REP v1**.

Cada resultado lleva su fuente, ID de fuente, marca temporal `fetchedAt` y consulta; los errores por fuente se exponen explícitamente en lugar de convertirse en conjuntos de resultados vacíos.

## Inicio rápido

Instala en tu perfil de DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-lit-harvest
```

Configura una dirección de contacto `mailto` para acceso al pool cortés y consultas DOI de Unpaywall:

```yaml
mailto: you@example.org
```

Llama a `lit_search` para consultar múltiples registros, `lit_resolve_oa` para buscar PDFs de acceso abierto, `lit_sufficiency` para inspeccionar brechas de cobertura de subtemas o `lit_harvest_run` para un bucle acotado de recolección multirronda.

## Capacidades principales

- **Distribución multifuente y deduplicación (`lit_search`)**: Consulta OpenAlex, Crossref, arXiv y Europe PMC, deduplicando por DOI → arXiv ID → título normalizado y fusionando metadatos y enlaces OA.
- **Resolución de enlaces de acceso abierto (`lit_resolve_oa`)**: Conserva URLs PDF existentes de proveedores y consulta Unpaywall por DOI (devolviendo un error tipado `MAILTO_REQUIRED` si `mailto` no está configurado).
- **Suficiencia determinista y análisis de brechas (`lit_sufficiency`)**: Evalúa cuotas de artículos centrales/totales y cobertura léxica de subtemas (admitiendo unigramas + bigramas CJK), devolviendo `gaps[]` y `nextQueries[]` deterministas.
- **Bucle acotado de recolección (`lit_harvest_run`)**: Ejecuta `search → sufficiency → nextQueries` hasta satisfacer cuotas y subtemas o alcanzar `maxRounds`, persistiendo una instantánea de ejecución determinista (`sha256(topic, subtopics, queries, paper identifiers)[:16]`).

## Cómo funciona

![dsh-lit-harvest search and sufficiency pipeline](docs/assets/dsh-lit-harvest-flow-v5-light.svg)

1. `lit_search` consulta únicamente los cinco hosts de API en lista blanca con tiempos de espera explícitos, limitación por host y sin redirecciones.
2. Los registros fusionados son evaluados por `lit_sufficiency` frente a `minCore`, `minTotal` y las listas de subtemas configuradas.
3. `lit_harvest_run` itera consultas guiadas por brechas hasta `maxRounds` y guarda el registro de ejecución en `ctx.researchEvidence` (o `.lit-harvest/runs/<runId>.json` en modo independiente).

## Comandos, herramientas e interfaz

| Herramienta | Propósito |
| --- | --- |
| `lit_search` | Busca en OpenAlex, Crossref, arXiv y Europe PMC, deduplicando y fusionando resultados |
| `lit_resolve_oa` | Resuelve enlaces PDF de acceso abierto mediante metadatos de proveedores y Unpaywall |
| `lit_sufficiency` | Comprueba cuotas centrales/totales y cobertura léxica de subtemas, devolviendo brechas y siguientes consultas |
| `lit_harvest_run` | Ejecuta un bucle acotado de recolección multirronda y persiste un registro de ejecución REP determinista |

## Configuración

Todos los endpoints permitidos, reglas `mailto` de pool cortés, límites de tasa y valores por defecto de cuotas están documentados en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Lista blanca estricta de hosts**: Solo se conecta a `api.openalex.org`, `api.crossref.org`, `export.arxiv.org`, `www.ebi.ac.uk` y `api.unpaywall.org`; rechaza redirecciones HTTP y serializa solicitudes por host.
- **Sin puntuación de relevancia por LLM, scraping ni evasión de muros de pago**: Las comprobaciones de suficiencia son puramente léxicas y recalculables; solo se devuelven enlaces OA expuestos por proveedores.
- **Responsabilidades delegadas**: Usa `dsh-doc-anchor` para análisis de texto completo, `dsh-source-cnki` para exportaciones de CNKI y `dsh-retraction-watch` para detección de retractaciones.

## Compatibilidad

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1` · Node.js `>=24.9.0 <25 || >=26.13.1` · OS: Windows / macOS / Linux · License: Apache-2.0
<!-- automd:compat -->

## Extensiones y uso avanzado

- **Combínalo con `dsh-sr-ledger` y `dsh-cite-verify`**: Alimenta listas de artículos recolectados a `dsh-sr-ledger` para cribado PRISMA o verifica DOIs mediante `dsh-cite-verify`.

## Preguntas frecuentes

**¿Por qué devolvió `lit_resolve_oa` el error `MAILTO_REQUIRED`?**
Unpaywall requiere un correo electrónico de contacto válido en la consulta; configura `mailto` en los ajustes del complemento para habilitar búsquedas en Unpaywall.

**¿Volver a ejecutar la misma recolección genera un ID de ejecución duplicado?**
No. El ID de ejecución se calcula de forma determinista a partir de `sha256(topic, subtopics, queries, paper identifiers)[:16]`.

## Ecosistema e interoperabilidad

`dsh-lit-harvest` se integra con `dsh-research-core`, `dsh-doc-anchor`, `dsh-sr-ledger`, `dsh-source-cnki` y `dsh-retraction-watch`. Consulta los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm test
pnpm build
```

Licenciado bajo la [Licencia Apache-2.0](LICENSE). Complemento comunitario, no afiliado a DeepSeek.

<!-- automd:footer -->
