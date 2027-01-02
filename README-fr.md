# dsh-lit-harvest

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Moissonnage bibliographique déterministe multi-sources sur OpenAlex, Crossref, arXiv et Europe PMC — avec liens OA Unpaywall, analyse des lacunes de suffisance et enregistrements REP v1.**

![Carte de résultat réelle dsh-lit-harvest dans DeepSeek Harness Web UI](docs/assets/dsh-lit-harvest-tool-card-2026-12-13.png)

### Essayez d'abord ceci

> Utilise `lit_search` pour collecter des articles récents sur la génération augmentée par récupération sur OpenAlex et arXiv, puis vérifie les lacunes de couverture avec `lit_sufficiency`.

## Présentation

`dsh-lit-harvest` diffuse vos recherches bibliographiques sur **OpenAlex**, **Crossref**, **arXiv** et **Europe PMC** en un seul appel déterministe, déduplique par DOI, identifiant arXiv et titre normalisé, résout les liens PDF en libre accès via **Unpaywall**, évalue les quotas et la couverture lexicale des sous-thèmes (y compris unigrammes et bigrammes CJK) et enregistre une exécution bornée **REP v1**.

Chaque résultat conserve sa source, son identifiant source, l'horodatage `fetchedAt` et la requête ; les erreurs par source sont remontées explicitement au lieu d'être masquées par des résultats vides.

## Démarrage rapide

Installez le plugin dans votre profil DeepSeek Harness :

```bash
dsh plugin --profile <name> add dsh-lit-harvest
```

Configurez une adresse `mailto` pour le polite pool et les requêtes DOI Unpaywall :

```yaml
mailto: you@example.org
```

Essayez dans le chat : `Use lit_search to harvest recent papers on "retrieval augmented generation" across OpenAlex and arXiv, then check coverage gaps with lit_sufficiency` (`lit_resolve_oa` pour les PDF OA ou `lit_harvest_run` pour un moissonnage multi-tours).

## Fonctionnalités principales

- **Recherche multi-sources et déduplication (`lit_search`)** : interroge OpenAlex, Crossref, arXiv et Europe PMC, déduplique par DOI → arXiv ID → titre normalisé et fusionne métadonnées et liens OA.
- **Résolution des liens en libre accès (`lit_resolve_oa`)** : conserve les URL PDF existantes et interroge Unpaywall pour les DOI (renvoie `MAILTO_REQUIRED` si `mailto` n'est pas configuré).
- **Suffisance déterministe et analyse des lacunes (`lit_sufficiency`)** : évalue les quotas cœur/total et la couverture lexicale des sous-thèmes (unigrammes + bigrammes CJK), en retournant `gaps[]` et `nextQueries[]`.
- **Boucle bornée de moissonnage (`lit_harvest_run`)** : enchaîne `search → sufficiency → nextQueries` jusqu'à satisfaction ou `maxRounds`, et persiste un instantané déterministe (`sha256(topic, subtopics, queries, paper identifiers)[:16]`).

## Fonctionnement

![Pipeline de recherche et de suffisance dsh-lit-harvest](docs/assets/dsh-lit-harvest-flow-v5-light.svg)

1. `lit_search` se connecte uniquement aux cinq hôtes API autorisés avec délais explicites, limitation par hôte et sans redirection.
2. Les notices fusionnées sont évaluées par `lit_sufficiency` selon `minCore`, `minTotal` et les sous-thèmes configurés.
3. `lit_harvest_run` itère les requêtes guidées par les lacunes jusqu'à `maxRounds` et enregistre la trace dans `ctx.researchEvidence` (ou `.lit-harvest/runs/<runId>.json` en mode autonome).

## Commandes, outils et interface

| Outil | Rôle |
| --- | --- |
| `lit_search` | Interroge OpenAlex, Crossref, arXiv et Europe PMC, déduplique et fusionne |
| `lit_resolve_oa` | Résout les liens PDF en libre accès via métadonnées et Unpaywall |
| `lit_sufficiency` | Vérifie les quotas et la couverture lexicale, retourne lacunes et requêtes suivantes |
| `lit_harvest_run` | Exécute une boucle bornée multi-tours et persiste un enregistrement REP déterministe |

## Configuration

Les points d'accès autorisés, règles `mailto` du polite pool, limites de débit et quotas par défaut sont documentés dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et limitations connues

- **Liste blanche stricte d'hôtes** : se connecte uniquement à `api.openalex.org`, `api.crossref.org`, `export.arxiv.org`, `www.ebi.ac.uk` et `api.unpaywall.org` ; refuse les redirections HTTP et sérialise les requêtes par hôte.
- **Aucun scoring LLM, scraping ou contournement de paywall** : la suffisance est purement lexicale et recalculable ; seuls les liens OA exposés par les fournisseurs sont renvoyés.
- **Responsabilités déléguées** : utilisez `dsh-doc-anchor` pour le texte intégral, `dsh-source-cnki` pour les exports CNKI et `dsh-retraction-watch` pour les rétractations.

## Compatibilité

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible mode PTC par défaut `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · OS : Windows / macOS / Linux · Licence : Apache-2.0

## Extensions et utilisation avancée

- **Association avec `dsh-sr-ledger` et `dsh-cite-verify`** : transmettez les listes collectées à `dsh-sr-ledger` pour le criblage PRISMA ou vérifiez les DOI via `dsh-cite-verify`.

## FAQ

**Pourquoi `lit_resolve_oa` a-t-il renvoyé `MAILTO_REQUIRED` ?**
Unpaywall exige une adresse e-mail valide dans la requête ; renseignez `mailto` dans la configuration du plugin.

**Relancer le même moissonnage crée-t-il un identifiant de run en double ?**
Non. L'identifiant est calculé de façon déterministe par `sha256(topic, subtopics, queries, paper identifiers)[:16]`.

## Écosystème et interopérabilité

`dsh-lit-harvest` s'intègre avec `dsh-research-core`, `dsh-doc-anchor`, `dsh-sr-ledger`, `dsh-source-cnki` et `dsh-retraction-watch`. Consultez la liste des plugins dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm test
pnpm build
```

Distribué sous licence [Apache-2.0](LICENSE). Plugin communautaire non affilié à DeepSeek.
