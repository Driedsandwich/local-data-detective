# 数値の出典

資料は、このリポジトリの `deck/index.html` をブラウザで開く。矢印キーで移動し、`P` キーでその頁の発表者メモを表示・非表示にできる。PDF と PNG は、README の「提出資料用の成果物」にある方法で Playwright の Chromium を用意してから、リポジトリのルートで `npm run deck` を実行すると `deck/out/` に生成される。既存の Chromium を使う場合は README と同じ `DETECTIVE_CHROMIUM` を指定する。点検結果は `deck/out/check.json` に出る。

`node deck/check-numbers.mjs` でスライド、発表者メモ、応募欄とこの表を照合する。資料を編集した後は `--write` で表を更新できる。欄の道は `submission/facts.json` を起点とし、配列は先頭を `0` とする。`highlights` の行では、欄の値の文中から表示に使う数を取り出している。

同じ数が別の箇所に出る場合は出現ごとに記録した。画面の写しは使用範囲を目視し、その範囲にある数を HTML の画像要素に照合用として記録した。文字を機械で読める本文と応募欄は、数字が出典に結びついているかも台本で点検する。版 ID・項目コード・ブラウザ版・取得日時・ハッシュ先頭は表示どおりに照合する。幅の `390px` は測定欄 `overflow_390_px` の欄名にある。リンク先の経路、ファイル名、CSS の寸法、応募文の字数は資料中の数値主張の集計外。

<!-- 照合表ここから -->

| 頁・欄 | 資料での書き方 | facts.json の欄の道 | 欄の値 |
| --- | --- | --- | --- |
| `1頁（画面内）` | `215,366` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `1頁（画面内）` | `13,012` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `1頁` | `SSDSE-A-2026` | `data_version.0.id` | `SSDSE-A-2026` |
| `2頁` | `2020年` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `2頁` | `15歳未満` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `2頁（画面内）` | `215,366` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `2頁（画面内）` | `13,012` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `2頁` | `215,366人` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `2頁` | `13,012人` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `2頁（画面内）` | `10.91%` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `2頁（画面内）` | `13.28%` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `2頁` | `10.91%` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `2頁` | `13.28%` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `2頁` | `2022` | `highlights.1` | `北海道の総人口は2022年から2023年に0.93%減りました。目盛りを5,000,000人から始めた場合、同じ期間に棒の見える長さは34.29%短くなりました。` |
| `2頁` | `2023年` | `highlights.1` | `北海道の総人口は2022年から2023年に0.93%減りました。目盛りを5,000,000人から始めた場合、同じ期間に棒の見える長さは34.29%短くなりました。` |
| `2頁` | `5,000,000人` | `highlights.1` | `北海道の総人口は2022年から2023年に0.93%減りました。目盛りを5,000,000人から始めた場合、同じ期間に棒の見える長さは34.29%短くなりました。` |
| `2頁` | `0.93%` | `highlights.1` | `北海道の総人口は2022年から2023年に0.93%減りました。目盛りを5,000,000人から始めた場合、同じ期間に棒の見える長さは34.29%短くなりました。` |
| `2頁` | `34.29%` | `highlights.1` | `北海道の総人口は2022年から2023年に0.93%減りました。目盛りを5,000,000人から始めた場合、同じ期間に棒の見える長さは34.29%短くなりました。` |
| `2頁` | `SSDSE-A-2026` | `data_version.0.id` | `SSDSE-A-2026` |
| `2頁` | `SSDSE-B-2026` | `data_version.1.id` | `SSDSE-B-2026` |
| `4頁` | `3課題` | `counts.topics` | `3` |
| `4頁` | `6題` | `counts.questions` | `6` |
| `4頁` | `4地域` | `counts.used_areas_unique` | `4` |
| `4頁` | `12通り` | `counts.comparison_variants` | `12` |
| `4頁` | `3系列` | `counts.used_series_unique` | `3` |
| `4頁` | `A1101` | `datasets.A.used_series.0` | `A1101` |
| `4頁` | `A1301` | `datasets.A.used_series.1` | `A1301` |
| `4頁` | `E2501` | `datasets.A.used_series.2` | `E2501` |
| `4頁` | `SSDSE-A-2026` | `data_version.0.id` | `SSDSE-A-2026` |
| `4頁` | `SSDSE-B-2026` | `data_version.1.id` | `SSDSE-B-2026` |
| `4頁` | `2019` | `datasets.A.source_years.0` | `2019` |
| `4頁` | `2024` | `datasets.A.source_years.5` | `2024` |
| `4頁` | `2012` | `datasets.B.source_years.0` | `2012` |
| `4頁` | `2023` | `datasets.B.source_years.11` | `2023` |
| `4頁` | `1,741` | `datasets.A.source_data_rows` | `1741` |
| `4頁` | `564` | `datasets.B.source_data_rows` | `564` |
| `4頁` | `1,741` | `datasets.A.source_area_count` | `1741` |
| `4頁` | `47` | `datasets.B.source_area_count` | `47` |
| `4頁` | `125` | `datasets.A.source_statistical_items` | `125` |
| `4頁` | `109` | `datasets.B.source_statistical_items` | `109` |
| `4頁` | `2` | `datasets.A.distributed_rows` | `2` |
| `4頁` | `6` | `datasets.B.distributed_rows` | `6` |
| `4頁` | `5` | `datasets.A.distributed_observations` | `5` |
| `4頁` | `10` | `datasets.B.distributed_observations` | `10` |
| `4頁` | `97件` | `claims.tests_passed` | `97` |
| `4頁` | `14ファイル` | `claims.api_files` | `14` |
| `4頁` | `4道具` | `claims.mcp_tools` | `4` |
| `5頁` | `2020年` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `5頁（画面内）` | `SSDSE-A-2026` | `data_version.0.id` | `SSDSE-A-2026` |
| `5頁` | `SSDSE-A-2026` | `data_version.0.id` | `SSDSE-A-2026` |
| `5頁` | `15歳未満` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `5頁` | `10.91%` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `5頁` | `13.28%` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `5頁` | `Q1` | `scope.series_by_question.Q1 （欄名）` | `A1301,A1101` |
| `5頁` | `97件` | `claims.tests_passed` | `97` |
| `5頁` | `14ファイル` | `claims.api_files` | `14` |
| `5頁` | `4道具` | `claims.mcp_tools` | `4` |
| `7頁` | `3課題` | `counts.topics` | `3` |
| `7頁` | `6題` | `counts.questions` | `6` |
| `7頁` | `12通り` | `counts.comparison_variants` | `12` |
| `7頁` | `97` | `claims.tests_passed` | `97` |
| `7頁` | `97件` | `claims.tests_total` | `97` |
| `7頁` | `93` | `verification.npm_test.passed` | `93` |
| `7頁` | `93` | `verification.npm_test.total` | `93` |
| `7頁` | `4` | `verification.raw_source_tests.passed` | `4` |
| `7頁` | `4` | `verification.raw_source_tests.total` | `4` |
| `7頁` | `0件` | `claims.tsc_errors` | `0` |
| `7頁` | `390px` | `claims.overflow_390_px （欄名）` | `0` |
| `7頁` | `Chromium 143.0.7499.4` | `verification.browser.engine` | `Chromium 143.0.7499.4` |
| `7頁` | `38` | `verification.browser.checked_states` | `38` |
| `7頁` | `0px` | `claims.overflow_390_px` | `0` |
| `7頁` | `26.0` | `verification.browser.cross_browser_390.webkit.version` | `26.0` |
| `7頁` | `12` | `verification.browser.cross_browser_390.webkit.checked_states` | `12` |
| `7頁` | `0px` | `verification.browser.cross_browser_390.webkit.overflow_390_px` | `0` |
| `7頁` | `144.0.2` | `verification.browser.cross_browser_390.firefox.version` | `144.0.2` |
| `7頁` | `12` | `verification.browser.cross_browser_390.firefox.checked_states` | `12` |
| `7頁` | `0px` | `verification.browser.cross_browser_390.firefox.overflow_390_px` | `0` |
| `7頁` | `44px` | `verification.browser.min_control_height_px` | `44` |
| `7頁` | `0件` | `verification.browser.external_requests` | `0` |
| `7頁` | `2件` | `verification.browser.download_checks` | `2` |
| `8頁` | `Q5` | `scope.series_by_question.Q5 （欄名）` | `E2501,A1101,A1301` |
| `8頁` | `14ファイル` | `claims.api_files` | `14` |
| `8頁` | `4道具` | `claims.mcp_tools` | `4` |
| `9頁` | `SSDSE-A-2026` | `data_version.0.id` | `SSDSE-A-2026` |
| `9頁` | `2026-12-13T00:23:31.001Z` | `data_version.0.retrieved_at` | `2026-12-13T00:23:31.001Z` |
| `9頁` | `471ad23bd8f9` | `data_version.0.sha256_prefix` | `471ad23bd8f9` |
| `9頁` | `SSDSE-B-2026` | `data_version.1.id` | `SSDSE-B-2026` |
| `9頁` | `2026-12-13T00:23:31.184Z` | `data_version.1.retrieved_at` | `2026-12-13T00:23:31.184Z` |
| `9頁` | `0fdbe5f603bb` | `data_version.1.sha256_prefix` | `0fdbe5f603bb` |
| `応募・作品概要` | `SSDSE-A-2026` | `data_version.0.id` | `SSDSE-A-2026` |
| `応募・作品概要` | `SSDSE-B-2026` | `data_version.1.id` | `SSDSE-B-2026` |
| `応募・作品概要` | `3課題` | `counts.topics` | `3` |
| `応募・作品概要` | `6題` | `counts.questions` | `6` |
| `応募・作品概要` | `12通り` | `counts.comparison_variants` | `12` |
| `応募・実用度` | `2020年` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `応募・実用度` | `15歳未満` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `応募・実用度` | `215,366人` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `応募・実用度` | `13,012人` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `応募・実用度` | `10.91%` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `応募・実用度` | `13.28%` | `highlights.0` | `2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。住民全員のうち15歳未満の割合は札幌市10.91%、千歳市13.28%。` |
| `応募・完成度` | `3課題` | `counts.topics` | `3` |
| `応募・完成度` | `6題` | `counts.questions` | `6` |
| `応募・完成度` | `12通り` | `counts.comparison_variants` | `12` |
| `応募・完成度` | `97件` | `claims.tests_passed` | `97` |
| `応募・完成度` | `93件` | `verification.npm_test.passed` | `93` |
| `応募・完成度` | `4件` | `verification.raw_source_tests.passed` | `4` |
| `応募・完成度` | `0件` | `claims.tsc_errors` | `0` |
| `応募・完成度` | `390px` | `claims.overflow_390_px （欄名）` | `0` |
| `応募・完成度` | `0px` | `claims.overflow_390_px` | `0` |
| `応募・挑戦度` | `14ファイル` | `claims.api_files` | `14` |
| `応募・挑戦度` | `4道具` | `claims.mcp_tools` | `4` |

<!-- 照合表ここまで -->

## 授業の場面を追試した記録

資料作成時にリポジトリのローカル配信で「札幌と千歳の子ども」の「割合」を開き、画面の割合・元表の行・データ版を確認した。同じ条件の静的 API と MCP の比較応答を照合し、ブラウザから保存したカードにも同じ計算結果・版・出典行が入ることを確かめた。

## 原稿からの訂正

| 変更前 | 資料での扱い | 出典 |
| --- | --- | --- |
| 試験は計92件通過 | 97件中97件通過 | `claims.tests_total`、`claims.tests_passed` |
| `npm test` は88件 | 93件中93件通過。原本照合の4件は同じ | `verification.npm_test`、`verification.raw_source_tests` |
| Chromium 159.0.8154.6 | Chromium 143.0.7499.4 | `verification.browser.engine` |
| Chromium 28状態 | 38状態 | `verification.browser.checked_states` |
| Firefox の起動状況のみ記載 | Firefox 144.0.2 で12状態を測定。幅390pxの横はみ出し0px | `verification.browser.cross_browser_390.firefox` |
| 保存した20枚をブラウザ測定結果と並記 | 同梱の画面は保存済み。現行の測定は「測定のみ」で、撮影とは別の実行 | `counts.screenshots`、`verification.browser.capture_mode`、README「提出資料用の成果物」 |
| MCP の課題一覧の正式名を追記する指示 | `list_challenges` と記載 | `verification.mcp_tools.0`、README「MCP」 |
| 原本照合の台本名を追記する指示 | `npm run verify:data` と記載。画面再測定のコマンドは出典の README から参照 | `verification.reproducible_with`、README「再現と試験」 |
| サイト5,637,015 bytes、加工済みデータ込み5,643,802 bytes | 現行値の5,639,081 bytesと5,645,868 bytesはこの記録に掲載 | `claims.site_bytes`、`verification.site_and_processed_bytes` |
| 規約名・URL・ハッシュの確認指示 | 利用条件と引用を最終頁に記載。ハッシュ先頭は facts の値を掲載し、全文は取得記録を参照 | README「出典と利用条件」、`THIRD_PARTY_NOTICES.md`、`data/manifests/source-manifest.json` |
| 実行 URL の掲載範囲を変更 | [公開中の実行サイト](https://driedsandwich.github.io/local-data-detective/)、静的 JSON、llms.txt、ローカル MCP を掲載 | README「授業で使う」「読むだけの API」「MCP」 |
| 題名と問いは差し込み指示 | 同梱の作品画面から「札幌と千歳の子ども」「子どもが多いまちは、割合も高い？」を確認して引用 | `submission/screens/1440-01-initial.png` |
| Q5 の正式な期間区分を確定後に画面を追加 | 年と対象集団が異なる組合せと、同年の住民の年齢別人口に替える操作を説明。基準日は最終頁の補足に今後確かめる点として記載 | README「計算の前提」 |
| 14頁の構成案と差し込み枠 | K3 本編、審査観点、入口と出典の順に9頁。保存済み画面は数値を照合できる箇所を切り出して使用 | 依頼の骨組み、`submission/screens/` |
