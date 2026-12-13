# 応募フォーム

## 作品概要

小学校高学年から中学生が、公的統計の見せ方を読み解く授業の道具です。SSDSE-A-2026とSSDSE-B-2026をもとに、人数と割合、グラフの目盛り、年をそろえる3課題・6題・12通りの比較を用意しました。グラフと元表を照らし、自分の結論を根拠つきの調査カードに残します。

空白を除いた字数 139字

<!-- facts: data_version.0.id=SSDSE-A-2026|data_version.1.id=SSDSE-B-2026|counts.topics=3課題|counts.questions=6題|counts.comparison_variants=12通り -->

## 実用度

先生が「子どもが多いまちは、子どもの割合も高い？」と問い、子どもが人数と割合を切り替えます。2020年の15歳未満の住民は、人数では札幌市215,366人、千歳市13,012人。割合では札幌市10.91%、千歳市13.28%です。順位が逆転する理由を分母から説明し、カードに結論を書いて保存します。授業での学習効果は未測定です。

空白を除いた字数 164字

<!-- facts: highlights.0#0=2020年|highlights.0#1=15歳未満|highlights.0#2=215,366人|highlights.0#3=13,012人|highlights.0#5=10.91%|highlights.0#6=13.28% -->

## 完成度

3課題・6題・12通りの比較と、根拠つき調査カードの端末保存を実装。試験は97件通過し、内訳はnpm test 93件と原本照合4件です。型検査エラーは0件。Chromium、WebKit、Firefoxの測定では、幅390pxの横はみ出しは0pxでした。出典のCSV行と取得記録から元の値を確かめられます。

空白を除いた字数 152字

<!-- facts: counts.topics=3課題|counts.questions=6題|counts.comparison_variants=12通り|claims.tests_passed=97件|verification.npm_test.passed=93件|verification.raw_source_tests.passed=4件|claims.tsc_errors=0件|claims.overflow_390_px@key#0=390px|claims.overflow_390_px=0px -->

## 挑戦度

構成割合は地域と年、期間比較は期間の長さをそろえ、比較の可否と理由を示します。画面・静的JSONの生成・MCPが同じデータ版と統計計算を使用。静的JSONのAPIは14ファイル、MCPは4道具です。AIからも数と出典の行を確認でき、調査カードに残す結論は子どもが書きます。

空白を除いた字数 136字

<!-- facts: claims.api_files=14ファイル|claims.mcp_tools=4道具 -->
