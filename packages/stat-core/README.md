# まちのデータ探偵 — stat-core

SSDSE-A/B-2026を使い、人数・割合・軸・年・期間を確かめるTypeScriptの計算ライブラリです。画面とサーバーの組み方は[リポジトリの案内](../../README.md)に記載しています。5つの公開関数は同期・副作用なしで、通常の戻り値はJSONとして保存できます。出典と加工を示す調査カードをJSONとMarkdownで作れます。

独立行政法人統計センターのSSDSEを加工して作成した独自教材です。**統計センターの公式教材ではありません。** コンテストへの公開・応募・送信は行っていません。

## 実行

Node.js 20以上。実際の検証環境はNode.js 26.13.0です。

```sh
export npm_config_cache="$PWD/.npm-cache"
npm ci
npm test
npx tsc --noEmit
npm run verify:data
npm run examples
```

`.npmrc`でnpm cacheの既定値をこのプロジェクト内の`.npm-cache/`に設定しています。上の`export`は実行環境に既存のcache設定があってもプロジェクト内を使うためです。依存の再現には同梱の`package-lock.json`を使ってください。試験と計算は、インストール後はネットワーク不要です。ライブラリから外部通信はしません。

- `src/`：公開関数・型。入口は`src/index.ts`。
- `test/fixtures/`：手作りA/B形CSV。各5地域、欠けと総人口0を含む架空データ（地域コードはテスト上の識別子）。
- `test/core.test.ts`：手計算の定数による単体試験。
- `test/integration/real-data.test.ts`：実CSVから抽出した値でQ1〜Q6、出典行、カードを検証。原本の再取得と原本を使う検査は[リポジトリの案内](../../README.md)に記載しています。
- `data/`：利用条件のHTML原本2頁、取得記録。CSV原本2本と解説PDF2本はリポジトリ直下の `npm run fetch:data` でここに復元されます。
- `examples/`：実データ6題のJSON/Markdownカードと課題JSON。結論は記入例で、子どもの実際の回答ではありません。
- `ACCEPTANCE.md`：実装前に固定した合格条件。
- `validation.json`：最終検証記録。

## 使い方

配布CSVはShift_JIS（CP932系）です。`loadSSDSE`はデコード済みの文字列を受け取ります。原本をUTF-8として読むと日本語が壊れます。手作りfixturesはUTF-8です。

```ts
import { readFileSync } from 'node:fs';
import {
  loadSSDSE, observe, compareValues, getChallenge, makeEvidenceCard,
} from './src/index.js';

const text = new TextDecoder('shift_jis', { fatal: true }).decode(
  readFileSync('data/SSDSE-B-2026.csv'),
);
const ds = loadSSDSE(text, 'B');
const population = observe(ds, 'R01000', 'A1101', 2023);
// population.value === 5092000
// population.evidence: 版、地域、項目、年、単位、CSV物理行番号、URL、元統計

const result = compareValues(ds, {
  type: 'time',
  left:  { area_code: 'R01000', item_code: 'A1101', year: 2022 },
  right: { area_code: 'R01000', item_code: 'A1101', year: 2023 },
  axis_lower: 5000000,
});
// difference: -48000, percent_change: -0.933852140...
// axis.lengths: [140000, 92000], axis.percent_change: -34.285714...

const challenge = getChallenge('Q3', ds);
if (challenge.available) {
  const card = makeEvidenceCard(challenge, {
    conclusion: '人数の減少率と棒の見える長さの減少率は違う。',
    explanation: '軸の下限を変えて確かめた。',
  }, result);
  console.log(JSON.stringify(card.json, null, 2));
  console.log(card.markdown);
}
```

TypeScriptソースを公開するパッケージです。サンプルの実行には`tsx`（同梱の開発依存）などTypeScript実行環境を使います。コンパイル済み配布物は生成していません。

## 入力と戻り値の型

正確なexport型定義は[`src/types.ts`](src/types.ts)、地域指定は[`src/challenges.ts`](src/challenges.ts)にあります。表中の`null`は意図した欠け・非該当・計算不可であり、0とは違います。

| 関数 | 入力 | 戻り値 |
|---|---|---|
| `loadSSDSE(csvText, kind)` | デコード済み文字列、`'A' \| 'B'` | `Dataset`：`dataset_version, kind, source_url, items, rows` |
| `observe(ds, area_code, item_code, year?)` | データ、文字列の地域・項目コード、任意の整数年 | `Observation`：`value, raw, name, status, reasons, evidence` |
| `compareValues(ds, query)` | `CompareQuery`（下記） | `ComparisonResult`：値、差、%、ポイント、期間、式、比較可否、理由、軸、根拠 |
| `getChallenge(id, ds, area?)` | `Q1`〜`Q6`、データ、任意の地域 | `Challenge`：出題可否、理由、課題文、クエリ、計算結果、根拠、期待の結論 |
| `makeEvidenceCard(challenge, choices, result)` | 成立課題、`{ conclusion: string, explanation?: string }`、1つまたは配列の計算結果 | `{ json, markdown }`。`json`に課題、子どもの結論、計算結果、式、年、出典、加工表示 |

`Dataset.items[code]`は`{ code, name, year, unit, year_label, population, definition_source, supported }`です。Aの`year`は項目ごとの整数、Bは`'row'`という識別値で、実年は`rows[].year`および`Observation.evidence.year`に入ります。Aの`rows[].year`は単一年がないため`null`です。行には`area_code, prefecture, municipality, source_row, values, raw`を持ちます。

全列の数値・欠け・日本語名・年は読みますが、**単位と集団の定義を検証して計算に対応するのは2026版の指定6項目のみ**です。他の項目や他版は`unit: null, supported: false`とし、比較を拒否します。未確認の単位を推測して人数にしません。

```ts
type ObservationRef = {
  area_code: string;
  item_code: string;
  year?: number;
};
type MeasureRef = ObservationRef & {
  denominator?: { item_code: string; area_code?: string; year?: number };
};
type CompareQuery =
  | {
      type: 'count' | 'share' | 'time';
      left: MeasureRef;
      right?: MeasureRef;
      axis_lower?: number;
    }
  | {
      type: 'period';
      left: { start: MeasureRef; end: MeasureRef };
      right: { start: MeasureRef; end: MeasureRef };
    };
```

- `count`：同年・同項目の人数や学校数。`right`必須、分母不可。
- `share`：同年・同項目・同じ分母定義の割合。両側に分母が必要。Q5のように単独の割合を点検する場合だけ`right`を省略可能。
- `time`：同じ地域・項目の開始年→終了年。`right`必須。両側に分母を付ければ割合の時点差になる。終了年は開始年より後。
- `period`：同じ地域・項目の2期間。それぞれ`time`として計算する。期間長が異なる場合、全体は「比べられない」、各期間の計算は`periods[0/1]`に残る。同じ長さなら期間ごとの変化量の差を返す。年率換算はしない。

分母の地域と年を省略すると分子の指定を継承します。Aで年を両方省略した場合も、実際にはそれぞれの項目年を使い、年の一致を検査します。Bでは年を省略して複数行が該当すると`ambiguous`になり、最新年を勝手に選びません。

`ComparisonResult`の主要フィールド：

| フィールド | 意味 |
|---|---|
| `values[]` | 実数または割合の値、単位、分子と分母のObservation、式、値単位の比較可否 |
| `difference` | 常に右−左。実数では人/校、割合ではポイント。比較不可時は`null` |
| `percent_change` | 実数の`(右−左) ÷ 左 × 100`。割合比較では`null` |
| `point_difference` | 割合の`右%−左%`。実数比較では`null` |
| `difference_unit` | `'人' \| '校' \| 'ポイント' \| null` |
| `duration_years` | `終了年−開始年`。両端を含めた行数ではない |
| `comparable, verdict` | この比較の定義に合うか。人口減少の原因等まで保証するものではない |
| `reasons[], warnings[]` | 安定した機械用`code`と日本語`message`。warningsは比較を止めない注記 |
| `formulas[]` | 丸め前の数値を使った式。表示するときだけ丸める |
| `axis` | 下限、見える長さ、長さの増減率、式、設計値である注記、軸自体の有効性 |
| `evidence[]` | 重複除去した根拠。版、種類、地域、項目、年、年表記、単位、物理行、CSV/解説URL、元統計 |
| `periods[]` | 期間比較での2つの完全な時点差結果。その他は空配列 |

比較不可でも、元の観測値と割り算の算術値は`values`に残す場合があります。**値の存在だけで比較可能と判断せず、`comparable`と`reasons`を必ず使ってください。** Q5の4.43%はこの例です。差・率の結論は出しません。

`axis.lengths[i] = values[i].value − axis_lower`です。軸の下限は0以上。下限が値を超えた棒は`null`、初期の長さが0なら長さの増減率は`null`です。負の長さや無限の率を描画用の値として返しません。軸に問題があっても観測値自体の比較は別に判定します。`origin: 'teaching_design'`と「観測値ではありません」の注記を常に付けます。

不正なCSV構造（版、見出し、列数、重複地域・年、地域コード、年）や不正な関数引数は`Error`を投げます。読み取りアダプター側でJSONエラーに変換してください。欠け・存在しない地域/項目・曖昧な年・比較不可は通常のJSON戻り値です。`NaN`/`Infinity`は計算値として返しません。

## 出題の条件

地域の自動探索はしません。省略時は固定の教材用地域を使います。`area`は地域コード1つ、Q1のみ`[地域1, 地域2]`も受け取ります。Q1で1つだけ指定すると第2地域は固定の千歳です。他の題では配列の先頭を使います。

| 課題 | 固定の地域・項目・年 | 必須条件 |
|---|---|---|
| Q1 | A、札幌/千歳、A1301/A1101、2020 | 人数と割合の順位が厳密に逆転。同順位不可 |
| Q2 | B、東京、A1301/A1101、2012→2023 | 人数が増え、割合が下がる |
| Q3 | B、北海道、A1101、2022→2023、下限500万 | 両値が下限より大きく、減少し、見える減少率の絶対値が大きくなる |
| Q4 | B、北海道、E2501、2022→2023、下限20万 | Q3と同じ軸・減少条件 |
| Q5 | A、札幌、E2501 2024 / A1101 2020 | 両観測値が存在、分母正、年差4、集団相違 |
| Q6 | B、北海道、E2501、2012→2023と2022→2023 | 11年と1年の値がそろい、11年間の減少数が直近1年より大きい |

不成立なら`available: false, expected_conclusion: null`と理由を返します。Q5/Q6は「比べられない」を学ぶため、結果が比較不可でも出題条件は成立します。

カードには、`compareValues`で軸・分母・年を変えて調べた結果を渡せます。使った選択は`results[].query`にそのまま入ります。課題と違うデータ版、空の結果、不成立課題、空の結論は拒否します。子どもの結論は正誤にかかわらず保存します。関数は同一アプリ内で生成した計算結果を受け取る前提で、外部から届くJSONの真正性認証や改ざん検出器ではありません。

## 年・分母・単位と原文の再確認

2026-11-11（UTC）に、指定されたCSV・PDF・2頁を確認しました。取得日時の秒以下は[`data/manifest.json`](data/manifest.json)にUTCのISO 8601で記録しています。原本を再取得する際は、取得時のバイト列のハッシュを照合します。

- Aは3行の項目情報、1741地域、125項目。最初の列は地域コード。年は2行目の項目ごと。根拠：[A解説pp.1–2](https://www.nstac.go.jp/files/kaisetsu-A-2026.pdf#page=1)とCSV先頭3行。
- Bは2行の項目情報、47都道府県×12年＝564データ行、109項目。最初の列は年、`Code`は地域コード。2012〜2023の収録で、2026は版名。根拠：[B解説pp.1–2](https://www.nstac.go.jp/files/kaisetsu-B-2026.pdf#page=1)とCSV先頭2行。
- A1101/A1301/A1302/A1303は「人」、Aでは2020。E2101は「校」、E2501は「人」、Aでは2024。根拠：[A解説pp.5,7](https://www.nstac.go.jp/files/kaisetsu-A-2026.pdf#page=5)、[B解説pp.4–5](https://www.nstac.go.jp/files/kaisetsu-B-2026.pdf#page=4)。対象以外のA系項目すべてが2020という意味ではありません。
- 原資料は年次を「年度」で表示する方針です（[A解説p.4](https://www.nstac.go.jp/files/kaisetsu-A-2026.pdf#page=4)）。本教材の表示は人口を「年」、学校を「年度」に分け、元の整数年は維持します。
- Aの国勢調査2020は10月1日の調査と[A解説p.4](https://www.nstac.go.jp/files/kaisetsu-A-2026.pdf#page=4)で確認できます。**B人口すべての基準日「10月1日」と学校の基準日「5月1日」は、指定されたCSV・PDF内で直接確認できず未確認です。** 数値として日付を補完せず、観測年・年度だけを出力します。追加資料の取得はしていません。
- B人口の元統計は、5年ごとの国勢調査年が「国勢調査報告」、それ以外が「人口推計」です（[B解説p.4](https://www.nstac.go.jp/files/kaisetsu-B-2026.pdf#page=4)）。学校2項目の出典は学校基本調査報告書です。
- 2016年度以降、義務教育学校は小学校と別枠です（[A解説p.3](https://www.nstac.go.jp/files/kaisetsu-A-2026.pdf#page=3)）。Q6にはこの注記を付けます。E2501の差から地域の子ども全体の減少や原因を断定しません。
- 比較可否の判定は本教材の設計です。住民の年齢別人口÷同地域・同年の総人口のみ構成割合として対応します。学校ベースの児童数を住民の年齢別人口と同じ集団とは扱いません。児童数/学校数の「1校当たり人数」は%とは違う量なので、このコアでは未対応です。
- 分母はCSVのA1101そのものです。年齢3区分の和から総人口を再構成せず、合計を一致させる補正もしません。

前の下調べと、今回の対象列の構造・年・単位・6題の数値に相違はありません。日付については上記の未確認が残ります。

## 実CSVの再計算結果

表示だけ小数第2位に丸めています。内部計算とカードの式は丸め前の値です。

| 題 | 確認した値 |
|---|---|
| Q1 | 札幌 215,366 / 1,973,395＝10.91%、千歳 13,012 / 97,950＝13.28%。人数は札幌、割合は千歳 |
| Q2 | 1,494,000→1,513,000、+19,000人・+1.27%。総人口13,234,000→14,086,000。11.29%→10.74%、−0.55ポイント |
| Q3 | 5,140,000→5,092,000、−48,000人・−0.93%。見える長さ140,000→92,000、−34.29% |
| Q4 | 227,372→221,397、−5,975人・−2.63%。見える長さ27,372→21,397、−21.83% |
| Q5 | 87,431 / 1,973,395＝4.43%（算術値）。2024年度/2020年、年と集団が違い比較不可 |
| Q6 | 265,023→221,397、−43,626人・−16.46%、11年間。直近1年間は−5,975人・−2.63% |

この表の根拠は再取得できる公式CSVと[`test/integration/real-data.test.ts`](test/integration/real-data.test.ts)です。取得した原本の再検証は`npm run verify:data`でできます。

## 出典と利用条件（原文引用）

出典：独立行政法人統計センター [SSDSE（教育用標準データセット）のページ](https://www.nstac.go.jp/use/literacy/ssdse/)、[SSDSE-A-2026](https://www.nstac.go.jp/files/SSDSE-A-2026.csv)、[SSDSE-B-2026](https://www.nstac.go.jp/files/SSDSE-B-2026.csv)（2026-11-11取得）。SSDSEの元の体系は総務省統計局「統計でみる都道府県・市区町村のすがた（社会・人口統計体系）」です。対応する解説PDFはCSVと一緒に取り直せます。

[SSDSE案内「出典の記載」](https://www.nstac.go.jp/use/literacy/ssdse/)の原文：

> 本コンテンツを利用する際は、出典を記載してください。

[サイトポリシー「出典の記載について」](https://www.nstac.go.jp/info/site-policy/)の原文抜粋：

> 編集・加工等を行ったことを記載してください。

同ポリシーでは出典とは別に加工の明示が必要で、加工した情報を統計センターの作成物のように公表・利用することは禁止されています。別の利用ルールがあるものを除き、複製・翻案などと商用利用を認めています。ロゴ等の適用外コンテンツ、第三者の権利に関する条項もあります。ここではロゴ・バナーは使っていません。引用箇所を含む原HTMLは`data/ssdse.html`と`data/site-policy.html`に保存しました。

加工表示：**「独立行政法人統計センター SSDSE-A-2026 / SSDSE-B-2026をもとに、『まちのデータ探偵』が割合・差・増減率・軸の見える長さを計算して作成。統計センターの公式教材ではありません。」** カードにも同趣旨の出典と加工表示を必ず含めます。

## 作っていないこと・限界

このパッケージは計算の芯です。画面・静的API・MCPはリポジトリ直下にあります。地域の自動選択、自由な問いの解釈、AI説明生成、認証、永続DBは計算の対象外です。

統計上の因果関係、地域の境界変更、各年の定義変更全般、計数の精度や丸めの影響を自動検証するものではありません。対応は指定された6項目と2026版に限定し、地域の不成立理由を返すことを優先しています。基準日の未確認事項は`validation.json`の`known_gaps`にも記録しています。
