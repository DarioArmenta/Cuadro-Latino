"use client";

import { useState, useMemo, useCallback } from "react";
import { calculateLatinSquare } from "@/lib/latin-square-calculations";
import { generateTreatmentLabels, formatNumber } from "@/lib/utils";
import { sampleDataPresets } from "@/lib/sample-data";
import type { LatinSquareConfig, LatinSquareCell, LatinSquareResults, SampleDataPreset } from "@/types/latin-square";

type DownloadState = 'idle' | 'downloading' | 'error';

function createInitialCells(k: number, r: number): LatinSquareCell[][] {
  const treatments = generateTreatmentLabels(k);
  const cells: LatinSquareCell[][] = [];

  for (let i = 0; i < k; i++) {
    const row: LatinSquareCell[] = [];
    for (let j = 0; j < k; j++) {
      row.push({
        row: i,
        column: j,
        treatment: "",
        observations: Array(r).fill(0),
      });
    }
    cells.push(row);
  }
  return cells;
}

function createDefaultLatinSquare(k: number): string[][] {
  const treatments = generateTreatmentLabels(k);
  const square: string[][] = [];
  
  for (let i = 0; i < k; i++) {
    const row: string[] = [];
    for (let j = 0; j < k; j++) {
      row.push(treatments[(i + j) % k]);
    }
    square.push(row);
  }
  
  return square;
}

export default function LatinSquareCalculator() {
  const [k, setK] = useState(4);
  const [r, setR] = useState(1);
  const [cells, setCells] = useState<LatinSquareCell[][]>(() => {
    const initialCells = createInitialCells(4, 1);
    const defaultSquare = createDefaultLatinSquare(4);
    return initialCells.map((row, i) => 
      row.map((cell, j) => ({
        ...cell,
        treatment: defaultSquare[i][j],
      }))
    );
  });
  const [results, setResults] = useState<LatinSquareResults | null>(null);
  const [showSteps, setShowSteps] = useState(false);
  const [downloadState, setDownloadState] = useState<DownloadState>('idle');

  const config = useMemo<LatinSquareConfig>(() => ({
    k,
    r,
    treatments: generateTreatmentLabels(k),
  }), [k, r]);

  const validation = useMemo(() => {
    const treatmentMatrix = cells.map(row => row.map(cell => cell.treatment));
    
    const allFilled = treatmentMatrix.every(row => row.every(t => t && t.trim() !== ''));
    if (!allFilled) {
      return { isValid: false, errors: ["Complete todas las celdas con tratamientos"] };
    }
    
    const usedTreatments = new Set(treatmentMatrix.flat());
    const validTreatments = new Set(config.treatments);
    
    for (const t of usedTreatments) {
      if (!validTreatments.has(t)) {
        return { isValid: false, errors: [`Tratamiento inválido: "${t}". Use solo: ${config.treatments.join(", ")}`] };
      }
    }
    
    const errors: string[] = [];
    for (let i = 0; i < k; i++) {
      const rowSet = new Set(treatmentMatrix[i]);
      if (rowSet.size !== k) {
        errors.push(`Fila ${i + 1}: Tratamientos repetidos o faltantes`);
      }
    }
    
    for (let j = 0; j < k; j++) {
      const colSet = new Set<string>();
      for (let i = 0; i < k; i++) {
        colSet.add(treatmentMatrix[i][j]);
      }
      if (colSet.size !== k) {
        errors.push(`Columna ${j + 1}: Tratamientos repetidos o faltantes`);
      }
    }
    
    return { isValid: errors.length === 0, errors };
  }, [cells, config.treatments, k]);

  const isAllDataFilled = useMemo(() => {
    for (const row of cells) {
      for (const cell of row) {
        for (const obs of cell.observations) {
          if (obs === 0 || isNaN(obs)) return false;
        }
      }
    }
    return true;
  }, [cells]);

  const handleSizeChange = (newK: number) => {
    setK(newK);
    const newCells = createInitialCells(newK, r);
    const defaultSquare = createDefaultLatinSquare(newK);
    setCells(newCells.map((row, i) => 
      row.map((cell, j) => ({
        ...cell,
        treatment: defaultSquare[i][j],
      }))
    ));
    setResults(null);
  };

  const handleRepetitionsChange = (newR: number) => {
    setR(newR);
    setCells(prev => prev.map(row =>
      row.map(cell => ({
        ...cell,
        observations: Array(newR).fill(0),
      }))
    ));
    setResults(null);
  };

  const handleObservationChange = (rowIdx: number, colIdx: number, rep: number, value: string) => {
    const numValue = parseFloat(value) || 0;
    setCells(prev => prev.map((r, i) =>
      r.map((c, j) => {
        if (i === rowIdx && j === colIdx) {
          const newObs = [...c.observations];
          newObs[rep] = numValue;
          return { ...c, observations: newObs };
        }
        return c;
      })
    ));
    setResults(null);
  };

  const handleTreatmentChange = (rowIdx: number, colIdx: number, treatment: string) => {
    setCells(prev => prev.map((r, i) =>
      r.map((c, j) => {
        if (i === rowIdx && j === colIdx) {
          return { ...c, treatment };
        }
        return c;
      })
    ));
    setResults(null);
  };

  const loadSampleData = (preset: SampleDataPreset) => {
    setK(preset.k);
    setR(preset.r);
    
    const newCells: LatinSquareCell[][] = [];
    for (let i = 0; i < preset.k; i++) {
      const row: LatinSquareCell[] = [];
      for (let j = 0; j < preset.k; j++) {
        row.push({
          row: i,
          column: j,
          treatment: preset.treatmentMatrix[i][j],
          observations: preset.observations[i][j],
        });
      }
      newCells.push(row);
    }
    setCells(newCells);
    setResults(null);
  };

  const runCalculation = useCallback(() => {
    if (!isAllDataFilled || !validation.isValid) return;
    const calculationResults = calculateLatinSquare(cells, config);
    setResults(calculationResults);
  }, [cells, config, isAllDataFilled, validation.isValid]);

  const resetAll = () => {
    const newCells = createInitialCells(4, 1);
    const defaultSquare = createDefaultLatinSquare(4);
    setK(4);
    setR(1);
    setCells(newCells.map((row, i) => 
      row.map((cell, j) => ({
        ...cell,
        treatment: defaultSquare[i][j],
      }))
    ));
    setResults(null);
    setShowSteps(false);
    setDownloadState('idle');
  };

  const downloadExcel = useCallback(async () => {
    if (!results?.success) return;
    
    setDownloadState('downloading');
    
    try {
      // Prepare data for Excel
      const excelData = {
        k,
        r,
        treatments: config.treatments,
        treatmentMatrix: cells.map(row => row.map(cell => cell.treatment)),
        observations: cells.map(row => row.map(cell => cell.observations)),
      };
      
      const response = await fetch('/api/generate-excel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(excelData),
      });
      
      if (!response.ok) {
        throw new Error('Error al generar Excel');
      }
      
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cuadrado_latino_${k}x${k}_r${r}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setDownloadState('idle');
    } catch (error) {
      console.error('Download error:', error);
      setDownloadState('error');
      setTimeout(() => setDownloadState('idle'), 3000);
    }
  }, [results, k, r, config.treatments, cells]);

  const getTreatmentColor = (treatment: string): string => {
    const colors = [
      "bg-blue-100 text-blue-800 border-blue-300",
      "bg-green-100 text-green-800 border-green-300",
      "bg-yellow-100 text-yellow-800 border-yellow-300",
      "bg-purple-100 text-purple-800 border-purple-300",
      "bg-pink-100 text-pink-800 border-pink-300",
      "bg-orange-100 text-orange-800 border-orange-300",
      "bg-teal-100 text-teal-800 border-teal-300",
      "bg-red-100 text-red-800 border-red-300",
    ];
    const index = config.treatments.indexOf(treatment);
    return index >= 0 ? colors[index % colors.length] : "bg-gray-100 text-gray-800 border-gray-300";
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center border-b pb-4">
          <h1 className="text-3xl font-bold">Calculadora de Cuadrado Latino</h1>
          <p className="text-gray-600 mt-2">Diseño de Experimentos (DOE) - Análisis ANOVA paso a paso</p>
        </div>

        {/* Model Display */}
        <div className="bg-gray-50 border rounded-lg p-4">
          <h2 className="font-semibold text-lg mb-2">Modelo Estadístico</h2>
          <div className="font-mono text-center text-lg bg-white p-3 rounded border">
            Y<sub>ijl</sub> = μ + τ<sub>i</sub> + γ<sub>j</sub> + δ<sub>l</sub> + ε<sub>ijl</sub>
          </div>
          <p className="text-sm text-gray-500 mt-2 text-center">
            i = 1,2,...,k (tratamientos) | j = 1,2,...,k (renglones) | l = 1,2,...,k (columnas)
          </p>
          
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="bg-white p-3 rounded border">
              <h3 className="font-medium">Tratamientos</h3>
              <p>H₀: τ₁ = τ₂ = ... = τₖ = 0</p>
              <p>Hₐ: Al menos una τᵢ ≠ 0</p>
            </div>
            <div className="bg-white p-3 rounded border">
              <h3 className="font-medium">Bloque I (Renglones)</h3>
              <p>H₀: γ₁ = γ₂ = ... = γₖ = 0</p>
              <p>Hₐ: Al menos una γⱼ ≠ 0</p>
            </div>
            <div className="bg-white p-3 rounded border">
              <h3 className="font-medium">Bloque II (Columnas)</h3>
              <p>H₀: δ₁ = δ₂ = ... = δₖ = 0</p>
              <p>Hₐ: Al menos una δₗ ≠ 0</p>
            </div>
          </div>
        </div>

        {/* Configuration */}
        <div className="border rounded-lg p-4 space-y-4">
          <h2 className="font-semibold text-lg">Configuración</h2>
          
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-sm font-medium mb-1">Tamaño (k×k)</label>
              <select
                value={k}
                onChange={(e) => handleSizeChange(Number(e.target.value))}
                className="border rounded px-3 py-2 w-24"
              >
                {[2, 3, 4, 5, 6].map(val => (
                  <option key={val} value={val}>{val}×{val}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Repeticiones (r)</label>
              <select
                value={r}
                onChange={(e) => handleRepetitionsChange(Number(e.target.value))}
                className="border rounded px-3 py-2 w-20"
              >
                {[1, 2, 3, 4, 5].map(val => (
                  <option key={val} value={val}>{val}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Tratamientos</label>
              <div className="flex flex-wrap gap-1">
                {config.treatments.map(t => (
                  <span key={t} className={`px-2 py-1 rounded text-sm font-medium border ${getTreatmentColor(t)}`}>
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Datos de Ejemplo</label>
            <div className="flex flex-wrap gap-2">
              {sampleDataPresets.map(preset => (
                <button
                  key={preset.name}
                  onClick={() => loadSampleData(preset)}
                  className="border rounded px-3 py-1 text-sm hover:bg-gray-100"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Data Matrix */}
        <div className="border rounded-lg p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-lg">Matriz de Datos</h2>
            <p className="text-sm text-gray-500">
              Edite las letras como Sudoku: cada letra una vez por fila y columna
            </p>
          </div>
          
          {validation.errors.length > 0 && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="font-medium text-red-700 text-sm mb-1">Diseño inválido:</p>
              <ul className="text-sm text-red-600 list-disc list-inside">
                {validation.errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}
          
          {validation.isValid && (
            <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-green-700 text-sm">Diseño de cuadrado latino válido</p>
            </div>
          )}
          
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="border p-2 bg-gray-100">Fila \ Col</th>
                  {Array.from({ length: k }, (_, j) => (
                    <th key={j} className="border p-2 bg-gray-100">{j + 1}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cells.map((row, i) => (
                  <tr key={i}>
                    <td className="border p-2 bg-gray-100 font-medium text-center">{i + 1}</td>
                    {row.map((cell, j) => (
                      <td key={j} className="border p-1">
                        <div className="flex flex-col items-center gap-1">
                          <select
                            value={cell.treatment}
                            onChange={(e) => handleTreatmentChange(i, j, e.target.value)}
                            className={`w-full h-8 text-center text-sm font-medium border-2 rounded ${
                              cell.treatment ? getTreatmentColor(cell.treatment) : "bg-white border-gray-300"
                            }`}
                          >
                            <option value="">?</option>
                            {config.treatments.map(t => (
                              <option key={t} value={t}>{t}</option>
                            ))}
                          </select>
                          <div className="flex gap-1">
                            {cell.observations.map((obs, rep) => (
                              <input
                                key={rep}
                                type="number"
                                step="any"
                                value={obs || ""}
                                onChange={(e) => handleObservationChange(i, j, rep, e.target.value)}
                                className="w-16 h-8 border rounded text-center text-sm"
                                placeholder={`r${rep + 1}`}
                              />
                            ))}
                          </div>
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="mt-4 flex justify-between items-center">
            <p className="text-sm text-gray-500">
              Total: {k * k * r} observaciones
              {!isAllDataFilled && <span className="text-yellow-600 ml-2">- Complete todos los datos</span>}
            </p>
            <div className="flex gap-2">
              <button onClick={resetAll} className="border rounded px-4 py-2 hover:bg-gray-100">Reiniciar</button>
              <button
                onClick={runCalculation}
                disabled={!isAllDataFilled || !validation.isValid}
                className="bg-gray-900 text-white rounded px-4 py-2 hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Calcular ANOVA
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        {results && results.success && (
          <div className="space-y-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="font-semibold text-lg text-green-800">Análisis Completado</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                    <div><p className="text-sm text-gray-500">Diseño</p><p className="font-semibold">{k}×{k}</p></div>
                    <div><p className="text-sm text-gray-500">Repeticiones</p><p className="font-semibold">{r}</p></div>
                    <div><p className="text-sm text-gray-500">Observaciones (N)</p><p className="font-semibold">{results.totalsAndAverages.N}</p></div>
                    <div><p className="text-sm text-gray-500">Media General</p><p className="font-semibold">{formatNumber(results.totalsAndAverages.grandMean, 4)}</p></div>
                  </div>
                </div>
                <button
                  onClick={downloadExcel}
                  disabled={downloadState === 'downloading'}
                  className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors"
                >
                  {downloadState === 'downloading' ? (
                    <>
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      <span>Generando...</span>
                    </>
                  ) : downloadState === 'error' ? (
                    <>
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      <span>Error</span>
                    </>
                  ) : (
                    <>
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span>Descargar Excel</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* ANOVA Table */}
            <div className="border rounded-lg p-4">
              <h2 className="font-semibold text-lg mb-2">Tabla ANOVA</h2>
              <p className="text-sm text-gray-500 mb-4">α = {results.anovaTable.alpha} | Comparación con tabla Fisher</p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border p-2 text-left">Fuente</th>
                      <th className="border p-2 text-right">SC</th>
                      <th className="border p-2 text-right">gl</th>
                      <th className="border p-2 text-right">CM</th>
                      <th className="border p-2 text-right">F₀</th>
                      <th className="border p-2 text-right">F<sub>α</sub></th>
                      <th className="border p-2 text-center">Decisión</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.anovaTable.rows.map((row, idx) => (
                      <tr key={idx} className={row.source === "Total" ? "bg-gray-50 font-semibold" : ""}>
                        <td className="border p-2">{row.source}</td>
                        <td className="border p-2 text-right font-mono">{formatNumber(row.ss, 4)}</td>
                        <td className="border p-2 text-right font-mono">{row.df}</td>
                        <td className="border p-2 text-right font-mono">{row.source === "Total" || row.source === "Error" ? (row.source === "Total" ? "—" : formatNumber(row.ms, 4)) : formatNumber(row.ms, 4)}</td>
                        <td className="border p-2 text-right font-mono">{row.f !== null ? formatNumber(row.f, 4) : "—"}</td>
                        <td className="border p-2 text-right font-mono">{row.fCrit !== null ? formatNumber(row.fCrit, 4) : "—"}</td>
                        <td className="border p-2 text-center">
                          {row.significant !== null && (
                            <span className={`px-2 py-1 rounded text-xs font-medium ${row.significant ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}>
                              {row.significant ? "Rechazar H₀" : "No rechazar H₀"}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm font-medium text-blue-800">Valores críticos F<sub>0.05</sub> de la tabla Fisher:</p>
                <ul className="text-sm text-blue-700 mt-1 list-disc list-inside">
                  <li>F<sub>0.05</sub>({results.degreesOfFreedom.treatments}, {results.degreesOfFreedom.error}) = {formatNumber(results.fCriticalValues.F_crit_treatments, 4)}</li>
                  <li>F<sub>0.05</sub>({results.degreesOfFreedom.rows}, {results.degreesOfFreedom.error}) = {formatNumber(results.fCriticalValues.F_crit_rows, 4)}</li>
                  <li>F<sub>0.05</sub>({results.degreesOfFreedom.columns}, {results.degreesOfFreedom.error}) = {formatNumber(results.fCriticalValues.F_crit_columns, 4)}</li>
                </ul>
              </div>
            </div>

            {/* Conclusions */}
            <div className="border rounded-lg p-4">
              <h2 className="font-semibold text-lg mb-4">Pruebas de Hipótesis</h2>
              <div className="space-y-4">
                {results.conclusions.map((c, idx) => (
                  <div key={idx} className={`p-4 rounded-lg border ${c.isSignificant ? "bg-red-50 border-red-200" : "bg-green-50 border-green-200"}`}>
                    <h3 className="font-semibold text-lg">{c.source}</h3>
                    <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                      <div className="bg-white p-2 rounded border">
                        <p className="font-medium text-gray-600">H₀:</p>
                        <p className="font-mono">{c.nullHypothesis}</p>
                      </div>
                      <div className="bg-white p-2 rounded border">
                        <p className="font-medium text-gray-600">Hₐ:</p>
                        <p className="font-mono">{c.alternativeHypothesis}</p>
                      </div>
                    </div>
                    <div className="mt-3 bg-white p-3 rounded border">
                      <p className="font-medium">Comparación F₀ vs F<sub>tabla</sub>:</p>
                      <p className="font-mono mt-1">F₀ = {formatNumber(c.fStatistic, 4)} {c.isSignificant ? ">" : "≤"} F<sub>α</sub> = {formatNumber(c.fCritical, 4)}</p>
                    </div>
                    <div className={`mt-3 p-3 rounded ${c.isSignificant ? "bg-red-100" : "bg-green-100"}`}>
                      <p className="font-medium">{c.isSignificant ? "RECHAZAR H₀" : "NO RECHAZAR H₀"}</p>
                      <p className="text-sm mt-1">{c.conclusion}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Detailed Steps */}
            <div className="border rounded-lg p-4">
              <button onClick={() => setShowSteps(!showSteps)} className="flex items-center gap-2 font-semibold text-lg w-full text-left">
                <span>{showSteps ? "▼" : "▶"}</span>
                Cálculos Paso a Paso
              </button>
              {showSteps && (
                <div className="mt-4 space-y-4">
                  {/* Parámetros del diseño */}
                  <div className="bg-gray-50 p-4 rounded">
                    <h3 className="font-semibold mb-3 text-lg">1. Parámetros del Diseño</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm text-gray-500">k (tamaño)</p>
                        <p className="font-mono text-xl font-bold">{k}</p>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm text-gray-500">r (repeticiones)</p>
                        <p className="font-mono text-xl font-bold">{r}</p>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm text-gray-500">N (total observaciones)</p>
                        <p className="font-mono text-xl font-bold">{results.totalsAndAverages.N}</p>
                        <p className="text-xs text-gray-400">N = k² × r = {k}² × {r}</p>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm text-gray-500">Tratamientos</p>
                        <p className="font-mono text-xl font-bold">{k}</p>
                        <p className="text-xs text-gray-400">{config.treatments.join(", ")}</p>
                      </div>
                    </div>
                  </div>

                  {/* Total General y Media */}
                  <div className="bg-gray-50 p-4 rounded">
                    <h3 className="font-semibold mb-3 text-lg">2. Total General y Media General</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm text-gray-500">Y<sub>...</sub> (Total General)</p>
                        <p className="font-mono text-2xl font-bold">{formatNumber(results.totalsAndAverages.grandTotal, 4)}</p>
                        <p className="text-xs text-gray-400 mt-1">Suma de todas las observaciones</p>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm text-gray-500">Ȳ<sub>...</sub> (Media General)</p>
                        <p className="font-mono text-2xl font-bold">{formatNumber(results.totalsAndAverages.grandMean, 4)}</p>
                        <p className="text-xs text-gray-400 mt-1">Ȳ... = Y... / N = {formatNumber(results.totalsAndAverages.grandTotal, 2)} / {results.totalsAndAverages.N}</p>
                      </div>
                    </div>
                    <div className="mt-4 bg-white p-3 rounded border">
                      <p className="text-sm text-gray-500">Factor de Corrección (FC)</p>
                      <p className="font-mono text-xl font-bold">{formatNumber((results.totalsAndAverages.grandTotal ** 2) / results.totalsAndAverages.N, 4)}</p>
                      <p className="text-xs text-gray-400 mt-1">FC = (Y...)² / N = ({formatNumber(results.totalsAndAverages.grandTotal, 2)})² / {results.totalsAndAverages.N}</p>
                    </div>
                  </div>

                  {/* Totales por Tratamiento */}
                  <div className="bg-gray-50 p-4 rounded">
                    <h3 className="font-semibold mb-3 text-lg">3. Totales por Tratamiento (Y<sub>i..</sub>)</h3>
                    <p className="text-sm text-gray-500 mb-2">Suma de observaciones para cada tratamiento</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {config.treatments.map(t => {
                        const total = results.totalsAndAverages.treatmentTotals.get(t) || 0;
                        const mean = results.totalsAndAverages.treatmentMeans.get(t) || 0;
                        return (
                          <div key={t} className={`p-3 rounded border ${getTreatmentColor(t)}`}>
                            <p className="font-bold text-lg">Tratamiento {t}</p>
                            <p className="font-mono">Y<sub>{t.toLowerCase()}..</sub> = {formatNumber(total, 2)}</p>
                            <p className="font-mono text-sm">Ȳ<sub>{t.toLowerCase()}..</sub> = {formatNumber(mean, 4)}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Totales por Renglones (Bloque I) */}
                  <div className="bg-gray-50 p-4 rounded">
                    <h3 className="font-semibold mb-3 text-lg">4. Totales por Renglones - Bloque I (Y<sub>.j.</sub>)</h3>
                    <p className="text-sm text-gray-500 mb-2">Suma de observaciones por cada fila</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {results.totalsAndAverages.rowTotals.map((total, idx) => {
                        const mean = results.totalsAndAverages.rowMeans[idx];
                        return (
                          <div key={idx} className="bg-white p-3 rounded border">
                            <p className="font-bold text-lg">Fila {idx + 1}</p>
                            <p className="font-mono">Y<sub>.{idx + 1}.</sub> = {formatNumber(total, 2)}</p>
                            <p className="font-mono text-sm">Ȳ<sub>.{idx + 1}.</sub> = {formatNumber(mean, 4)}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Totales por Columnas (Bloque II) */}
                  <div className="bg-gray-50 p-4 rounded">
                    <h3 className="font-semibold mb-3 text-lg">5. Totales por Columnas - Bloque II (Y<sub>..l</sub>)</h3>
                    <p className="text-sm text-gray-500 mb-2">Suma de observaciones por cada columna</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {results.totalsAndAverages.columnTotals.map((total, idx) => {
                        const mean = results.totalsAndAverages.columnMeans[idx];
                        return (
                          <div key={idx} className="bg-white p-3 rounded border">
                            <p className="font-bold text-lg">Columna {idx + 1}</p>
                            <p className="font-mono">Y<sub>..{idx + 1}</sub> = {formatNumber(total, 2)}</p>
                            <p className="font-mono text-sm">Ȳ<sub>..{idx + 1}</sub> = {formatNumber(mean, 4)}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Grados de Libertad */}
                  <div className="bg-gray-50 p-4 rounded">
                    <h3 className="font-semibold mb-3 text-lg">6. Grados de Libertad</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm text-gray-500">Tratamientos</p>
                        <p className="font-mono text-xl font-bold">{results.degreesOfFreedom.treatments}</p>
                        <p className="text-xs text-gray-400">gl = k - 1 = {k} - 1</p>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm text-gray-500">Renglones (Bloque I)</p>
                        <p className="font-mono text-xl font-bold">{results.degreesOfFreedom.rows}</p>
                        <p className="text-xs text-gray-400">gl = k - 1 = {k} - 1</p>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm text-gray-500">Columnas (Bloque II)</p>
                        <p className="font-mono text-xl font-bold">{results.degreesOfFreedom.columns}</p>
                        <p className="text-xs text-gray-400">gl = k - 1 = {k} - 1</p>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm text-gray-500">Error</p>
                        <p className="font-mono text-xl font-bold">{results.degreesOfFreedom.error}</p>
                        <p className="text-xs text-gray-400">gl = (k-1)(k-2) + k²(r-1)</p>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm text-gray-500">Total</p>
                        <p className="font-mono text-xl font-bold">{results.degreesOfFreedom.total}</p>
                        <p className="text-xs text-gray-400">gl = N - 1 = {results.totalsAndAverages.N} - 1</p>
                      </div>
                    </div>
                  </div>

                  {/* Sumas de Cuadrados */}
                  <div className="bg-gray-50 p-4 rounded">
                    <h3 className="font-semibold mb-3 text-lg">7. Sumas de Cuadrados</h3>
                    <div className="space-y-3">
                      <div className="bg-white p-3 rounded border">
                        <p className="font-medium">SST - Suma de Cuadrados Total</p>
                        <p className="font-mono text-lg">{formatNumber(results.sumsOfSquares.SST.value, 4)}</p>
                        <p className="text-xs text-gray-400">SST = ΣY² - (Y...)²/N = Σy<sub>ijl</sub>² - FC</p>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="font-medium">SSTr - Suma de Cuadrados de Tratamientos</p>
                        <p className="font-mono text-lg">{formatNumber(results.sumsOfSquares.SSTr.value, 4)}</p>
                        <p className="text-xs text-gray-400">SSTr = (1/kr) × Σ(Y<sub>i..</sub>)² - FC</p>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="font-medium">SSR - Suma de Cuadrados de Renglones (Bloque I)</p>
                        <p className="font-mono text-lg">{formatNumber(results.sumsOfSquares.SSR.value, 4)}</p>
                        <p className="text-xs text-gray-400">SSR = (1/kr) × Σ(Y<sub>.j.</sub>)² - FC</p>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="font-medium">SSC - Suma de Cuadrados de Columnas (Bloque II)</p>
                        <p className="font-mono text-lg">{formatNumber(results.sumsOfSquares.SSC.value, 4)}</p>
                        <p className="text-xs text-gray-400">SSC = (1/kr) × Σ(Y<sub>..l</sub>)² - FC</p>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="font-medium">SSE - Suma de Cuadrados del Error</p>
                        <p className="font-mono text-lg">{formatNumber(results.sumsOfSquares.SSE.value, 4)}</p>
                        <p className="text-xs text-gray-400">SSE = SST - SSTr - SSR - SSC</p>
                      </div>
                    </div>
                  </div>

                  {/* Cuadrados Medios */}
                  <div className="bg-gray-50 p-4 rounded">
                    <h3 className="font-semibold mb-3 text-lg">8. Cuadrados Medios</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm text-gray-500">MSTr (Tratamientos)</p>
                        <p className="font-mono text-xl font-bold">{formatNumber(results.meanSquares.MSTr, 4)}</p>
                        <p className="text-xs text-gray-400">CM<sub>Tr</sub> = SSTr / gl<sub>Tr</sub></p>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm text-gray-500">MSR (Renglones)</p>
                        <p className="font-mono text-xl font-bold">{formatNumber(results.meanSquares.MSR, 4)}</p>
                        <p className="text-xs text-gray-400">CM<sub>R</sub> = SSR / gl<sub>R</sub></p>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm text-gray-500">MSC (Columnas)</p>
                        <p className="font-mono text-xl font-bold">{formatNumber(results.meanSquares.MSC, 4)}</p>
                        <p className="text-xs text-gray-400">CM<sub>C</sub> = SSC / gl<sub>C</sub></p>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="text-sm text-gray-500">MSE (Error)</p>
                        <p className="font-mono text-xl font-bold">{formatNumber(results.meanSquares.MSE, 4)}</p>
                        <p className="text-xs text-gray-400">CM<sub>E</sub> = SSE / gl<sub>E</sub></p>
                      </div>
                    </div>
                  </div>

                  {/* Estadísticos F */}
                  <div className="bg-gray-50 p-4 rounded">
                    <h3 className="font-semibold mb-3 text-lg">9. Estadísticos F y Valores Críticos de Fisher</h3>
                    <div className="space-y-3">
                      <div className="bg-white p-3 rounded border">
                        <p className="font-medium">Tratamientos</p>
                        <div className="grid grid-cols-2 gap-4 mt-2">
                          <div>
                            <p className="text-sm text-gray-500">F₀ (calculado)</p>
                            <p className="font-mono text-xl font-bold">{formatNumber(results.fStatistics.F_Treatments, 4)}</p>
                            <p className="text-xs text-gray-400">F₀ = MSTr / MSE</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">F<sub>α</sub> (tabla Fisher)</p>
                            <p className="font-mono text-xl font-bold">{formatNumber(results.fCriticalValues.F_crit_treatments, 4)}</p>
                            <p className="text-xs text-gray-400">F<sub>0.05</sub>({results.degreesOfFreedom.treatments}, {results.degreesOfFreedom.error})</p>
                          </div>
                        </div>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="font-medium">Renglones (Bloque I)</p>
                        <div className="grid grid-cols-2 gap-4 mt-2">
                          <div>
                            <p className="text-sm text-gray-500">F₀ (calculado)</p>
                            <p className="font-mono text-xl font-bold">{formatNumber(results.fStatistics.F_Rows, 4)}</p>
                            <p className="text-xs text-gray-400">F₀ = MSR / MSE</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">F<sub>α</sub> (tabla Fisher)</p>
                            <p className="font-mono text-xl font-bold">{formatNumber(results.fCriticalValues.F_crit_rows, 4)}</p>
                            <p className="text-xs text-gray-400">F<sub>0.05</sub>({results.degreesOfFreedom.rows}, {results.degreesOfFreedom.error})</p>
                          </div>
                        </div>
                      </div>
                      <div className="bg-white p-3 rounded border">
                        <p className="font-medium">Columnas (Bloque II)</p>
                        <div className="grid grid-cols-2 gap-4 mt-2">
                          <div>
                            <p className="text-sm text-gray-500">F₀ (calculado)</p>
                            <p className="font-mono text-xl font-bold">{formatNumber(results.fStatistics.F_Columns, 4)}</p>
                            <p className="text-xs text-gray-400">F₀ = MSC / MSE</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">F<sub>α</sub> (tabla Fisher)</p>
                            <p className="font-mono text-xl font-bold">{formatNumber(results.fCriticalValues.F_crit_columns, 4)}</p>
                            <p className="text-xs text-gray-400">F<sub>0.05</sub>({results.degreesOfFreedom.columns}, {results.degreesOfFreedom.error})</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Resumen de decisiones */}
                  <div className="bg-blue-50 p-4 rounded border border-blue-200">
                    <h3 className="font-semibold mb-3 text-lg text-blue-800">10. Resumen de Decisiones (α = 0.05)</h3>
                    <div className="space-y-2">
                      {results.anovaTable.rows.filter(row => row.significant !== null).map((row, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-white p-2 rounded">
                          <span className="font-medium">{row.source}</span>
                          <span className={`px-3 py-1 rounded font-medium ${row.significant ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}>
                            {row.significant ? "RECHAZAR H₀" : "NO RECHAZAR H₀"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="text-center text-sm text-gray-500 border-t pt-4">
          <p>Calculadora DOE - Cuadrado Latino | α = 0.05</p>
        </div>
      </div>
    </div>
  );
}
