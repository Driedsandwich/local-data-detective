export type Kind = 'A' | 'B';
export type Year = number;
export type Unit = '人' | '校' | null;
export interface Reason { code: string; message: string }
export interface Item {
  code: string; name: string; year: Year | 'row'; unit: Unit;
  year_label: '年' | '年度' | '未確認';
  population: 'residents' | 'school_pupils' | 'schools' | 'unknown';
  definition_source: string; supported: boolean;
}
export interface DataRow {
  area_code: string; prefecture: string; municipality: string | null;
  year: Year | null; source_row: number;
  values: Record<string, number | null>; raw: Record<string, string>;
}
export interface Dataset {
  dataset_version: string; kind: Kind; source_url: string;
  items: Record<string, Item>; rows: DataRow[];
}
export interface Evidence {
  dataset_version: string; kind: Kind; area_code: string; item_code: string;
  year: Year | null; year_label: Item['year_label']; unit: Unit;
  source_row: number | null; source_url: string; definition_source: string;
  original_source: string;
}
export interface Observation {
  value: number | null; raw: string | null; name: string | null;
  status: 'ok' | 'missing' | 'not_found' | 'ambiguous';
  reasons: Reason[]; evidence: Evidence;
}
export interface ObservationRef { area_code: string; item_code: string; year?: Year }
export interface MeasureRef extends ObservationRef {
  denominator?: { item_code: string; area_code?: string; year?: Year };
}
export interface PairQuery {
  type: 'count' | 'share' | 'time'; left: MeasureRef; right?: MeasureRef;
  axis_lower?: number;
}
export interface PeriodRef { start: MeasureRef; end: MeasureRef }
export interface PeriodQuery { type: 'period'; left: PeriodRef; right: PeriodRef }
export type CompareQuery = PairQuery | PeriodQuery;
export interface ComputedValue {
  value: number | null; unit: Unit | '%'; numerator: Observation;
  denominator: Observation | null; formula: string;
  comparable: boolean; reasons: Reason[];
}
export interface AxisView {
  origin: 'teaching_design'; note: string; lower: number | null;
  lengths: (number | null)[]; percent_change: number | null;
  valid: boolean; reasons: Reason[]; formulas: string[];
}
export interface ComparisonResult {
  query: CompareQuery; values: ComputedValue[];
  difference: number | null; difference_unit: Unit | 'ポイント';
  percent_change: number | null; point_difference: number | null;
  duration_years: number | null; periods: ComparisonResult[];
  comparable: boolean; verdict: '比べられる' | '比べられない';
  reasons: Reason[]; warnings: Reason[]; formulas: string[];
  axis: AxisView | null; evidence: Evidence[];
}
export type ChallengeId = 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'Q5' | 'Q6';
export interface Challenge {
  id: ChallengeId; dataset_version: string; title: string; prompt: string;
  available: boolean; reasons: Reason[]; queries: CompareQuery[];
  results: ComparisonResult[]; evidence: Evidence[];
  expected_conclusion: string | null;
}
export interface CardChoices { conclusion: string; explanation?: string }
export interface EvidenceCard {
  json: {
    schema_version: '1.0'; challenge: { id: ChallengeId; title: string; prompt: string };
    choices: CardChoices; results: ComparisonResult[]; evidence: Evidence[];
    years: number[]; formulas: string[]; sources: string[];
    processing: string; official: false;
  };
  markdown: string;
}
