const reference = name => ({ $ref: `#/components/schemas/${name}` });
const string = { type: 'string' };
const strings = { type: 'array', items: string };
const array = items => ({ type: 'array', items });
const object = (properties, required = Object.keys(properties)) => ({ type: 'object', properties, required });

export function documentOpenAPI(index) {
  const routes = [
    [index.endpoints.index, 'Index', 'APIの入口と相対パス一覧'],
    [index.endpoints.challenges, 'Challenges', '課題・題・使う系列・地域コード・観測年'],
    ...Object.entries(index.endpoints.observations).map(([id, url]) => [url, 'Observations', `${id} の観測値・分母・単位・CSVの行`]),
    ...Object.entries(index.endpoints.results).map(([id, url]) => [url, 'Results', `${id} の操作条件ごとの比較結果`]),
  ];
  const paths = Object.fromEntries(routes.map(([url, schema, summary]) => [`/api/v1/${url.slice(2)}`, {
    get: {
      operationId: url.slice(2).replace('.json', '').replace('/', '_'),
      summary,
      responses: {
        200: { description: '固定のSSDSE 2026年版から生成したJSON', content: { 'application/json': { schema: reference(schema) } } },
        404: { description: '配信先の静的ホストにファイルがない場合' },
      },
    },
  }]));
  const withEnvelope = properties => ({ allOf: [reference('Envelope'), object(properties)] });
  return {
    openapi: '3.1.0',
    info: {
      title: 'まちのデータ探偵', version: '1.0.0',
      description: '読み取り専用の静的API。入力条件は各結果の conditions に収録。クエリパラメーターは使用しません。',
      license: { name: 'SSDSEの利用条件（データ）', url: 'https://www.nstac.go.jp/info/site-policy/' },
    },
    servers: [{ url: 'https://driedsandwich.github.io/local-data-detective', description: 'GitHub Pages の公開 API' }],
    paths,
    components: {
      schemas: {
        Envelope: object({
          schema_version: string,
          data_version: array(object({
            id: string, kind: { enum: ['A', 'B'] }, url: { type: 'string', format: 'uri' },
            retrieved_at: { type: 'string', format: 'date-time' }, sha256_prefix: { type: 'string', pattern: '^[a-f0-9]{12}$' },
          })),
          sources: object({ publisher: string, catalog_url: string, policy_url: string, processing: string, csv_urls: strings }),
          conditions: { type: 'object', description: '計算の前提、または見方・軸・年の選択肢と計算クエリ。' },
          evidence_ids: strings,
        }),
        Index: withEnvelope({ endpoints: { type: 'object' } }),
        Challenges: withEnvelope({
          answers: object({ correct: string, revise: string, incomparable: string }),
          topics: array(object({
            id: string, label: string, questions: array(object({
              id: reference('QuestionId'), title: string, hypothesis: string, series: strings,
              regions: array(object({ code: string, name: string })), years: array({ type: 'integer' }),
              control: { enum: ['view', 'axis', 'year'] }, options: strings, observations: string, results: string,
            })),
          })),
        }),
        QuestionId: { enum: ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6'] },
        Evidence: object({
          dataset_version: string, area_code: string, item_code: string, year: { type: ['integer', 'null'] },
          year_label: string, unit: { type: ['string', 'null'] }, source_row: { type: ['integer', 'null'], description: 'CSVの1起点の行番号（見出しを含む）' },
          source_url: string, definition_source: string, original_source: string,
        }),
        Observation: object({
          value: { type: ['number', 'null'] }, raw: { type: ['string', 'null'] },
          name: { type: ['string', 'null'] }, status: { enum: ['ok', 'missing', 'not_found', 'ambiguous'] }, evidence: reference('Evidence'),
        }),
        Observations: withEnvelope({
          id: reference('QuestionId'),
          observations: array({ allOf: [reference('Observation'), object({ evidence_id: string, region: string })] }),
          uses: array(object({
            conditions: { type: 'object' },
            values: array(object({ numerator: string, denominator: { type: ['string', 'null'] } })),
          })),
        }),
        Comparison: object({
          comparable: { type: 'boolean' }, verdict: string,
          reasons: array(object({ code: string, message: string })),
          warnings: array(object({ code: string, message: string })),
          difference: { type: ['number', 'null'] }, difference_unit: { type: ['string', 'null'] },
          percent_change: { type: ['number', 'null'] }, point_difference: { type: ['number', 'null'] },
          duration_years: { type: ['integer', 'null'] },
          values: array(object({
            value: { type: ['number', 'null'] }, unit: { type: ['string', 'null'] }, numerator: reference('Observation'),
            denominator: { anyOf: [reference('Observation'), { type: 'null' }] }, formula: string,
          })),
          formulas: strings, evidence: array(reference('Evidence')),
          axis: { type: ['object', 'null'], description: '棒の下限、見える長さ、見える長さの増減率。教材設定。' },
          periods: array(reference('Comparison')),
        }),
        Results: withEnvelope({ id: reference('QuestionId'), variants: array({
          allOf: [reference('Envelope'), object({ id: reference('QuestionId'), result: reference('Comparison') })],
        }) }),
      },
    },
  };
}
