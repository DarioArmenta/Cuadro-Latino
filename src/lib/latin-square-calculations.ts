// Latin Square DOE Calculations

import type {
  LatinSquareConfig,
  LatinSquareCell,
  TotalsAndAverages,
  SumsOfSquares,
  SumOfSquaresResult,
  DegreesOfFreedom,
  MeanSquares,
  FStatistics,
  FCriticalValues,
  ANOVATable,
  ANOVATableRow,
  StatisticalConclusion,
  LatinSquareResults,
} from "@/types/latin-square";
import { fCriticalValue, round } from "@/lib/statistics";

export function calculateTotalsAndAverages(
  cells: LatinSquareCell[][],
  config: LatinSquareConfig
): TotalsAndAverages {
  const { k, r, treatments } = config;
  const N = k * k * r;
  
  let grandTotal = 0;
  for (let i = 0; i < k; i++) {
    for (let j = 0; j < k; j++) {
      for (let rep = 0; rep < r; rep++) {
        grandTotal += cells[i][j].observations[rep] || 0;
      }
    }
  }
  
  const grandMean = grandTotal / N;
  
  const treatmentTotals = new Map<string, number>();
  const treatmentMeans = new Map<string, number>();
  
  for (const treatment of treatments) {
    let total = 0;
    let count = 0;
    
    for (let i = 0; i < k; i++) {
      for (let j = 0; j < k; j++) {
        if (cells[i][j].treatment === treatment) {
          for (let rep = 0; rep < r; rep++) {
            total += cells[i][j].observations[rep] || 0;
            count++;
          }
        }
      }
    }
    
    treatmentTotals.set(treatment, total);
    treatmentMeans.set(treatment, total / count);
  }
  
  const rowTotals: number[] = [];
  const rowMeans: number[] = [];
  
  for (let i = 0; i < k; i++) {
    let total = 0;
    for (let j = 0; j < k; j++) {
      for (let rep = 0; rep < r; rep++) {
        total += cells[i][j].observations[rep] || 0;
      }
    }
    rowTotals.push(total);
    rowMeans.push(total / (k * r));
  }
  
  const columnTotals: number[] = [];
  const columnMeans: number[] = [];
  
  for (let j = 0; j < k; j++) {
    let total = 0;
    for (let i = 0; i < k; i++) {
      for (let rep = 0; rep < r; rep++) {
        total += cells[i][j].observations[rep] || 0;
      }
    }
    columnTotals.push(total);
    columnMeans.push(total / (k * r));
  }
  
  return {
    grandTotal,
    grandMean,
    N,
    treatmentTotals,
    treatmentMeans,
    rowTotals,
    rowMeans,
    columnTotals,
    columnMeans,
  };
}

export function calculateSST(
  cells: LatinSquareCell[][],
  totals: TotalsAndAverages,
  config: LatinSquareConfig
): SumOfSquaresResult {
  const { k, r } = config;
  const { grandTotal, N } = totals;
  
  let sumSquaredObs = 0;
  for (let i = 0; i < k; i++) {
    for (let j = 0; j < k; j++) {
      for (let rep = 0; rep < r; rep++) {
        const val = cells[i][j].observations[rep] || 0;
        sumSquaredObs += val * val;
      }
    }
  }
  
  const correctionFactor = (grandTotal * grandTotal) / N;
  const SST = sumSquaredObs - correctionFactor;
  
  return { value: round(SST, 6), steps: [] };
}

export function calculateSSTr(
  totals: TotalsAndAverages,
  config: LatinSquareConfig
): SumOfSquaresResult {
  const { k, r, treatments } = config;
  const { grandTotal, treatmentTotals, N } = totals;
  
  let sumSquaredTreatmentTotals = 0;
  for (const treatment of treatments) {
    const total = treatmentTotals.get(treatment) || 0;
    sumSquaredTreatmentTotals += total * total;
  }
  
  const divisor = k * r;
  const adjustedSum = sumSquaredTreatmentTotals / divisor;
  const correctionFactor = (grandTotal * grandTotal) / N;
  const SSTr = adjustedSum - correctionFactor;
  
  return { value: round(SSTr, 6), steps: [] };
}

export function calculateSSR(
  totals: TotalsAndAverages,
  config: LatinSquareConfig
): SumOfSquaresResult {
  const { k, r } = config;
  const { grandTotal, rowTotals, N } = totals;
  
  let sumSquaredRowTotals = 0;
  for (let j = 0; j < k; j++) {
    sumSquaredRowTotals += rowTotals[j] * rowTotals[j];
  }
  
  const divisor = k * r;
  const adjustedSum = sumSquaredRowTotals / divisor;
  const correctionFactor = (grandTotal * grandTotal) / N;
  const SSR = adjustedSum - correctionFactor;
  
  return { value: round(SSR, 6), steps: [] };
}

export function calculateSSC(
  totals: TotalsAndAverages,
  config: LatinSquareConfig
): SumOfSquaresResult {
  const { k, r } = config;
  const { grandTotal, columnTotals, N } = totals;
  
  let sumSquaredColumnTotals = 0;
  for (let l = 0; l < k; l++) {
    sumSquaredColumnTotals += columnTotals[l] * columnTotals[l];
  }
  
  const divisor = k * r;
  const adjustedSum = sumSquaredColumnTotals / divisor;
  const correctionFactor = (grandTotal * grandTotal) / N;
  const SSC = adjustedSum - correctionFactor;
  
  return { value: round(SSC, 6), steps: [] };
}

export function calculateSSE(
  SST: number,
  SSTr: number,
  SSR: number,
  SSC: number
): SumOfSquaresResult {
  const SSE = SST - SSTr - SSR - SSC;
  return { value: round(SSE, 6), steps: [] };
}

export function calculateDegreesOfFreedom(config: LatinSquareConfig): DegreesOfFreedom {
  const { k, r } = config;
  
  return {
    treatments: k - 1,
    rows: k - 1,
    columns: k - 1,
    error: (k - 1) * (k - 2) + k * k * (r - 1),
    total: k * k * r - 1,
  };
}

export function calculateMeanSquares(
  SSTr: number,
  SSR: number,
  SSC: number,
  SSE: number,
  df: DegreesOfFreedom
): MeanSquares {
  return {
    MSTr: round(SSTr / df.treatments, 6),
    MSR: round(SSR / df.rows, 6),
    MSC: round(SSC / df.columns, 6),
    MSE: round(SSE / df.error, 6),
  };
}

export function calculateFStatistics(ms: MeanSquares): FStatistics {
  return {
    F_Treatments: round(ms.MSTr / ms.MSE, 4),
    F_Rows: round(ms.MSR / ms.MSE, 4),
    F_Columns: round(ms.MSC / ms.MSE, 4),
  };
}

export function calculateFCriticalValues(
  df: DegreesOfFreedom,
  alpha: number = 0.05
): FCriticalValues {
  return {
    F_crit_treatments: round(fCriticalValue(alpha, df.treatments, df.error), 4),
    F_crit_rows: round(fCriticalValue(alpha, df.rows, df.error), 4),
    F_crit_columns: round(fCriticalValue(alpha, df.columns, df.error), 4),
  };
}

export function buildANOVATable(
  SST: number,
  SSTr: number,
  SSR: number,
  SSC: number,
  SSE: number,
  df: DegreesOfFreedom,
  ms: MeanSquares,
  fStats: FStatistics,
  fCrit: FCriticalValues,
  alpha: number = 0.05
): ANOVATable {
  const rows: ANOVATableRow[] = [
    {
      source: "Tratamientos",
      ss: SSTr,
      df: df.treatments,
      ms: ms.MSTr,
      f: fStats.F_Treatments,
      fCrit: fCrit.F_crit_treatments,
      significant: fStats.F_Treatments > fCrit.F_crit_treatments,
    },
    {
      source: "Renglones (Bloque I)",
      ss: SSR,
      df: df.rows,
      ms: ms.MSR,
      f: fStats.F_Rows,
      fCrit: fCrit.F_crit_rows,
      significant: fStats.F_Rows > fCrit.F_crit_rows,
    },
    {
      source: "Columnas (Bloque II)",
      ss: SSC,
      df: df.columns,
      ms: ms.MSC,
      f: fStats.F_Columns,
      fCrit: fCrit.F_crit_columns,
      significant: fStats.F_Columns > fCrit.F_crit_columns,
    },
    {
      source: "Error",
      ss: SSE,
      df: df.error,
      ms: ms.MSE,
      f: null,
      fCrit: null,
      significant: null,
    },
    {
      source: "Total",
      ss: SST,
      df: df.total,
      ms: NaN,
      f: null,
      fCrit: null,
      significant: null,
    },
  ];
  
  return { rows, alpha };
}

export function generateConclusions(
  fStats: FStatistics,
  fCrit: FCriticalValues,
  config: LatinSquareConfig
): StatisticalConclusion[] {
  const conclusions: StatisticalConclusion[] = [];
  
  conclusions.push({
    source: "Tratamientos",
    nullHypothesis: `H₀: τ₁ = τ₂ = ... = τ${config.k} = 0`,
    alternativeHypothesis: "Hₐ: Al menos una τᵢ ≠ 0",
    fStatistic: fStats.F_Treatments,
    fCritical: fCrit.F_crit_treatments,
    isSignificant: fStats.F_Treatments > fCrit.F_crit_treatments,
    conclusion: fStats.F_Treatments > fCrit.F_crit_treatments
      ? `F₀ = ${fStats.F_Treatments.toFixed(4)} > F_tabla = ${fCrit.F_crit_treatments.toFixed(4)} → RECHAZAR H₀. Existen diferencias significativas entre tratamientos.`
      : `F₀ = ${fStats.F_Treatments.toFixed(4)} ≤ F_tabla = ${fCrit.F_crit_treatments.toFixed(4)} → NO rechazar H₀. No hay diferencias significativas.`,
  });
  
  conclusions.push({
    source: "Renglones (Bloque I)",
    nullHypothesis: `H₀: γ₁ = γ₂ = ... = γ${config.k} = 0`,
    alternativeHypothesis: "Hₐ: Al menos una γⱼ ≠ 0",
    fStatistic: fStats.F_Rows,
    fCritical: fCrit.F_crit_rows,
    isSignificant: fStats.F_Rows > fCrit.F_crit_rows,
    conclusion: fStats.F_Rows > fCrit.F_crit_rows
      ? `F₀ = ${fStats.F_Rows.toFixed(4)} > F_tabla = ${fCrit.F_crit_rows.toFixed(4)} → RECHAZAR H₀. El bloqueo por renglones fue EFECTIVO.`
      : `F₀ = ${fStats.F_Rows.toFixed(4)} ≤ F_tabla = ${fCrit.F_crit_rows.toFixed(4)} → NO rechazar H₀. El bloqueo NO fue efectivo.`,
  });
  
  conclusions.push({
    source: "Columnas (Bloque II)",
    nullHypothesis: `H₀: δ₁ = δ₂ = ... = δ${config.k} = 0`,
    alternativeHypothesis: "Hₐ: Al menos una δₗ ≠ 0",
    fStatistic: fStats.F_Columns,
    fCritical: fCrit.F_crit_columns,
    isSignificant: fStats.F_Columns > fCrit.F_crit_columns,
    conclusion: fStats.F_Columns > fCrit.F_crit_columns
      ? `F₀ = ${fStats.F_Columns.toFixed(4)} > F_tabla = ${fCrit.F_crit_columns.toFixed(4)} → RECHAZAR H₀. El bloqueo por columnas fue EFECTIVO.`
      : `F₀ = ${fStats.F_Columns.toFixed(4)} ≤ F_tabla = ${fCrit.F_crit_columns.toFixed(4)} → NO rechazar H₀. El bloqueo NO fue efectivo.`,
  });
  
  return conclusions;
}

export function calculateLatinSquare(
  cells: LatinSquareCell[][],
  config: LatinSquareConfig
): LatinSquareResults {
  try {
    const totalsAndAverages = calculateTotalsAndAverages(cells, config);
    
    const SST = calculateSST(cells, totalsAndAverages, config);
    const SSTr = calculateSSTr(totalsAndAverages, config);
    const SSR = calculateSSR(totalsAndAverages, config);
    const SSC = calculateSSC(totalsAndAverages, config);
    const SSE = calculateSSE(SST.value, SSTr.value, SSR.value, SSC.value);
    
    const sumsOfSquares: SumsOfSquares = {
      SST,
      SSTr,
      SSR,
      SSC,
      SSE,
    };
    
    const degreesOfFreedom = calculateDegreesOfFreedom(config);
    const meanSquares = calculateMeanSquares(
      SSTr.value, SSR.value, SSC.value, SSE.value, degreesOfFreedom
    );
    const fStatistics = calculateFStatistics(meanSquares);
    const fCriticalValues = calculateFCriticalValues(degreesOfFreedom, 0.05);
    const anovaTable = buildANOVATable(
      SST.value, SSTr.value, SSR.value, SSC.value, SSE.value,
      degreesOfFreedom, meanSquares, fStatistics, fCriticalValues
    );
    const conclusions = generateConclusions(fStatistics, fCriticalValues, config);
    
    return {
      config,
      totalsAndAverages,
      sumsOfSquares,
      degreesOfFreedom,
      meanSquares,
      fStatistics,
      fCriticalValues,
      anovaTable,
      conclusions,
      success: true,
    };
  } catch (error) {
    return {
      config,
      totalsAndAverages: {
        grandTotal: 0,
        grandMean: 0,
        N: 0,
        treatmentTotals: new Map(),
        treatmentMeans: new Map(),
        rowTotals: [],
        rowMeans: [],
        columnTotals: [],
        columnMeans: [],
      },
      sumsOfSquares: {
        SST: { value: 0, steps: [] },
        SSTr: { value: 0, steps: [] },
        SSR: { value: 0, steps: [] },
        SSC: { value: 0, steps: [] },
        SSE: { value: 0, steps: [] },
      },
      degreesOfFreedom: { treatments: 0, rows: 0, columns: 0, error: 0, total: 0 },
      meanSquares: { MSTr: 0, MSR: 0, MSC: 0, MSE: 0 },
      fStatistics: { F_Treatments: 0, F_Rows: 0, F_Columns: 0 },
      fCriticalValues: { F_crit_treatments: 0, F_crit_rows: 0, F_crit_columns: 0 },
      anovaTable: { rows: [], alpha: 0.05 },
      conclusions: [],
      success: false,
      error: error instanceof Error ? error.message : "Error desconocido",
    };
  }
}
