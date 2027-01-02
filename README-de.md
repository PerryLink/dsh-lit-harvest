# dsh-lit-harvest

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Deterministisches Multi-Quellen-Literatur-Harvesting über OpenAlex, Crossref, arXiv und Europe PMC — mit Unpaywall-OA-Links, Abdeckungslücken-Analyse und REP-v1-Laufprotokollen.**

![dsh-lit-harvest Tool-Ergebniskarte in der DeepSeek Harness Web UI](docs/assets/dsh-lit-harvest-tool-card-2026-12-13.png)

### Zuerst ausprobieren

> Nutze `lit_search`, um aktuelle Arbeiten zu Retrieval-Augmented Generation über OpenAlex und arXiv zu sammeln, und prüfe anschließend mit `lit_sufficiency` auf Abdeckungslücken.

## Überblick

`dsh-lit-harvest` verteilt Literatursuchen in einem deterministischen Aufruf auf **OpenAlex**, **Crossref**, **arXiv** und **Europe PMC**, dedupliziert Treffer nach DOI, arXiv-ID und normalisiertem Titel, löst Open-Access-PDF-Links über **Unpaywall** auf, bewertet Quoten- und lexikalische Teilthemen-Abdeckung (inkl. CJK-Unigrammen und -Bigrammen) und speichert ein begrenztes **REP-v1**-Laufprotokoll.

Jeder Treffer trägt Quelle, Quell-ID, `fetchedAt`-Zeitstempel und Suchanfrage; quellspezifische Fehler werden explizit ausgewiesen statt als leere Ergebnismengen getarnt.

## Schnellstart

In deinem DeepSeek-Harness-Profil installieren:

```bash
dsh plugin --profile <name> add dsh-lit-harvest
```

Konfiguriere eine `mailto`-Kontaktadresse für Polite-Pool-Zugriff und Unpaywall-DOI-Abfragen:

```yaml
mailto: you@example.org
```

Teste im Chat: `Use lit_search to harvest recent papers on "retrieval augmented generation" across OpenAlex and arXiv, then check coverage gaps with lit_sufficiency` (nutze `lit_resolve_oa` für OA-PDFs oder `lit_harvest_run` für mehrstufiges Harvesting).

## Kernfunktionen

- **Multi-Quellen-Suche & Deduplizierung (`lit_search`)**: Fragt OpenAlex, Crossref, arXiv und Europe PMC ab, dedupliziert nach DOI → arXiv-ID → normalisiertem Titel und führt Metadaten sowie OA-Links zusammen.
- **Open-Access-Auflösung (`lit_resolve_oa`)**: Behält bestehende Anbieter-PDF-URLs bei und fragt Unpaywall nach DOIs ab (liefert `MAILTO_REQUIRED`, falls `mailto` fehlt).
- **Deterministische Vollständigkeits- & Lückenanalyse (`lit_sufficiency`)**: Prüft Kern-/Gesamtquoten und lexikalische Teilthemen-Abdeckung (inkl. CJK-Unigramme + Bigramme) und liefert `gaps[]` sowie deterministische `nextQueries[]`.
- **Begrenzte Harvesting-Schleife (`lit_harvest_run`)**: Führt `search → sufficiency → nextQueries` bis zur Erfüllung oder `maxRounds` aus und speichert einen deterministischen Snapshot (`sha256(topic, subtopics, queries, paper identifiers)[:16]`).

## Funktionsweise

![dsh-lit-harvest Such- und Vollständigkeits-Pipeline](docs/assets/dsh-lit-harvest-flow-v5-light.svg)

1. `lit_search` kontaktiert ausschließlich die fünf freigegebenen API-Hosts mit expliziten Timeouts, Host-Drosselung und ohne Weiterleitungen.
2. Zusammengeführte Datensätze werden von `lit_sufficiency` gegen `minCore`, `minTotal` und Teilthemen geprüft.
3. `lit_harvest_run` iteriert lückengetriebene Abfragen bis `maxRounds` und speichert das Protokoll in `ctx.researchEvidence` (bzw. `.lit-harvest/runs/<runId>.json` im Einzelbetrieb).

## Befehle, Tools & UI

| Tool | Zweck |
| --- | --- |
| `lit_search` | Durchsucht OpenAlex, Crossref, arXiv und Europe PMC inkl. Deduplizierung |
| `lit_resolve_oa` | Löst Open-Access-PDF-Links über Anbietermetadaten und Unpaywall auf |
| `lit_sufficiency` | Prüft Quoten und Teilthemen-Abdeckung, liefert Lücken und Folgeabfragen |
| `lit_harvest_run` | Führt eine begrenzte Mehrrunden-Suche aus und speichert ein REP-Protokoll |

## Konfiguration

Alle erlaubten Endpunkte, Polite-Pool-`mailto`-Regeln, Ratenbegrenzungen und Quoten-Defaults sind in [docs/configuration.md](docs/configuration.md) dokumentiert.

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Strikte Host-Allowlist**: Verbindet sich nur mit `api.openalex.org`, `api.crossref.org`, `export.arxiv.org`, `www.ebi.ac.uk` und `api.unpaywall.org`; lehnt HTTP-Redirects ab und serialisiert Anfragen je Host.
- **Kein LLM-Relevanz-Scoring, Scraping oder Paywall-Umgehung**: Vollständigkeitsprüfungen sind rein lexikalisch und reproduzierbar; es werden nur vom Anbieter freigegebene OA-Links zurückgegeben.
- **Klare Aufgabenteilung**: Nutze `dsh-doc-anchor` für Volltext-Parsing, `dsh-source-cnki` für CNKI-Exporte und `dsh-retraction-watch` für Zurückziehungsprüfungen.

## Kompatibilität

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (kompatibel mit `0.4.1-alpha.1` PTC-Standardmodus) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · Lizenz: Apache-2.0

## Erweiterungen & fortgeschrittene Nutzung

- **Kombination mit `dsh-sr-ledger` und `dsh-cite-verify`**: Übergib gesammelte Literaturlisten an `dsh-sr-ledger` für PRISMA-Screening oder prüfe DOIs mit `dsh-cite-verify`.

## FAQ

**Warum liefert `lit_resolve_oa` den Fehler `MAILTO_REQUIRED`?**
Unpaywall verlangt eine gültige Kontakt-E-Mail im Anfrageparameter; hinterlege `mailto` in den Plugin-Einstellungen.

**Erzeugt ein erneuter identischer Durchlauf eine doppelte Run-ID?**
Nein. Die Run-ID wird deterministisch aus `sha256(topic, subtopics, queries, paper identifiers)[:16]` berechnet.

## Ökosystem & Interoperabilität

`dsh-lit-harvest` arbeitet mit `dsh-research-core`, `dsh-doc-anchor`, `dsh-sr-ledger`, `dsh-source-cnki` und `dsh-retraction-watch` zusammen. Die vollständige Plugin-Übersicht findest du in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm test
pnpm build
```

Lizenziert unter der [Apache-2.0-Lizenz](LICENSE). Community-Plugin, nicht mit DeepSeek verbunden.
