# まちのデータ探偵

小学校高学年から中学生が、独立行政法人統計センターの統計で「人数と割合」「グラフの目盛り」「年をそろえる」を調べる教材です。3 つのテーマに 6 問あります。グラフの見方を変え、元の表で数字を確かめて、わかったことを調査カードにまとめます。

[アーバンデータチャレンジ2026 応募作品（作品募集要領）](https://urbandata-challenge.jp/udc2026_entry)

## 使う人向け

### 授業で使う

授業で開くページは [まちのデータ探偵](https://driedsandwich.github.io/local-data-detective/) です。

1. 「テーマ」を選び、そのテーマの「問題」を選ぶ。
2. グラフの下で見方を切り替える。「元の表を見る」で、何をいつ数えたか、元の数字と表の行を確かめる。
3. 最初の問いへの答えを選び、わかったことを一行で書く。
4. 「調査カードを作る」で、試した見方と数字の出どころを確かめる。
5. 「端末に保存」でカードをダウンロードする。

1 コマで使う場合は、テーマごとに最初の問題を開き、二人で元の表を見てから一人ずつわかったことを書きます。二つ目の問題は追加で使えます。終わりにカードを見せ合い、どの数字に注目したか話し合います。

回答は開いているページの中に置き、作成したカードは端末にダウンロードします。題の切り替えや再読み込みで下書きが消えます。教材は答えや使った記録を外に送りません。

### 出典と利用条件

- 独立行政法人統計センター SSDSE-A-2026（市区町村）。必要な数字を取り出し、計算して編集・加工しました。利用条件は統計センターの「当ホームページのコンテンツ利用」（政府標準利用規約 第2.0版準拠。適用対象は CC BY 4.0 でも利用可）です。[元の掲載ページ](https://www.nstac.go.jp/use/literacy/ssdse/#SSDSE-A)、[A の解説](https://www.nstac.go.jp/files/kaisetsu-A-2026.pdf)、[利用条件](https://www.nstac.go.jp/info/site-policy/)
- 独立行政法人統計センター SSDSE-B-2026（県別推移）。必要な数字を取り出し、計算して編集・加工しました。利用条件は統計センターの「当ホームページのコンテンツ利用」（政府標準利用規約 第2.0版準拠。適用対象は CC BY 4.0 でも利用可）です。[元の掲載ページ](https://www.nstac.go.jp/use/literacy/ssdse/#SSDSE-B)、[B の解説](https://www.nstac.go.jp/files/kaisetsu-B-2026.pdf)、[利用条件](https://www.nstac.go.jp/info/site-policy/)

SSDSE-A・B の元の統計は、総務省統計局「統計でみる都道府県・市区町村のすがた（社会・人口統計体系）」です。[総務省統計局の掲載ページ](https://www.stat.go.jp/data/ssds/)

SSDSE の案内には「本コンテンツを利用する際は、出典を記載してください。」とあります。[SSDSE の利用案内](https://www.nstac.go.jp/use/literacy/ssdse/)

統計センターのサイトポリシーには「編集・加工等を行ったことを記載してください。」とあります。[統計センターの利用条件](https://www.nstac.go.jp/info/site-policy/)

### 計算の前提

- 構成割合は同じ地域・年の 15 歳未満の住民の数を住民全員の数で割って 100 を掛けます。割合どうしを引いた差はポイントで表します。「人口推計」は国勢調査を基に出生・死亡・移動などを反映した総務省統計局の公表値で、画面に算出の考え方を添えています。[総務省統計局「人口推計」の算出方法](https://www.stat.go.jp/data/jinsui/1.htm)
- 棒の見える長さを求めるには、元の人数から目盛りの始まりの人数を引きます。目盛りの始まりは教材で変えられます。
- 札幌市の問題では、学校基本調査の小学校児童数と国勢調査の住民全員の数で、数えた年と数えた人がちがいます。「同じ年の15歳未満」を選ぶと、同じ年の住民どうしで割合を求められます。
- 期間の長さは終わりの年から始まりの年を引いて求めます。北海道の小学生を比べる問題では「1年間どうし」を選べます。2016 年度から、義務教育学校は小学校と分けて数えます。小学生の数の変化だけでは、地域の子ども全体の増減や変化の原因は分かりません。[SSDSE-A の解説「学校に関するデータについて」](https://www.nstac.go.jp/files/kaisetsu-A-2026.pdf#page=3)
- 2026 はデータ版です。画面の年と年度は観測時点を表します。教材の画面で確かめられるのは年・年度までです。数える日は、国勢調査と都道府県の人口推計が10月1日現在、学校基本調査の児童数が5月1日現在です（一次資料は deck/SOURCES.md）。[SSDSE-A の解説](https://www.nstac.go.jp/files/kaisetsu-A-2026.pdf)、[SSDSE-B の解説](https://www.nstac.go.jp/files/kaisetsu-B-2026.pdf)

授業の学習効果は未測定です。

## 再現と開発

### 開発者・AI 向け

#### 手元での起動・Pages の設定・試験

GitHub の Settings → Pages → Source で GitHub Actions を選びます。main への push、または Actions 画面からの手動実行で [配信ワークフロー](.github/workflows/pages.yml) が `site/` を公開します。[GitHub Pages のカスタムワークフロー](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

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

#### 提出資料用の成果物

[画面の写しと測定結果](submission/screens/) に 1440px と 390px での操作を収録しました。[図](submission/figures/) の SVG は文字を編集できます。[実測値](submission/facts.json) には教材で確かめられること（`highlights`）、原本の行と列の数、使った統計項目、試験件数が入っています。収録されたブラウザ測定の日時は `verification.browser.checked_at` で確認できます。

`npm run screens` は Playwright 対応の Chromium と OS のブラウザ実行ライブラリを使います。Chromium をこの作業フォルダに導入する場合は `PLAYWRIGHT_BROWSERS_PATH=.playwright npm exec -- playwright-core install chromium` を実行し、撮影時にも同じ `PLAYWRIGHT_BROWSERS_PATH` を指定します。既存の実行ファイルを使う場合は `DETECTIVE_CHROMIUM` で指定します。`npm run figures` は SVG を作り、原本のある状態で `npm run facts` を実行すると、試験と型検査を再実行して実測値を更新します。

Playwright の WebKit と Firefox を導入すると、`--cross-browser` で幅390pxの各問題・各操作のはみ出しも測定できます。測定できなかったブラウザは状況だけを記録します。画像を保持したまま現行の画面を測定する場合は `npm run screens -- --cross-browser --measure-only` を使います。同梱の PNG は撮影済みの画像で、`check.json` の `capture_mode` が「測定のみ」の場合は画像とは別の実行です。

#### 読むだけの API

| GET | 内容 |
| --- | --- |
| [site/api/v1/index.json](https://driedsandwich.github.io/local-data-detective/api/v1/index.json) | 一覧。各相対パスはこの応答に対して解決する |
| [site/api/v1/challenges.json](https://driedsandwich.github.io/local-data-detective/api/v1/challenges.json) | 課題・題・項目・地域・年・操作条件 |
| [site/api/v1/observations/Q1.json](https://driedsandwich.github.io/local-data-detective/api/v1/observations/Q1.json) | 元の値、分子と分母の ID、単位、出典の CSV 物理行。Q1〜Q6 |
| [site/api/v1/results/Q1.json](https://driedsandwich.github.io/local-data-detective/api/v1/results/Q1.json) | 操作条件ごとの比較結果。Q1〜Q6 |

応答には `data_version`（取得日時、SHA-256 の先頭 12 文字）、`sources`、`conditions`、`evidence_ids` が入ります。ID は「版:地域コード:項目コード:観測年:CSV行」です。CSV 行は見出しを含む 1 始まり。比較結果は `comparable` と `reasons` も確認します。観測値があっても年や対象集団が異なれば比較不可です。OpenAPI のサーバー URL は、先頭が / の経路を連結できるよう末尾の / を省いています。公開ファイルの仕様は [OpenAPI 3.1](https://driedsandwich.github.io/local-data-detective/openapi.json)、読み方の日本語・英語版は [llms.txt](https://driedsandwich.github.io/local-data-detective/llms.txt) にあります。

#### MCP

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

#### 実装の範囲とライセンス

グラフと画面の数は表示時に丸め、カードの JSON と計算式には計算値をそのまま収録します。ブラウザで保存するカードでは、提供元・版・取得日を `card.sources` に、元統計と解説を含む出典の詳細を `card.source_details` に収録します。画面内の処理に Cookie、解析、外部への自動通信はありません。日本語フォントは同梱です。

自由な地域検索・任意の系列での出題・外部 AI による説明生成・カードの再読み込みや共有サーバーは実装範囲外です。

作品のコードは MIT（DriedSandwich）。データと同梱部品は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) を参照してください。
