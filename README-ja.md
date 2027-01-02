# dsh-lit-harvest

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**OpenAlex・Crossref・arXiv・Europe PMC を横断する決定論的マルチソース文献収集：Unpaywall OA リンク解決、充足性ギャップ分析、REP v1 実行記録。**

![dsh-lit-harvest ツール結果カード](docs/assets/dsh-lit-harvest-tool-card-2026-12-13.png)

### まず試してみる

> `lit_search` で OpenAlex と arXiv から検索拡張生成（RAG）の最新論文を収集し、`lit_sufficiency` でカバレッジのギャップを確認して。

## 概要

`dsh-lit-harvest` は、単一の決定論的呼び出しで **OpenAlex**、**Crossref**、**arXiv**、**Europe PMC** に文献検索を並列発行し、DOI・arXiv ID・正規化タイトルで重複排除し、**Unpaywall** 経由でオープンアクセス PDF リンクを解決します。さらに件数クォータと語彙ベースのサブトピック充足性（CJK ユニグラム・バイグラム対応）を評価し、上限付きの **REP v1** 収集実行記録を保存します。

各ヒットには出典、出典 ID、`fetchedAt` タイムスタンプ、クエリが付与され、ソース単位のエラーは空結果に隠さず明示的に返されます。

## クイックスタート

DeepSeek Harness プロファイルにインストールします。

```bash
dsh plugin --profile <name> add dsh-lit-harvest
```

ポライトプール接続および Unpaywall DOI 参照用に `mailto` を設定します。

```yaml
mailto: you@example.org
```

チャットで `Use lit_search to harvest recent papers on "retrieval augmented generation" across OpenAlex and arXiv, then check coverage gaps with lit_sufficiency` のように試してください（OA PDF は `lit_resolve_oa`、複数ラウンド収集は `lit_harvest_run` を使用）。

## 主な機能

- **マルチソース検索と重複排除（`lit_search`）**：OpenAlex・Crossref・arXiv・Europe PMC を検索し、DOI → arXiv ID → 正規化タイトルの順で重複排除・統合します。
- **オープンアクセスリンク解決（`lit_resolve_oa`）**：既存の提供元 PDF URL を保持しつつ DOI を Unpaywall で照会します（`mailto` 未設定時は `MAILTO_REQUIRED` を返却）。
- **決定論的充足性・ギャップ分析（`lit_sufficiency`）**：コア／総論文数クォータと語彙サブトピック網羅率（CJK 1・2 文字対応）を評価し、`gaps[]` と `nextQueries[]` を返します。
- **上限付き収集ループ（`lit_harvest_run`）**：クォータとサブトピックを満たすか `maxRounds` に達するまで `search → sufficiency → nextQueries` を反復し、決定論的スナップショット（`sha256(topic, subtopics, queries, paper identifiers)[:16]`）を保存します。

## 動作の仕組み

![dsh-lit-harvest 検索・充足性パイプライン](docs/assets/dsh-lit-harvest-flow-v5-light.svg)

1. `lit_search` は明示的タイムアウト・ホスト別スロットリング・リダイレクト禁止の下で許可リストの 5 ホストのみへ接続します。
2. 統合レコードを `lit_sufficiency` が `minCore`、`minTotal`、サブトピック一覧と照合します。
3. `lit_harvest_run` が最大 `maxRounds` までギャップ駆動クエリを反復し、`ctx.researchEvidence`（単独時は `.lit-harvest/runs/<runId>.json`）に保存します。

## コマンド・ツール・UI

| ツール | 用途 |
| --- | --- |
| `lit_search` | OpenAlex・Crossref・arXiv・Europe PMC を検索し重複排除・統合 |
| `lit_resolve_oa` | 提供元メタデータと Unpaywall から OA PDF リンクを解決 |
| `lit_sufficiency` | クォータと語彙サブトピック網羅率を検査しギャップと次クエリを返却 |
| `lit_harvest_run` | 上限付き複数ラウンド収集を実行し決定論的 REP 記録を保存 |

## 設定

許可エンドポイント、`mailto` ルール、レート制限、クォータ既定値は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **厳格なホスト許可リスト**：`api.openalex.org`、`api.crossref.org`、`export.arxiv.org`、`www.ebi.ac.uk`、`api.unpaywall.org` のみに接続し、HTTP リダイレクトを拒否します。
- **LLM 関連度採点・スクレイピング・ペイウォール回避なし**：充足性評価は再計算可能な語彙チェックのみで、提供元公開の OA リンクのみを返します。
- **役割分担**：全文解析は `dsh-doc-anchor`、CNKI エクスポートは `dsh-source-cnki`、撤回確認は `dsh-retraction-watch` を併用してください。

## 互換性

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC 既定モード互換）· Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · ライセンス: Apache-2.0

## 拡張と高度な使い方

- **`dsh-sr-ledger`・`dsh-cite-verify` との連携**：収集した論文一覧を `dsh-sr-ledger` の PRISMA スクリーニングへ渡したり、`dsh-cite-verify` で DOI を検証できます。

## よくある質問

**なぜ `lit_resolve_oa` が `MAILTO_REQUIRED` を返すのですか？**
Unpaywall はリクエストに有効な連絡先メールアドレスを要求します。プラグイン設定で `mailto` を指定してください。

**同じ収集を再実行すると重複した run ID が生成されますか？**
いいえ。run ID は `sha256(topic, subtopics, queries, paper identifiers)[:16]` から決定論的に算出されます。

## エコシステムと相互運用性

`dsh-lit-harvest` は `dsh-research-core`、`dsh-doc-anchor`、`dsh-sr-ledger`、`dsh-source-cnki`、`dsh-retraction-watch` と連携します。全プラグイン一覧は [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

```bash
pnpm install
pnpm test
pnpm build
```

[Apache-2.0 License](LICENSE) の下で公開されています。コミュニティプラグインであり、DeepSeek とは公式な関係はありません。
