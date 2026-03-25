import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(value: number, decimals: number = 4): string {
  if (isNaN(value) || !isFinite(value)) {
    return "N/A";
  }
  return value.toFixed(decimals);
}

export function generateTreatmentLabels(k: number): string[] {
  const labels: string[] = [];
  for (let i = 0; i < k; i++) {
    let label = "";
    let num = i;
    do {
      label = String.fromCharCode(65 + (num % 26)) + label;
      num = Math.floor(num / 26) - 1;
    } while (num >= 0);
    labels.push(label);
  }
  return labels;
}

export function createLatinSquareDesign(k: number): string[][] {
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

export function validateLatinSquare(
  treatmentMatrix: string[][],
  treatments: string[]
): { isValid: boolean; errors: string[] } {
  const k = treatmentMatrix.length;
  const errors: string[] = [];
  
  for (let i = 0; i < k; i++) {
    const rowTreatments = new Set(treatmentMatrix[i]);
    if (rowTreatments.size !== k) {
      errors.push(`Fila ${i + 1}: Tratamientos no son únicos`);
    }
  }
  
  for (let j = 0; j < k; j++) {
    const colTreatments = new Set<string>();
    for (let i = 0; i < k; i++) {
      colTreatments.add(treatmentMatrix[i][j]);
    }
    if (colTreatments.size !== k) {
      errors.push(`Columna ${j + 1}: Tratamientos no son únicos`);
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}
