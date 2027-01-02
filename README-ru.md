# dsh-lit-harvest

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Детерминированный многоисточниковый сбор литературы из OpenAlex, Crossref, arXiv и Europe PMC — с OA-ссылками Unpaywall, анализом пробелов полноты и записями запусков REP v1.**

![Карточка результата dsh-lit-harvest в DeepSeek Harness Web UI](docs/assets/dsh-lit-harvest-tool-card-2026-12-13.png)

### Попробуйте сначала это

> Используй `lit_search` для сбора свежих статей по retrieval-augmented generation из OpenAlex и arXiv, затем проверь пробелы охвата через `lit_sufficiency`.

## Обзор

`dsh-lit-harvest` выполняет параллельный поиск по **OpenAlex**, **Crossref**, **arXiv** и **Europe PMC** в одном детерминированном вызове, удаляет дубликаты по DOI, arXiv ID и нормализованному заголовку, находит PDF-ссылки открытого доступа через **Unpaywall**, оценивает выполнение квот и лексическое покрытие подтем (включая униграммы и биграммы CJK) и сохраняет ограниченный журнал запуска **REP v1**.

Каждый результат содержит источник, ID в источнике, метку `fetchedAt` и запрос; ошибки отдельных источников возвращаются явно, а не маскируются пустыми списками.

## Быстрый старт

Установите плагин в ваш профиль DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-lit-harvest
```

Укажите контактный адрес `mailto` для polite pool и запросов DOI в Unpaywall:

```yaml
mailto: you@example.org
```

Попробуйте запрос в чате: `Use lit_search to harvest recent papers on "retrieval augmented generation" across OpenAlex and arXiv, then check coverage gaps with lit_sufficiency` (`lit_resolve_oa` для OA PDF или `lit_harvest_run` для многораундового сбора).

## Основные возможности

- **Многоисточниковый поиск и дедупликация (`lit_search`)**: опрашивает OpenAlex, Crossref, arXiv и Europe PMC, устраняет дубликаты по DOI → arXiv ID → нормализованному заголовку и объединяет метаданные и OA-ссылки.
- **Разрешение ссылок открытого доступа (`lit_resolve_oa`)**: сохраняет имеющиеся PDF-ссылки источников и запрашивает Unpaywall по DOI (возвращает `MAILTO_REQUIRED`, если `mailto` не задан).
- **Детерминированный анализ полноты и пробелов (`lit_sufficiency`)**: проверяет квоты основных/общих публикаций и лексическое покрытие подтем (включая CJK-униграммы и биграммы), возвращая `gaps[]` и `nextQueries[]`.
- **Ограниченный цикл сбора (`lit_harvest_run`)**: выполняет `search → sufficiency → nextQueries` до выполнения условий или `maxRounds` и сохраняет детерминированный снимок (`sha256(topic, subtopics, queries, paper identifiers)[:16]`).

## Как это работает

![Конвейер поиска и оценки полноты dsh-lit-harvest](docs/assets/dsh-lit-harvest-flow-v5-light.svg)

1. `lit_search` подключается только к пяти разрешённым API-хостам с явными таймаутами, ограничением частоты по хосту и запретом редиректов.
2. Объединённые записи проверяются `lit_sufficiency` по `minCore`, `minTotal` и списку подтем.
3. `lit_harvest_run` выполняет запросы по пробелам до `maxRounds` и сохраняет запись в `ctx.researchEvidence` (или `.lit-harvest/runs/<runId>.json` в автономном режиме).

## Команды, инструменты и интерфейс

| Инструмент | Назначение |
| --- | --- |
| `lit_search` | Поиск в OpenAlex, Crossref, arXiv и Europe PMC с дедупликацией и слиянием |
| `lit_resolve_oa` | Разрешение ссылок на открытые PDF через метаданные и Unpaywall |
| `lit_sufficiency` | Проверка квот и лексического охвата подтем, выдача пробелов и следующих запросов |
| `lit_harvest_run` | Ограниченный многораундовый цикл сбора и сохранение детерминированной записи REP |

## Конфигурация

Все разрешённые конечные точки, правила polite pool `mailto`, лимиты частоты и квоты по умолчанию описаны в [docs/configuration.md](docs/configuration.md).

## Границы безопасности, разрешения и известные ограничения

- **Строгий белый список хостов**: подключается только к `api.openalex.org`, `api.crossref.org`, `export.arxiv.org`, `www.ebi.ac.uk` и `api.unpaywall.org`; отклоняет HTTP-редиректы и сериализует запросы по хосту.
- **Без LLM-ранжирования, скрапинга и обхода пейволлов**: проверка полноты чисто лексическая и воспроизводимая; возвращаются только открытые OA-ссылки провайдеров.
- **Разделение ролей**: для разбора полных текстов используйте `dsh-doc-anchor`, для экспортов CNKI — `dsh-source-cnki`, для проверки отзывов статей — `dsh-retraction-watch`.

## Совместимость

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (совместимо с режимом PTC по умолчанию `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · ОС: Windows / macOS / Linux · Лицензия: Apache-2.0

## Расширения и продвинутое использование

- **Связка с `dsh-sr-ledger` и `dsh-cite-verify`**: передайте собранные списки в `dsh-sr-ledger` для PRISMA-скрининга или проверьте DOI через `dsh-cite-verify`.

## Частые вопросы

**Почему `lit_resolve_oa` вернул `MAILTO_REQUIRED`?**
Unpaywall требует действующий адрес электронной почты в запросе; укажите `mailto` в настройках плагина.

**Создаст ли повторный запуск такого же сбора дублирующий run ID?**
Нет. Идентификатор запуска вычисляется детерминированно как `sha256(topic, subtopics, queries, paper identifiers)[:16]`.

## Экосистема и совместимость

`dsh-lit-harvest` работает с `dsh-research-core`, `dsh-doc-anchor`, `dsh-sr-ledger`, `dsh-source-cnki` и `dsh-retraction-watch`. Полный список плагинов см. в [docs/family.md](docs/family.md).

## Разработка и лицензия

```bash
pnpm install
pnpm test
pnpm build
```

Распространяется по лицензии [Apache-2.0](LICENSE). Плагин сообщества, не аффилирован с DeepSeek.
