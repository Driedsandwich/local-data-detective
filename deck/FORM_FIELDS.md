# 応募フォーム

## 作品概要

小学校高学年から中学生が、公的統計の見せ方を読み解く授業の道具です。SSDSE-A-2026とSSDSE-B-2026をもとに、人数と割合、グラフの目盛り、年をそろえる3課題・6題・12通りの比較を用意しました。「調べる画面」でグラフと元表を見比べ、自分の結論を根拠つきの調査カードに残します。

空白を除いた字数 147字

<!-- facts: data_version.0.id=SSDSE-A-2026|data_version.1.id=SSDSE-B-2026|counts.topics=3課題|counts.questions=6題|counts.comparison_variants=12通り -->

## 実用度

先生が「子どもが多いまちは、割合も高い？」と問い、子どもは「人数」と「割合」を切り替えます。2020年の15歳未満の住民は札幌市215,366人、千歳市13,012人。割合は札幌市10.91%、千歳市13.28%です。順位が逆転する理由を各市の総人口から説明し、「端末に保存」で調査カードを持ち帰る授業案です。

空白を除いた字数 155字

<!-- facts: highlights.0#0=2020年|highlights.0#1=15歳未満|highlights.0#2=215,366人|highlights.0#3=13,012人|highlights.0#5=10.91%|highlights.0#6=13.28% -->

## 完成度

3課題・6題・12通りの比較と、根拠つき調査カードの端末保存を実装しました。試験97件が通過し、内訳はnpm test 93件と原本照合4件です。型検査のエラーは0件。Chromium、WebKit、Firefoxで測定した表示状態では、幅390pxの横はみ出しは0pxでした。カードから出典とCSV行をたどれます。

空白を除いた字数 156字

<!-- facts: counts.topics=3課題|counts.questions=6題|counts.comparison_variants=12通り|claims.tests_passed=97件|verification.npm_test.passed=93件|verification.raw_source_tests.passed=4件|claims.tsc_errors=0件|claims.overflow_390_px@key#0=390px|claims.overflow_390_px=0px -->

## 挑戦度

構成割合を出すには地域・年・対象集団をそろえ、増減を比べるには期間の長さをそろえます。画面・静的JSONの生成・MCPが共通の統計計算を使い、比較の判定と理由を返します。静的JSONは14ファイル、MCPは4道具です。AIからも値と出典の行をたどれ、調査カードの結論は子どもが自分の言葉で書きます。

空白を除いた字数 149字

<!-- facts: claims.api_files=14ファイル|claims.mcp_tools=4道具 -->

**出典**　[作品画面](https://driedsandwich.github.io/local-data-detective/)、[README「授業で使う」](../README.md#授業で使う)、[検証記録](../submission/facts.json)、[数値の出典](NUMBERS.md)
