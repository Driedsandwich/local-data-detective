# 応募フォーム

## 作品概要

まちのデータ探偵は、小学校高学年から中学生が地域の公的統計を読み解く教材です。人数と割合・目盛り・年をそろえる3テーマに、2題ずつ計6題あります。グラフを切り替え、元表の数字と出典から何をどう比べたかを確かめます。根拠付きの調査カードに自分の言葉で結論を残します。

空白込みの字数 132字

<!-- facts: counts.topics=3テーマ|api:challenges.json:topics.*.questions@length=2題|counts.questions=6題 -->

## 実用度

令和7年度の全国学力・学習状況調査の小学校算数では、ブロッコリーの出荷量の増減をグラフで判断し、理由を書く設問の正答率が札幌市の公立小学校で31.3%でした。この設問の全国の全解答のうち、割合を見て減ったと判断したとみられる解答は17.9%でした。本作では人数と割合を切り替え、元表で数字を確かめて理由を調査カードに書く練習ができます。

空白込みの字数 168字

<!-- facts: source:sapporo-year=令和7年度|source:sapporo-rate=31.3%|source:ratio-misread=17.9% -->

## 完成度

6題・12通りの比較、元表の参照、根拠付き調査カードの端末保存を実装しました。通常試験93件（画面と公開データの計算など）と原本照合4件（値や出典行と原表の一致など）は、計97件すべてで期待した結果と一致しました。Chromium・WebKit・Firefoxで測定し、幅390pxで横はみ出しは0pxでした。

空白込みの字数 155字

<!-- facts: counts.questions=6題|counts.comparison_variants=12通り|verification.npm_test.passed=93件|verification.raw_source_tests.passed=4件|claims.tests_passed=97件|claims.overflow_390_px@key#0=390px|claims.overflow_390_px=0px -->

## 挑戦度

6題で、地域の公的統計の元表で比較条件を確かめ、結論を言い直し、出典とともに調査カードに残します。誤解を招くグラフを見抜く教材には「すうじ探偵事務所」やFake Chart Detectiveなどの先行例があります。画面の比較結果は公開データで読め、AIから同じ計算を呼び出せます。原本の新版を登録し、使う地域・年・項目を見直して教材を作り直し、全国の収録データで別の町の題へ広げる計画です。

空白込みの字数 196字

<!-- facts: counts.questions=6題 -->

**出典**　[作品画面](https://driedsandwich.github.io/local-data-detective/) ／ [授業案](../README.md#授業で使う) ／ [学力調査・先行例・全国データの出典](SOURCES.md) ／ [検証記録](../submission/facts.json) ／ [数値の照合表](NUMBERS.md)
