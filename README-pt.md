# dsh-lit-harvest

**Coleta determinística de literatura multifonte em OpenAlex, Crossref, arXiv e Europe PMC — com links OA do Unpaywall, análise de lacunas de suficiência e registros de execução REP v1.**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]() [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![dsh-lit-harvest real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-lit-harvest-tool-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **2,862** (2026-11-10 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-10:2026-12-21/dsh-lit-harvest); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-lit-harvest` distribui buscas bibliográficas em **OpenAlex**, **Crossref**, **arXiv** e **Europe PMC** em uma única chamada determinística, deduplica resultados por DOI, arXiv ID e título normalizado, resolve links PDF de acesso aberto via **Unpaywall**, avalia suficiência de cotas e subtópicos lexicais (incluindo unigramas e bigramas CJK) e registra uma execução limitada de coleta **REP v1**.

Cada resultado carrega sua fonte, ID na fonte, carimbo de data/hora `fetchedAt` e consulta; erros por fonte são exibidos explicitamente em vez de se tornarem conjuntos vazios.

## Início rápido

Instale no seu perfil DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-lit-harvest
```

Configure um endereço de contato `mailto` para acesso ao pool cortês e consultas DOI no Unpaywall:

```yaml
mailto: you@example.org
```

Chame `lit_search` para consultar múltiplos registros, `lit_resolve_oa` para buscar PDFs de acesso aberto, `lit_sufficiency` para inspecionar lacunas de cobertura de subtópicos ou `lit_harvest_run` para um loop limitado de coleta em múltiplas rodadas.

## Recursos principais

- **Distribuição multifonte e deduplicação (`lit_search`)**: Consulta OpenAlex, Crossref, arXiv e Europe PMC, deduplicando por DOI → arXiv ID → título normalizado e mesclando metadados e links OA.
- **Resolução de links de acesso aberto (`lit_resolve_oa`)**: Mantém URLs PDF existentes de provedores e consulta o Unpaywall por DOI (retornando um erro tipado `MAILTO_REQUIRED` se `mailto` não estiver definido).
- **Suficiência determinística e análise de lacunas (`lit_sufficiency`)**: Avalia cotas de artigos centrais/totais e cobertura lexical de subtópicos (suportando unigramas + bigramas CJK), retornando `gaps[]` e `nextQueries[]` determinísticos.
- **Loop limitado de coleta (`lit_harvest_run`)**: Executa `search → sufficiency → nextQueries` até satisfazer cotas e subtópicos ou atingir `maxRounds`, persistindo um instantâneo determinístico da execução (`sha256(topic, subtopics, queries, paper identifiers)[:16]`).

## Como funciona

![dsh-lit-harvest search and sufficiency pipeline](docs/assets/dsh-lit-harvest-flow-v5-light.svg)

1. `lit_search` consulta apenas os cinco hosts de API na lista permitida com timeouts explícitos, limitação por host e sem redirecionamentos.
2. Os registros mesclados são avaliados por `lit_sufficiency` frente a `minCore`, `minTotal` e listas de subtópicos configuradas.
3. `lit_harvest_run` itera consultas guiadas por lacunas até `maxRounds` e salva o registro de execução em `ctx.researchEvidence` (ou `.lit-harvest/runs/<runId>.json` quando standalone).

## Comandos, ferramentas e interface

| Ferramenta | Finalidade |
| --- | --- |
| `lit_search` | Pesquisa em OpenAlex, Crossref, arXiv e Europe PMC, deduplicando e mesclando resultados |
| `lit_resolve_oa` | Resolve links PDF de acesso aberto via metadados de provedores e Unpaywall |
| `lit_sufficiency` | Verifica cotas centrais/totais e cobertura lexical de subtópicos, retornando lacunas e próximas consultas |
| `lit_harvest_run` | Executa um loop limitado de coleta em múltiplas rodadas e persiste um registro REP determinístico |

## Configuração

Todos os endpoints permitidos, regras `mailto` de pool cortês, limites de taxa e padrões de cotas estão documentados em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Lista estrita de hosts permitidos**: Conecta-se apenas a `api.openalex.org`, `api.crossref.org`, `export.arxiv.org`, `www.ebi.ac.uk` e `api.unpaywall.org`; recusa redirecionamentos HTTP e serializa requisições por host.
- **Sem pontuação de relevância por LLM, scraping ou contorno de paywall**: As verificações de suficiência são puramente lexicais e recomputáveis; apenas links OA expostos pelos provedores são retornados.
- **Responsabilidades delegadas**: Use `dsh-doc-anchor` para análise de texto completo, `dsh-source-cnki` para exportações CNKI e `dsh-retraction-watch` para triagem de retratações.

## Compatibilidade

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1` · Node.js `>=24.9.0 <25 || >=26.13.1` · OS: Windows / macOS / Linux · License: Apache-2.0
<!-- automd:compat -->

## Extensões e uso avançado

- **Combine com `dsh-sr-ledger` e `dsh-cite-verify`**: Envie listas de artigos coletados para `dsh-sr-ledger` para triagem PRISMA ou verifique DOIs via `dsh-cite-verify`.

## Perguntas frequentes

**Por que `lit_resolve_oa` retornou `MAILTO_REQUIRED`?**
O Unpaywall exige um e-mail de contato válido na consulta; configure `mailto` nas definições do plugin para ativar consultas no Unpaywall.

**Executar novamente a mesma coleta gera um ID de execução duplicado?**
Não. O ID de execução é calculado de forma determinística a partir de `sha256(topic, subtopics, queries, paper identifiers)[:16]`.

## Ecossistema e interoperabilidade

`dsh-lit-harvest` integra-se com `dsh-research-core`, `dsh-doc-anchor`, `dsh-sr-ledger`, `dsh-source-cnki` e `dsh-retraction-watch`. Veja todos os 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm test
pnpm build
```

Licenciado sob a [Licença Apache-2.0](LICENSE). Plugin comunitário, não afiliado à DeepSeek.

<!-- automd:footer -->
