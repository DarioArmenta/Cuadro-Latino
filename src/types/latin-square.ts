// Types for Latin Square DOE Calculator

export interface LatinSquareConfig {
  k: number;
  r: number;
  treatments: string[];
}

export interface LatinSquareCell {
  row: number;
  column: number;
  treatment: string;
  observations: number[];
}

export interface TotalsAndAverages {
  grandTotal: number;
  grandMean: number;
  N: number;
  treatmentTotals: Map<string, number>;
  treatmentMeans: Map<string, number>;
  rowTotals: number[];
  rowMeans: number[];
  columnTotals: number[];
  columnMeans: number[];
}

export interface CalculationStep {
  description: string;
  formula: string;
  values: number[];
  result: number;
}

export interface SumOfSquaresResult {
  value: number;
  steps: CalculationStep[];
}

export interface SumsOfSquares {
  SST: SumOfSquaresResult;
  SSTr: SumOfSquaresResult;
  SSR: SumOfSquaresResult;
  SSC: SumOfSquaresResult;
  SSE: SumOfSquaresResult;
}

export interface DegreesOfFreedom {
  treatments: number;
  rows: number;
  columns: number;
  error: number;
  total: number;
}

export interface MeanSquares {
  MSTr: number;
  MSR: number;
  MSC: number;
  MSE: number;
}

export interface FStatistics {
  F_Treatments: number;
  F_Rows: number;
  F_Columns: number;
}

export interface FCriticalValues {
  F_crit_treatments: number;
  F_crit_rows: number;
  F_crit_columns: number;
}

export interface PValues {
  treatments: number;
  rows: number;
  columns: number;
}

export interface ANOVATableRow {
  source: string;
  ss: number;
  df: number;
  ms: number;
  f: number | null;
  fCrit: number | null;
  significant: boolean | null;
}

export interface ANOVATable {
  rows: ANOVATableRow[];
  alpha: number;
}

export interface StatisticalConclusion {
  source: string;
  nullHypothesis: string;
  alternativeHypothesis: string;
  fStatistic: number;
  fCritical: number;
  isSignificant: boolean;
  conclusion: string;
}

export interface LatinSquareResults {
  config: LatinSquareConfig;
  totalsAndAverages: TotalsAndAverages;
  sumsOfSquares: SumsOfSquares;
  degreesOfFreedom: DegreesOfFreedom;
  meanSquares: MeanSquares;
  fStatistics: FStatistics;
  fCriticalValues: FCriticalValues;
  anovaTable: ANOVATable;
  conclusions: StatisticalConclusion[];
  success: boolean;
  error?: string;
}

export interface SampleDataPreset {
  name: string;
  description: string;
  k: number;
  r: number;
  treatments: string[];
  treatmentMatrix: string[][];
  observations: number[][][];
}
