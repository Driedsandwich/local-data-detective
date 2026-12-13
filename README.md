# まちのデータ探偵

小学校高学年から中学生が、独立行政法人統計センターの統計で「人数と割合」「グラフの目盛り」「年をそろえる」を調べる教材です。3 課題・6 題を用意しました。固定の仮説を読み、元表とグラフを動かして、自分の結論を根拠つきの調査カードにします。

## 授業で使う

授業で開く公開予定のページは [まちのデータ探偵](https://driedsandwich.github.io/local-data-detective/) です。GitHub の Settings → Pages → Source で GitHub Actions を選ぶと、main への push または Actions 画面からの手動実行で [site/](site/) の中身を配信できます。ローカルで開くには Node.js 20 以上で `npm run dev` を実行し、表示された URL を開きます。[GitHub Pages のカスタムワークフロー](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

1. 「テーマ」を選び、そのテーマの「問題」を選ぶ。
2. 大きなグラフのすぐ下で見方を切り替える。「元の表を見る」で、何をいつ数えたか、元の値と CSV の行を確認する。
3. 仮説への答えを選び、自分の結論を一行で書く。
4. 「調査カードを作る」で、試した条件、計算式、元表の行、出典を読む。
5. 「端末に保存（JSON）」でカードをダウンロードする。

1 コマで使う場合は、最初に Q1・Q3・Q5 を順に開き、ペアで元表を見てから各自の結論を書きます。Q2・Q4・Q6 は追加の題として使えます。終わりにカードを見せ合い、どの条件に着目したか話し合います。

回答は開いているページの中に置き、作成したカードは端末にダウンロードします。題の切り替えや再読み込みで下書きが消えます。画面内の処理に Cookie、解析、外部通信はありません。日本語フォントも同梱です。

## 読むだけの API

| GET | 内容 |
| --- | --- |
| [site/api/v1/index.json](https://driedsandwich.github.io/local-data-detective/api/v1/index.json) | 一覧。各相対パスはこの応答に対して解決する |
| [site/api/v1/challenges.json](https://driedsandwich.github.io/local-data-detective/api/v1/challenges.json) | 課題・題・項目・地域・年・操作条件 |
| [site/api/v1/observations/Q1.json](https://driedsandwich.github.io/local-data-detective/api/v1/observations/Q1.json) | 元の値、分子と分母の ID、単位、出典の CSV 物理行。Q1〜Q6 |
| [site/api/v1/results/Q1.json](https://driedsandwich.github.io/local-data-detective/api/v1/results/Q1.json) | 操作条件ごとの比較結果。Q1〜Q6 |

応答には `data_version`（取得日時、SHA-256 の先頭 12 文字）、`sources`、`conditions`、`evidence_ids` が入ります。ID は「版:地域コード:項目コード:観測年:CSV行」です。CSV 行は見出しを含む 1 始まり。比較結果は `comparable` と `reasons` も確認します。観測値があっても年や対象集団が異なれば比較不可です。OpenAPI のサーバー URL は、先頭が / の経路を連結できるよう末尾の / を省いています。公開ファイルの仕様は [OpenAPI 3.1](https://driedsandwich.github.io/local-data-detective/openapi.json)、読み方の日本語・英語版は [llms.txt](https://driedsandwich.github.io/local-data-detective/llms.txt) にあります。

## MCP

ブラウザや HTTP クライアントでは [公開 API](https://driedsandwich.github.io/local-data-detective/api/v1/index.json) を利用できます。MCP クライアントでは、手元に置いたリポジトリで `npm ci` を実行し、stdio の起動設定を登録します。`<clone-directory>` はリポジトリを置いた親フォルダの絶対パスに置き換えます。`node` がクライアントの PATH にない場合は、`command` に Node.js の実行ファイルを指定します。[MCP 公式のローカル接続手順](https://modelcontextprotocol.io/docs/develop/connect-local-servers)

```json
{
  "mcpServers": {
    "local-data-detective": {
      "command": "node",
      "args": ["<clone-directory>/local-data-detective/mcp/server.mjs"]
    }
  }
}
```

| 道具 | 入力と出力 |
| --- | --- |
| `list_challenges` | 引数なし。課題と題の一覧 |
| `get_observations` | `challenge: "Q1"` など。観測値・単位・出典行 |
| `compare_values` | `challenge` と題の操作一つ。Q1/Q2 は `view: "count" / "share"`、Q3/Q4 は `axis: "zero" / "cropped"`、Q5/Q6 は `year: "original" / "aligned"`。省略時は画面の初期条件 |
| `make_evidence_card` | `challenge`、`answer`（`correct` / `revise` / `incomparable`）、利用者が書いた一行の `conclusion`、必要に応じて上と同じ操作条件。カードの JSON と Markdown を応答として返す |

MCP サーバーは加工済みデータをローカルで読み込みます。ファイル書き込みや外部通信の道具はありません。カードを生成すると、生徒の結論が接続先のクライアントへ返ります。授業で自分の端末だけに記録する場合は、ブラウザ画面を利用します。

## 再現と試験

Node.js 20 以上と npm を使用。npm のキャッシュはリポジトリ内に置きます。利用者のブラウザには、ビルドや npm の導入は要りません。

```sh
npm ci --cache .npm-cache
npm test
npx --cache .npm-cache tsc --noEmit
npm run build
npm run dev
```

通常の試験とビルドは同梱の加工済みデータを使い、依存の導入後はオフラインで実行できます。原本から作り直す場合は curl も使います。

```sh
npm run fetch:data
npm run verify:data
npm run test:raw
npm run build -- --from-raw
```

`fetch:data` は 2026 年版 CSV と解説 PDF を元の取得記録の URL から取り直し、サイズと SHA-256 が一致した原本だけを採用します。CSV の Shift_JIS（CP932系）はビルド時に読み取ります。取得日時、URL、バイト数、SHA-256 は [source-manifest.json](data/manifests/source-manifest.json) に収録しています。配布物には必要な地域・年・項目だけを収録しました。元の行番号とセルの文字列を保持しています。画面、API の生成、MCP は [stat-core](packages/stat-core/src/index.ts) の計算をまとめた `site/assets/engine.js` を使います。

原本と Playwright のブラウザを用意し、`npm run screens -- --cross-browser && npm run facts` で撮影・測定した同じ `check.json` からブラウザ測定値を含む `facts.json` を更新します。

`npm run check:pages` で、公開時と同じ `/local-data-detective/` 配下でトップ、API の応答とスキーマ、`openapi.json`、`llms.txt`、独自404からの復帰、元表とカード保存を確認できます。撮影と同じ Chromium 環境を使います。

## 提出資料用の成果物

[画面の写しと測定結果](submission/screens/) に 1440px と 390px での操作を収録しました。[図](submission/figures/) の SVG は文字を編集できます。[実測値](submission/facts.json) には原本の行列数、使用した系列、試験件数が入っています。

`npm run screens` は Playwright 対応の Chromium と OS のブラウザ実行ライブラリを使います。Chromium をこの作業フォルダに導入する場合は `PLAYWRIGHT_BROWSERS_PATH=.playwright npm exec -- playwright-core install chromium` を実行し、撮影時にも同じ `PLAYWRIGHT_BROWSERS_PATH` を指定します。既存の実行ファイルを使う場合は `DETECTIVE_CHROMIUM` で指定します。`npm run figures` は SVG を作り、原本のある状態で `npm run facts` を実行すると、試験と型検査を再実行して実測値を更新します。

Playwright の WebKit と Firefox を導入すると、`--cross-browser` で幅390pxの各問題・各操作のはみ出しも測定できます。測定できなかったブラウザは状況だけを記録します。画像を保持したまま現行の画面を測定する場合は `npm run screens -- --cross-browser --measure-only` を使います。同梱の PNG は撮影済みの画像で、`check.json` の `capture_mode` が「測定のみ」の場合は画像とは別の実行です。

## 出典と加工

出典は独立行政法人統計センター SSDSE-A-2026（市区町村）と SSDSE-B-2026（都道府県の年次）です。元の統計体系は総務省統計局「統計でみる都道府県・市区町村のすがた（社会・人口統計体系）」です。SSDSE の案内には「本コンテンツを利用する際は、出典を記載してください。」とあります。サイトポリシーには「編集・加工等を行ったことを記載してください。」とあります。[SSDSE 案内](https://www.nstac.go.jp/use/literacy/ssdse/)、[サイトポリシー](https://www.nstac.go.jp/info/site-policy/)

**独立行政法人統計センター SSDSE-A-2026・SSDSE-B-2026 をもとに「まちのデータ探偵」が抽出・計算して作成。** 抽出した値から、割合・差・増減率・棒の見える長さを計算しています。[Aの解説](https://www.nstac.go.jp/files/kaisetsu-A-2026.pdf)、[Bの解説](https://www.nstac.go.jp/files/kaisetsu-B-2026.pdf)

## 計算の前提と範囲

- 構成割合は同じ地域・年の 15 歳未満人口を総人口で割って 100 を掛けます。比較の差は右から左を引き、割合の差はポイントです。「人口推計」は国勢調査を基に出生・死亡・移動などを反映した総務省統計局の公表値で、画面に算出の考え方を添えています。[総務省統計局「人口推計」の算出方法](https://www.stat.go.jp/data/jinsui/1.htm)
- 棒の見える長さは実数から目盛りの下限を引きます。下限は教材の設定です。グラフや画面用の数は表示時に丸め、JSON と計算式は計算値を保持します。
- 札幌市の Q5 では学校基本調査の児童数と国勢調査の総人口で年・対象集団が異なります。対照の操作では分子を同年の住民の年齢別人口へ替えます。
- 期間の長さは終了年から開始年を引きます。Q6 では等しい長さの 2 期間を比べられます。2016 年度以降、義務教育学校の児童生徒は小学校とは別枠です。小学校児童数の変化から、地域の子ども全体の増減や変化の原因は判断できません。
- 2026 はデータ版です。画面の年と年度は観測時点を表します。B の各年人口の基準日と、学校統計の基準日は、指定の CSV と解説 PDF で未確認です。
- 自由な地域検索・任意の系列での出題・外部 AI による説明生成・カードの再読み込みや共有サーバーは実装範囲外です。授業の学習効果は未測定です。

## 応募条件の確認

募集要領の「作品本応募：2026年12月27日(日) 23:59 まで」を確認しました。「Webブラウザ上で特別な環境構築を必要とせずに実行できるもの」と 2027-02-21 までの公開期間は依頼時の提示内容です。個別の本応募フォームの原文は未確認です。公開配信と応募は未実施です。[作品募集要領](https://urbandata-challenge.jp/udc2026_entry)、[本応募方法のお知らせ](https://urbandata-challenge.jp/news/2026apply)

作品のコードは MIT（DriedSandwich）。データと同梱部品は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) を参照してください。
