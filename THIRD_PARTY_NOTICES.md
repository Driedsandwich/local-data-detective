# データと同梱部品の利用条件

## 統計データ

独立行政法人統計センターの SSDSE-A-2026 と SSDSE-B-2026 を加工して作成。元資料は総務省統計局「統計でみる都道府県・市区町村のすがた（社会・人口統計体系）」です。人口には国勢調査報告と人口推計、小学校児童数には学校基本調査報告書の系列を使用しました。データや解説等は提供者の利用条件が適用されます。取得 URL、日時、バイト数、SHA-256 および利用条件の原文抜粋は [取得記録](data/manifests/source-manifest.json) にあります。[SSDSE案内](https://www.nstac.go.jp/use/literacy/ssdse/)、[統計センターのサイトポリシー](https://www.nstac.go.jp/info/site-policy/)

> 本コンテンツを利用する際は、出典を記載してください。

> 編集・加工等を行ったことを記載してください。

サイトポリシーにより、同利用ルールが適用されるコンテンツは CC BY 4.0 に従う方法でも利用できます。配布データは題に必要な値とメタデータを抽出し、その値から割合・差・増減率・棒の見える長さを計算したものです。

## 部品

| 部品 | 利用条件 | 関係するファイル・用途 |
| --- | --- | --- |
| Papa Parse 5.5.3 | MIT | CSV解析とデータの芯。配布 JS と同じ場所に[原文](site/assets/papaparse-LICENSE.txt)を収録 |
| Noto Sans JP（Fontsource の可変 WOFF2） | SIL Open Font License 1.1 | サイト内のフォント。[原文](site/assets/fonts/OFL.txt) |
| @modelcontextprotocol/sdk 1.32.2、Zod 3.25.76 | MIT | ローカル MCP の実行 |
| esbuild、tsx、Vitest、@types/node、@types/papaparse | MIT | ビルド・開発・検証 |
| TypeScript、Playwright Core | Apache-2.0 | 型検査・ブラウザ検証 |

npm 部品と間接依存の固定バージョンは [package-lock.json](package-lock.json) に記載。ローカルにインストールする部品の著作権表示と利用許諾は各 npm パッケージに収録されています。
