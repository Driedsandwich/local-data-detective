# 数値の出典

資料は、このリポジトリの `deck/index.html` をブラウザで開く。矢印キーで移動し、`P` キーでその頁の発表者メモを表示・非表示にできる。PDF と PNG は、README の「提出資料用の成果物」にある方法で Playwright の Chromium を用意してから、リポジトリのルートで `npm run deck` を実行すると `deck/out/` に生成される。既存の Chromium を使う場合は README と同じ `DETECTIVE_CHROMIUM` を指定する。点検結果は `deck/out/check.json` に出る。

`node deck/check-numbers.mjs` でスライド、発表者メモ、応募欄とこの表を照合する。資料を編集した後は `--write` で表を更新できる。作品の数は `submission/facts.json` または `site/api/v1/` の配布データで照合する。配列は先頭を `0` とする。`highlights` の行では、文中から表示に使う数を取り出す。外部資料の数は [SOURCES.md](SOURCES.md) で引用と URL を添えた行を照合する。

同じ数が別の箇所に出る場合は出現ごとに記録した。画面の写しは使用範囲を目視し、その範囲にある数を HTML の画像要素に照合用として記録した。本文と応募欄の数字が出典に結びついているかも点検する。ブラウザは記録の版番号からメジャー版を取り出す。幅の `390px` は `overflow_390_px` の欄名にある。リンク先の経路、ファイル名、CSS の寸法、応募文の字数は数値主張の集計外。応募文は空白も含めて各欄の字数表示と上限を点検する。

<!-- 照合表ここから -->

| 頁・欄 | 資料での書き方 | 照合先 | 照合先の値 |
| --- | --- | --- | --- |
| `1頁` | `215,366人` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `1頁` | `13,012人` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `1頁` | `10.91%` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `1頁` | `13.28%` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `1頁` | `2020年` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `1頁` | `15歳未満` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `2頁` | `令和7年度` | [SOURCES.md 7行](SOURCES.md#sapporo-year) | `令和7年度` |
| `2頁` | `31.3%` | [SOURCES.md 8行](SOURCES.md#sapporo-rate) | `31.3%` |
| `2頁` | `31.0%` | [SOURCES.md 9行](SOURCES.md#national-rate) | `31.0%` |
| `2頁` | `17.9%` | [SOURCES.md 10行](SOURCES.md#ratio-misread) | `17.9%` |
| `4頁` | `0人` | [site/api/v1/results/Q3.json → variants.0.result.axis.lower](../site/api/v1/results/Q3.json) | `0` |
| `4頁` | `5,140,000人` | [site/api/v1/observations/Q3.json → observations.0.value](../site/api/v1/observations/Q3.json) | `5140000` |
| `4頁` | `2022年` | `highlights.1` | `北海道の総人口は2022年から2023年に0.93%減りました。目盛りを5,000,000人から始めた場合、同じ期間に棒の見える長さは34.29%短くなりました。` |
| `4頁` | `5,092,000人` | [site/api/v1/observations/Q3.json → observations.1.value](../site/api/v1/observations/Q3.json) | `5092000` |
| `4頁` | `2023年` | `highlights.1` | `北海道の総人口は2022年から2023年に0.93%減りました。目盛りを5,000,000人から始めた場合、同じ期間に棒の見える長さは34.29%短くなりました。` |
| `4頁` | `0.93%` | `highlights.1` | `北海道の総人口は2022年から2023年に0.93%減りました。目盛りを5,000,000人から始めた場合、同じ期間に棒の見える長さは34.29%短くなりました。` |
| `4頁` | `5,000,000人` | `highlights.1` | `北海道の総人口は2022年から2023年に0.93%減りました。目盛りを5,000,000人から始めた場合、同じ期間に棒の見える長さは34.29%短くなりました。` |
| `4頁` | `5,140,000人` | [site/api/v1/observations/Q3.json → observations.0.value](../site/api/v1/observations/Q3.json) | `5140000` |
| `4頁` | `2022年` | `highlights.1` | `北海道の総人口は2022年から2023年に0.93%減りました。目盛りを5,000,000人から始めた場合、同じ期間に棒の見える長さは34.29%短くなりました。` |
| `4頁` | `5,092,000人` | [site/api/v1/observations/Q3.json → observations.1.value](../site/api/v1/observations/Q3.json) | `5092000` |
| `4頁` | `2023年` | `highlights.1` | `北海道の総人口は2022年から2023年に0.93%減りました。目盛りを5,000,000人から始めた場合、同じ期間に棒の見える長さは34.29%短くなりました。` |
| `4頁` | `34.29%` | `highlights.1` | `北海道の総人口は2022年から2023年に0.93%減りました。目盛りを5,000,000人から始めた場合、同じ期間に棒の見える長さは34.29%短くなりました。` |
| `4頁` | `5,000,000` | [site/api/v1/results/Q3.json → variants.1.result.axis.lower](../site/api/v1/results/Q3.json) | `5000000` |
| `4頁` | `140,000` | [site/api/v1/results/Q3.json → variants.1.result.axis.lengths.0](../site/api/v1/results/Q3.json) | `140000` |
| `4頁` | `92,000` | [site/api/v1/results/Q3.json → variants.1.result.axis.lengths.1](../site/api/v1/results/Q3.json) | `92000` |
| `4頁` | `140,000` | [site/api/v1/results/Q3.json → variants.1.result.axis.lengths.0](../site/api/v1/results/Q3.json) | `140000` |
| `4頁` | `100` | [site/api/v1/results/Q3.json → variants.1.result.axis.formulas.2](../site/api/v1/results/Q3.json) | `(92000 − 140000) ÷ 140000 × 100 = -34.285714285714285 %（見える長さの増減率）` |
| `4頁` | `2012` | [site/api/v1/results/Q6.json → conditions.variants.1.query.left.start.year](../site/api/v1/results/Q6.json) | `2012` |
| `4頁` | `2013年度` | [site/api/v1/results/Q6.json → conditions.variants.1.query.left.end.year](../site/api/v1/results/Q6.json) | `2013` |
| `4頁` | `−3,653人` | [site/api/v1/results/Q6.json → variants.1.result.periods.0.difference](../site/api/v1/results/Q6.json) | `-3653` |
| `4頁` | `2022` | [site/api/v1/results/Q6.json → conditions.variants.1.query.right.start.year](../site/api/v1/results/Q6.json) | `2022` |
| `4頁` | `2023年度` | [site/api/v1/results/Q6.json → conditions.variants.1.query.right.end.year](../site/api/v1/results/Q6.json) | `2023` |
| `4頁` | `−5,975人` | [site/api/v1/results/Q6.json → variants.1.result.periods.1.difference](../site/api/v1/results/Q6.json) | `-5975` |
| `5頁` | `3テーマ` | `counts.topics` | `3` |
| `5頁` | `2題` | [site/api/v1/challenges.json → topics.*.questions （長さ）](../site/api/v1/challenges.json) | `2` |
| `5頁` | `6題` | `counts.questions` | `6` |
| `5頁` | `15歳未満` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `5頁` | `2012` | [site/api/v1/observations/Q2.json → observations.0.evidence.year](../site/api/v1/observations/Q2.json) | `2012` |
| `5頁` | `2023年` | [site/api/v1/observations/Q2.json → observations.1.evidence.year](../site/api/v1/observations/Q2.json) | `2023` |
| `5頁` | `15歳未満人口` | [site/api/v1/observations/Q2.json → observations.0.name](../site/api/v1/observations/Q2.json) | `15歳未満人口` |
| `5頁` | `2024年度` | [site/api/v1/observations/Q5.json → observations.0.evidence.year](../site/api/v1/observations/Q5.json) | `2024` |
| `5頁` | `2020年` | [site/api/v1/observations/Q5.json → observations.1.evidence.year](../site/api/v1/observations/Q5.json) | `2020` |
| `5頁` | `2020年` | [site/api/v1/observations/Q5.json → observations.2.evidence.year](../site/api/v1/observations/Q5.json) | `2020` |
| `5頁` | `15歳未満` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `6頁` | `2023` | [SOURCES.md 27行](SOURCES.md#academy-year) | `2023` |
| `8頁` | `3テーマ` | `counts.topics` | `3` |
| `8頁` | `6題` | `counts.questions` | `6` |
| `8頁` | `12通り` | `counts.comparison_variants` | `12` |
| `8頁` | `97` | `claims.tests_passed` | `97` |
| `8頁` | `97件` | `claims.tests_total` | `97` |
| `8頁` | `93` | `verification.npm_test.passed` | `93` |
| `8頁` | `93` | `verification.npm_test.total` | `93` |
| `8頁` | `4` | `verification.raw_source_tests.passed` | `4` |
| `8頁` | `4` | `verification.raw_source_tests.total` | `4` |
| `8頁` | `0件` | `claims.tsc_errors` | `0` |
| `8頁` | `390px` | `claims.overflow_390_px （欄名）` | `0` |
| `8頁` | `143` | `verification.browser.engine （メジャー版）` | `Chromium 143.0.7499.4` |
| `8頁` | `38` | `verification.browser.checked_states` | `38` |
| `8頁` | `0px` | `claims.overflow_390_px` | `0` |
| `8頁` | `26` | `verification.browser.cross_browser_390.webkit.version （メジャー版）` | `26.0` |
| `8頁` | `12` | `verification.browser.cross_browser_390.webkit.checked_states` | `12` |
| `8頁` | `0px` | `verification.browser.cross_browser_390.webkit.overflow_390_px` | `0` |
| `8頁` | `144` | `verification.browser.cross_browser_390.firefox.version （メジャー版）` | `144.0.2` |
| `8頁` | `12` | `verification.browser.cross_browser_390.firefox.checked_states` | `12` |
| `8頁` | `0px` | `verification.browser.cross_browser_390.firefox.overflow_390_px` | `0` |
| `8頁` | `44px` | `verification.browser.min_control_height_px` | `44` |
| `8頁` | `0件` | `verification.browser.external_requests` | `0` |
| `8頁` | `2件` | `verification.browser.download_checks` | `2` |
| `11頁` | `SSDSE-A-2026` | `data_version.0.id` | `SSDSE-A-2026` |
| `11頁` | `471ad23bd8f9` | `data_version.0.sha256_prefix` | `471ad23bd8f9` |
| `11頁` | `SSDSE-B-2026` | `data_version.1.id` | `SSDSE-B-2026` |
| `11頁` | `0fdbe5f603bb` | `data_version.1.sha256_prefix` | `0fdbe5f603bb` |
| `11頁` | `10月1日` | [SOURCES.md 46行](SOURCES.md#population-date) | `10月1日` |
| `11頁` | `5月1日` | [SOURCES.md 47行](SOURCES.md#school-date) | `5月1日` |
| `11頁` | `256` | `data_version.0.sha256_prefix （欄名）` | `471ad23bd8f9` |
| `11頁` | `12文字` | `data_version.0.sha256_prefix （長さ）` | `12` |
| `応募・作品概要` | `3テーマ` | `counts.topics` | `3` |
| `応募・作品概要` | `2題` | [site/api/v1/challenges.json → topics.*.questions （長さ）](../site/api/v1/challenges.json) | `2` |
| `応募・作品概要` | `6題` | `counts.questions` | `6` |
| `応募・実用度` | `令和7年度` | [SOURCES.md 7行](SOURCES.md#sapporo-year) | `令和7年度` |
| `応募・実用度` | `31.3%` | [SOURCES.md 8行](SOURCES.md#sapporo-rate) | `31.3%` |
| `応募・実用度` | `17.9%` | [SOURCES.md 10行](SOURCES.md#ratio-misread) | `17.9%` |
| `応募・完成度` | `6題` | `counts.questions` | `6` |
| `応募・完成度` | `12通り` | `counts.comparison_variants` | `12` |
| `応募・完成度` | `93件` | `verification.npm_test.passed` | `93` |
| `応募・完成度` | `4件` | `verification.raw_source_tests.passed` | `4` |
| `応募・完成度` | `97件` | `claims.tests_passed` | `97` |
| `応募・完成度` | `390px` | `claims.overflow_390_px （欄名）` | `0` |
| `応募・完成度` | `0px` | `claims.overflow_390_px` | `0` |
| `応募・挑戦度` | `6題` | `counts.questions` | `6` |

<!-- 照合表ここまで -->

## 授業の場面を追試した記録

資料作成時にリポジトリのローカル配信で「札幌と千歳の子ども」の「割合」を開き、画面の割合・元表の行・データ版を確認した。同じ条件の静的 API と MCP の比較応答を照合し、ブラウザから保存したカードにも同じ計算結果・版・出典行が入ることを確かめた。

## 原稿からの訂正

以下は旧原稿からの訂正履歴。改稿後の現行資料での出現箇所は上の照合表に示す。

| 変更前 | 資料での扱い | 出典 |
| --- | --- | --- |
| 試験は計92件通過 | 97件中97件通過 | `claims.tests_total`、`claims.tests_passed` |
| `npm test` は88件 | 93件中93件通過。原本照合の4件は同じ | `verification.npm_test`、`verification.raw_source_tests` |
| Chromium 159.0.8154.6 | Chromium 143.0.7499.4 | `verification.browser.engine` |
| Chromium 28状態 | 38状態 | `verification.browser.checked_states` |
| Firefox の起動状況のみ記載 | Firefox 144.0.2 で12状態を測定。幅390pxの横はみ出し0px | `verification.browser.cross_browser_390.firefox` |
| 保存した20枚をブラウザ測定結果と並記 | 同梱の画面は保存済み。現行記録の区分は「撮影と測定」 | `counts.screenshots`、`verification.browser.capture_mode`、README「提出資料用の成果物」 |
| MCP の課題一覧の正式名を追記する指示 | README「MCP」にある正式名を確認。現行資料の挑戦度の頁では操作の内容を記載 | `verification.mcp_tools.0`、README「MCP」 |
| 原本照合の台本名を追記する指示 | `npm run verify:data` と記載。画面再測定のコマンドは出典の README から参照 | `verification.reproducible_with`、README「再現と試験」 |
| サイト5,637,015 bytes、加工済みデータ込み5,643,802 bytes | 容量の記録は facts の該当欄を参照 | `claims.site_bytes`、`verification.site_and_processed_bytes` |
| 規約名・URL・ハッシュの確認指示 | 利用条件と引用を最終頁に記載。ハッシュ先頭は facts の値を掲載し、全文は取得記録を参照 | README「出典と利用条件」、`THIRD_PARTY_NOTICES.md`、`data/manifests/source-manifest.json` |
| 実行 URL の掲載範囲を変更 | [公開中の実行サイト](https://driedsandwich.github.io/local-data-detective/)、静的 JSON、llms.txt、ローカル MCP を掲載 | README「授業で使う」「読むだけの API」「MCP」 |
| 題名と問いは差し込み指示 | 同梱の作品画面から「札幌と千歳の子ども」「子どもが多いまちは、割合も高い？」を確認して引用 | `submission/screens/1440-01-initial.png` |
| Q5 の正式な期間区分を確定後に画面を追加 | 年と対象集団が異なる組合せと、同年の住民の年齢別人口に替える操作を説明。基準日は最終頁の補足に今後確かめる点として記載 | README「計算の前提」 |
| 14頁の構成案と差し込み枠 | 困りごと・先行例・続け方を含む11頁。保存済み画面は数値を照合できる箇所を切り出して使用 | 依頼の骨組み、`submission/screens/` |
