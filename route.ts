import { NextRequest, NextResponse } from 'next/server';
import ExcelJS from 'exceljs';

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    const { k, r, treatments, treatmentMatrix, observations } = data;
    
    const workbook = new ExcelJS.Workbook();
    
    // Estilos
    const titleFont = { name: 'Times New Roman', size: 16, bold: true };
    const headerFont = { name: 'Times New Roman', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    const headerFill = { type: 'pattern' as const, pattern: 'solid', fgColor: { argb: 'FF333333' } };
    const sectionFont = { name: 'Times New Roman', size: 12, bold: true };
    const formulaFont = { name: 'Times New Roman', size: 11, color: { argb: 'FF000000' } };
    const inputFont = { name: 'Times New Roman', size: 11, color: { argb: 'FF0000FF' } };
    const thinBorder = {
      top: { style: 'thin' as const },
      left: { style: 'thin' as const },
      bottom: { style: 'thin' as const },
      right: { style: 'thin' as const }
    };
    const centerAlign = { horizontal: 'center' as const, vertical: 'middle' as const };
    
    // ========================================
    // HOJA 1: DATOS
    // ========================================
    const ws1 = workbook.addWorksheet('Datos');
    
    // Título
    ws1.getCell('B2').value = 'CUADRADO LATINO - DATOS DE ENTRADA';
    ws1.getCell('B2').font = titleFont;
    
    // Parámetros
    ws1.getCell('B4').value = 'PARÁMETROS DEL DISEÑO';
    ws1.getCell('B4').font = sectionFont;
    
    ws1.getCell('B5').value = 'k (tamaño):';
    ws1.getCell('C5').value = k;
    ws1.getCell('C5').font = inputFont;
    
    ws1.getCell('B6').value = 'r (repeticiones):';
    ws1.getCell('C6').value = r;
    ws1.getCell('C6').font = inputFont;
    
    ws1.getCell('B7').value = 'N (total obs):';
    ws1.getCell('C7').value = { formula: 'C5*C5*C6' };
    ws1.getCell('C7').font = formulaFont;
    
    ws1.getCell('B8').value = 'α (nivel sign.):';
    ws1.getCell('C8').value = 0.05;
    ws1.getCell('C8').font = inputFont;
    
    // Tratamientos
    ws1.getCell('B10').value = 'Tratamientos:';
    treatments.forEach((t: string, i: number) => {
      const cell = ws1.getCell(10, 3 + i);
      cell.value = t;
      cell.font = inputFont;
      cell.alignment = centerAlign;
    });
    
    // MATRIZ DE TRATAMIENTOS
    const startRow = 13;
    ws1.getCell(`B${startRow}`).value = 'MATRIZ DE TRATAMIENTOS';
    ws1.getCell(`B${startRow}`).font = sectionFont;
    
    let headerCell = ws1.getCell(startRow + 1, 2);
    headerCell.value = 'Fila\\Col';
    headerCell.font = headerFont;
    headerCell.fill = headerFill;
    headerCell.border = thinBorder;
    
    for (let j = 0; j < k; j++) {
      headerCell = ws1.getCell(startRow + 1, 3 + j);
      headerCell.value = j + 1;
      headerCell.font = headerFont;
      headerCell.fill = headerFill;
      headerCell.border = thinBorder;
      headerCell.alignment = centerAlign;
    }
    
    const treatmentStartRow = startRow + 2;
    for (let i = 0; i < k; i++) {
      const rowNum = treatmentStartRow + i;
      let cell = ws1.getCell(rowNum, 2);
      cell.value = i + 1;
      cell.font = headerFont;
      cell.fill = headerFill;
      cell.border = thinBorder;
      
      for (let j = 0; j < k; j++) {
        cell = ws1.getCell(rowNum, 3 + j);
        cell.value = treatmentMatrix[i][j];
        cell.font = inputFont;
        cell.border = thinBorder;
        cell.alignment = centerAlign;
      }
    }
    
    // MATRIZ DE OBSERVACIONES
    const obsStartRow = treatmentStartRow + k + 2;
    ws1.getCell(`B${obsStartRow - 1}`).value = 'MATRIZ DE OBSERVACIONES';
    ws1.getCell(`B${obsStartRow - 1}`).font = sectionFont;
    
    headerCell = ws1.getCell(obsStartRow, 2);
    headerCell.value = 'Fila\\Col';
    headerCell.font = headerFont;
    headerCell.fill = headerFill;
    headerCell.border = thinBorder;
    
    for (let j = 0; j < k; j++) {
      headerCell = ws1.getCell(obsStartRow, 3 + j);
      headerCell.value = j + 1;
      headerCell.font = headerFont;
      headerCell.fill = headerFill;
      headerCell.border = thinBorder;
      headerCell.alignment = centerAlign;
    }
    
    const totalCol = 3 + k;
    headerCell = ws1.getCell(obsStartRow, totalCol);
    headerCell.value = 'Total Fila';
    headerCell.font = headerFont;
    headerCell.fill = headerFill;
    headerCell.border = thinBorder;
    
    const obsDataStartRow = obsStartRow + 1;
    for (let i = 0; i < k; i++) {
      const rowNum = obsDataStartRow + i;
      let cell = ws1.getCell(rowNum, 2);
      cell.value = i + 1;
      cell.font = headerFont;
      cell.fill = headerFill;
      cell.border = thinBorder;
      
      for (let j = 0; j < k; j++) {
        cell = ws1.getCell(rowNum, 3 + j);
        const val = r === 1 ? observations[i][j][0] : observations[i][j].reduce((a: number, b: number) => a + b, 0);
        cell.value = val;
        cell.font = inputFont;
        cell.border = thinBorder;
        cell.alignment = centerAlign;
      }
      
      const colLetters = [];
      for (let jj = 0; jj < k; jj++) {
        colLetters.push(String.fromCharCode(67 + jj));
      }
      cell = ws1.getCell(rowNum, totalCol);
      cell.value = { formula: colLetters.map(col => `${col}${rowNum}`).join('+') };
      cell.font = formulaFont;
      cell.border = thinBorder;
    }
    
    const totalRow = obsDataStartRow + k;
    let cell = ws1.getCell(totalRow, 2);
    cell.value = 'Total Col';
    cell.font = headerFont;
    cell.fill = headerFill;
    cell.border = thinBorder;
    
    const totalColLetter = String.fromCharCode(65 + totalCol);
    
    for (let j = 0; j < k; j++) {
      const colLetter = String.fromCharCode(67 + j);
      cell = ws1.getCell(totalRow, 3 + j);
      cell.value = { formula: `SUM(${colLetter}${obsDataStartRow}:${colLetter}${totalRow - 1})` };
      cell.font = formulaFont;
      cell.border = thinBorder;
    }
    
    cell = ws1.getCell(totalRow, totalCol);
    cell.value = { formula: `SUM(${totalColLetter}${obsDataStartRow}:${totalColLetter}${totalRow - 1})` };
    cell.font = formulaFont;
    cell.border = thinBorder;
    
    for (let col = 2; col <= totalCol + 1; col++) {
      ws1.getColumn(col).width = 12;
    }
    
    // ========================================
    // HOJA 2: CÁLCULOS
    // ========================================
    const ws2 = workbook.addWorksheet('Cálculos');
    
    const grandTotalRef = `Datos!${totalColLetter}$${totalRow}`;
    
    ws2.getCell('B2').value = 'CÁLCULOS PASO A PASO - CUADRADO LATINO';
    ws2.getCell('B2').font = titleFont;
    
    ws2.getCell('B4').value = '1. TOTALES Y SUMAS';
    ws2.getCell('B4').font = sectionFont;
    
    ws2.getCell('B5').value = 'Y... (Total General):';
    ws2.getCell('C5').value = { formula: grandTotalRef };
    ws2.getCell('C5').font = formulaFont;
    
    ws2.getCell('B6').value = 'N (Total observaciones):';
    ws2.getCell('C6').value = { formula: 'Datos!$C$7' };
    ws2.getCell('C6').font = formulaFont;
    
    ws2.getCell('B7').value = 'k (Tamaño):';
    ws2.getCell('C7').value = { formula: 'Datos!$C$5' };
    ws2.getCell('C7').font = formulaFont;
    
    ws2.getCell('B8').value = 'r (Repeticiones):';
    ws2.getCell('C8').value = { formula: 'Datos!$C$6' };
    ws2.getCell('C8').font = formulaFont;
    
    ws2.getCell('B9').value = 'Ȳ... (Media General):';
    ws2.getCell('C9').value = { formula: 'C5/C6' };
    ws2.getCell('C9').font = formulaFont;
    
    ws2.getCell('B10').value = 'FC (Factor Corrección):';
    ws2.getCell('C10').value = { formula: '(C5^2)/C6' };
    ws2.getCell('C10').font = formulaFont;
    
    // TOTALES POR TRATAMIENTO
    ws2.getCell('B12').value = '2. TOTALES POR TRATAMIENTO (Yi..)';
    ws2.getCell('B12').font = sectionFont;
    
    ['Tratamiento', 'Yi.. (Total)', 'Ȳi.. (Media)', '(Yi..)²'].forEach((h, idx) => {
      const c = ws2.getCell(13, 2 + idx);
      c.value = h;
      c.font = headerFont;
      c.fill = headerFill;
      c.border = thinBorder;
    });
    
    const sumSquaresRow = 14 + k;
    for (let idx = 0; idx < k; idx++) {
      const row = 14 + idx;
      const t = treatments[idx];
      
      cell = ws2.getCell(row, 2);
      cell.value = t;
      cell.font = inputFont;
      cell.border = thinBorder;
      
      const treatmentRange = `Datos!$C$${treatmentStartRow}:$${String.fromCharCode(66 + k)}$${treatmentStartRow + k - 1}`;
      const obsRange = `Datos!$C$${obsDataStartRow}:$${String.fromCharCode(66 + k)}$${obsDataStartRow + k - 1}`;
      
      cell = ws2.getCell(row, 3);
      cell.value = { formula: `SUMIF(${treatmentRange},B${row},${obsRange})` };
      cell.font = formulaFont;
      cell.border = thinBorder;
      
      cell = ws2.getCell(row, 4);
      cell.value = { formula: `C${row}/(C7*C8)` };
      cell.font = formulaFont;
      cell.border = thinBorder;
      
      cell = ws2.getCell(row, 5);
      cell.value = { formula: `C${row}^2` };
      cell.font = formulaFont;
      cell.border = thinBorder;
    }
    
    cell = ws2.getCell(sumSquaresRow, 2);
    cell.value = 'Σ(Yi..)²';
    cell.font = { name: 'Times New Roman', bold: true };
    cell.border = thinBorder;
    
    cell = ws2.getCell(sumSquaresRow, 5);
    cell.value = { formula: `SUM(E14:E${sumSquaresRow - 1})` };
    cell.font = formulaFont;
    cell.border = thinBorder;
    
    // TOTALES POR RENGLONES
    const rowTotalsSection = sumSquaresRow + 2;
    ws2.getCell(`B${rowTotalsSection}`).value = '3. TOTALES POR RENGLONES - BLOQUE I (Y.j.)';
    ws2.getCell(`B${rowTotalsSection}`).font = sectionFont;
    
    ['Fila', 'Y.j. (Total)', '(Y.j.)²'].forEach((h, idx) => {
      const c = ws2.getCell(rowTotalsSection + 1, 2 + idx);
      c.value = h;
      c.font = headerFont;
      c.fill = headerFill;
      c.border = thinBorder;
    });
    
    for (let i = 0; i < k; i++) {
      const row = rowTotalsSection + 2 + i;
      
      cell = ws2.getCell(row, 2);
      cell.value = `Fila ${i + 1}`;
      cell.font = inputFont;
      cell.border = thinBorder;
      
      cell = ws2.getCell(row, 3);
      cell.value = { formula: `Datos!${totalColLetter}${obsDataStartRow + i}` };
      cell.font = formulaFont;
      cell.border = thinBorder;
      
      cell = ws2.getCell(row, 4);
      cell.value = { formula: `C${row}^2` };
      cell.font = formulaFont;
      cell.border = thinBorder;
    }
    
    const sumRowSq = rowTotalsSection + 2 + k;
    cell = ws2.getCell(sumRowSq, 2);
    cell.value = 'Σ(Y.j.)²';
    cell.font = { name: 'Times New Roman', bold: true };
    cell.border = thinBorder;
    
    cell = ws2.getCell(sumRowSq, 4);
    cell.value = { formula: `SUM(D${rowTotalsSection + 2}:D${sumRowSq - 1})` };
    cell.font = formulaFont;
    cell.border = thinBorder;
    
    // TOTALES POR COLUMNAS
    const colTotalsSection = sumRowSq + 2;
    ws2.getCell(`B${colTotalsSection}`).value = '4. TOTALES POR COLUMNAS - BLOQUE II (Y..l)';
    ws2.getCell(`B${colTotalsSection}`).font = sectionFont;
    
    ['Columna', 'Y..l (Total)', '(Y..l)²'].forEach((h, idx) => {
      const c = ws2.getCell(colTotalsSection + 1, 2 + idx);
      c.value = h;
      c.font = headerFont;
      c.fill = headerFill;
      c.border = thinBorder;
    });
    
    for (let j = 0; j < k; j++) {
      const row = colTotalsSection + 2 + j;
      const colLetter = String.fromCharCode(67 + j);
      
      cell = ws2.getCell(row, 2);
      cell.value = `Col ${j + 1}`;
      cell.font = inputFont;
      cell.border = thinBorder;
      
      cell = ws2.getCell(row, 3);
      cell.value = { formula: `Datos!${colLetter}$${totalRow}` };
      cell.font = formulaFont;
      cell.border = thinBorder;
      
      cell = ws2.getCell(row, 4);
      cell.value = { formula: `C${row}^2` };
      cell.font = formulaFont;
      cell.border = thinBorder;
    }
    
    const sumColSq = colTotalsSection + 2 + k;
    cell = ws2.getCell(sumColSq, 2);
    cell.value = 'Σ(Y..l)²';
    cell.font = { name: 'Times New Roman', bold: true };
    cell.border = thinBorder;
    
    cell = ws2.getCell(sumColSq, 4);
    cell.value = { formula: `SUM(D${colTotalsSection + 2}:D${sumColSq - 1})` };
    cell.font = formulaFont;
    cell.border = thinBorder;
    
    // SUMA DE CUADRADOS DE OBSERVACIONES
    const ssObsSection = sumColSq + 2;
    ws2.getCell(`B${ssObsSection}`).value = '5. SUMA DE CUADRADOS DE OBSERVACIONES (ΣY²)';
    ws2.getCell(`B${ssObsSection}`).font = sectionFont;
    
    ws2.getCell(`B${ssObsSection + 1}`).value = 'ΣY²:';
    const obsRangeStr = `Datos!$C$${obsDataStartRow}:$${String.fromCharCode(66 + k)}$${obsDataStartRow + k - 1}`;
    ws2.getCell(`C${ssObsSection + 1}`).value = { formula: `SUMSQ(${obsRangeStr})` };
    ws2.getCell(`C${ssObsSection + 1}`).font = formulaFont;
    
    ws2.getColumn(2).width = 25;
    ws2.getColumn(3).width = 15;
    ws2.getColumn(4).width = 15;
    ws2.getColumn(5).width = 15;
    
    // ========================================
    // HOJA 3: ANOVA
    // ========================================
    const ws3 = workbook.addWorksheet('ANOVA');
    
    ws3.getCell('B2').value = 'SUMAS DE CUADRADOS Y TABLA ANOVA';
    ws3.getCell('B2').font = titleFont;
    
    ws3.getCell('B4').value = 'SUMAS DE CUADRADOS';
    ws3.getCell('B4').font = sectionFont;
    
    ['Componente', 'Fórmula', 'Valor'].forEach((h, idx) => {
      const c = ws3.getCell(5, 2 + idx);
      c.value = h;
      c.font = headerFont;
      c.fill = headerFill;
      c.border = thinBorder;
    });
    
    // SST
    ws3.getCell('B6').value = 'SST (Total)';
    ws3.getCell('C6').value = 'ΣY² - (Y...)²/N';
    ws3.getCell('D6').value = { formula: `Cálculos!$C$${ssObsSection + 1}-Cálculos!$C$10` };
    ws3.getCell('D6').font = formulaFont;
    [2, 3, 4].forEach(col => ws3.getCell(6, col).border = thinBorder);
    
    // SSTr
    ws3.getCell('B7').value = 'SSTr (Tratamientos)';
    ws3.getCell('C7').value = '(1/kr)×Σ(Yi..)² - FC';
    ws3.getCell('D7').value = { formula: `(Cálculos!$E$${sumSquaresRow}/(Cálculos!$C$7*Cálculos!$C$8))-Cálculos!$C$10` };
    ws3.getCell('D7').font = formulaFont;
    [2, 3, 4].forEach(col => ws3.getCell(7, col).border = thinBorder);
    
    // SSR
    ws3.getCell('B8').value = 'SSR (Renglones/Bloque I)';
    ws3.getCell('C8').value = '(1/kr)×Σ(Y.j.)² - FC';
    ws3.getCell('D8').value = { formula: `(Cálculos!$D$${sumRowSq}/(Cálculos!$C$7*Cálculos!$C$8))-Cálculos!$C$10` };
    ws3.getCell('D8').font = formulaFont;
    [2, 3, 4].forEach(col => ws3.getCell(8, col).border = thinBorder);
    
    // SSC
    ws3.getCell('B9').value = 'SSC (Columnas/Bloque II)';
    ws3.getCell('C9').value = '(1/kr)×Σ(Y..l)² - FC';
    ws3.getCell('D9').value = { formula: `(Cálculos!$D$${sumColSq}/(Cálculos!$C$7*Cálculos!$C$8))-Cálculos!$C$10` };
    ws3.getCell('D9').font = formulaFont;
    [2, 3, 4].forEach(col => ws3.getCell(9, col).border = thinBorder);
    
    // SSE
    ws3.getCell('B10').value = 'SSE (Error)';
    ws3.getCell('C10').value = 'SST - SSTr - SSR - SSC';
    ws3.getCell('D10').value = { formula: 'D6-D7-D8-D9' };
    ws3.getCell('D10').font = formulaFont;
    [2, 3, 4].forEach(col => ws3.getCell(10, col).border = thinBorder);
    
    // GRADOS DE LIBERTAD
    ws3.getCell('B12').value = 'GRADOS DE LIBERTAD';
    ws3.getCell('B12').font = sectionFont;
    
    ['Componente', 'Fórmula', 'Valor'].forEach((h, idx) => {
      const c = ws3.getCell(13, 2 + idx);
      c.value = h;
      c.font = headerFont;
      c.fill = headerFill;
      c.border = thinBorder;
    });
    
    const glRows = [
      ['gl Tratamientos', 'k - 1', 'Cálculos!$C$7-1'],
      ['gl Renglones', 'k - 1', 'Cálculos!$C$7-1'],
      ['gl Columnas', 'k - 1', 'Cálculos!$C$7-1'],
      ['gl Error', '(k-1)(k-2)+k²(r-1)', '(Cálculos!$C$7-1)*(Cálculos!$C$7-2)+Cálculos!$C$7^2*(Cálculos!$C$8-1)'],
      ['gl Total', 'N - 1', 'Cálculos!$C$6-1'],
    ];
    
    glRows.forEach((row, idx) => {
      const rowNum = 14 + idx;
      ws3.getCell(rowNum, 2).value = row[0];
      ws3.getCell(rowNum, 3).value = row[1];
      ws3.getCell(rowNum, 4).value = { formula: row[2] };
      ws3.getCell(rowNum, 4).font = formulaFont;
      [2, 3, 4].forEach(col => ws3.getCell(rowNum, col).border = thinBorder);
    });
    
    // CUADRADOS MEDIOS
    ws3.getCell('B20').value = 'CUADRADOS MEDIOS';
    ws3.getCell('B20').font = sectionFont;
    
    ['Componente', 'Fórmula', 'Valor'].forEach((h, idx) => {
      const c = ws3.getCell(21, 2 + idx);
      c.value = h;
      c.font = headerFont;
      c.fill = headerFill;
      c.border = thinBorder;
    });
    
    const msRows = [
      ['MSTr', 'SSTr / gl_Tr', 'D7/D14'],
      ['MSR', 'SSR / gl_R', 'D8/D15'],
      ['MSC', 'SSC / gl_C', 'D9/D16'],
      ['MSE', 'SSE / gl_E', 'D10/D17'],
    ];
    
    msRows.forEach((row, idx) => {
      const rowNum = 22 + idx;
      ws3.getCell(rowNum, 2).value = row[0];
      ws3.getCell(rowNum, 3).value = row[1];
      ws3.getCell(rowNum, 4).value = { formula: row[2] };
      ws3.getCell(rowNum, 4).font = formulaFont;
      [2, 3, 4].forEach(col => ws3.getCell(rowNum, col).border = thinBorder);
    });
    
    // ESTADÍSTICOS F
    ws3.getCell('B27').value = 'ESTADÍSTICOS F';
    ws3.getCell('B27').font = sectionFont;
    
    ['Fuente', 'Fórmula', 'F₀'].forEach((h, idx) => {
      const c = ws3.getCell(28, 2 + idx);
      c.value = h;
      c.font = headerFont;
      c.fill = headerFill;
      c.border = thinBorder;
    });
    
    const fRows = [
      ['Tratamientos', 'MSTr / MSE', 'D22/D25'],
      ['Renglones', 'MSR / MSE', 'D23/D25'],
      ['Columnas', 'MSC / MSE', 'D24/D25'],
    ];
    
    fRows.forEach((row, idx) => {
      const rowNum = 29 + idx;
      ws3.getCell(rowNum, 2).value = row[0];
      ws3.getCell(rowNum, 3).value = row[1];
      ws3.getCell(rowNum, 4).value = { formula: row[2] };
      ws3.getCell(rowNum, 4).font = formulaFont;
      [2, 3, 4].forEach(col => ws3.getCell(rowNum, col).border = thinBorder);
    });
    
    // TABLA ANOVA
    ws3.getCell('B33').value = 'TABLA ANOVA';
    ws3.getCell('B33').font = sectionFont;
    
    ['Fuente', 'SC', 'gl', 'CM', 'F₀', 'Decisión'].forEach((h, idx) => {
      const c = ws3.getCell(34, 2 + idx);
      c.value = h;
      c.font = headerFont;
      c.fill = headerFill;
      c.border = thinBorder;
      c.alignment = centerAlign;
    });
    
    const anovaData = [
      ['Tratamientos', 'D7', 'D14', 'D22', 'D29', 'IF(F35>D35,"RECHAZAR H₀","NO RECHAZAR H₀")'],
      ['Renglones (Bloque I)', 'D8', 'D15', 'D23', 'D30', 'IF(F36>D36,"RECHAZAR H₀","NO RECHAZAR H₀")'],
      ['Columnas (Bloque II)', 'D9', 'D16', 'D24', 'D31', 'IF(F37>D37,"RECHAZAR H₀","NO RECHAZAR H₀")'],
      ['Error', 'D10', 'D17', 'D25', '—', '—'],
      ['Total', 'D6', 'D18', '—', '—', '—'],
    ];
    
    anovaData.forEach((row, idx) => {
      const rowNum = 35 + idx;
      row.forEach((val, colIdx) => {
        const c = ws3.getCell(rowNum, 2 + colIdx);
        if (val !== '—') {
          c.value = { formula: val };
          c.font = formulaFont;
        } else {
          c.value = '—';
        }
        if (idx === 4) c.font = { name: 'Times New Roman', bold: true };
        c.border = thinBorder;
      });
    });
    
    ws3.getColumn(2).width = 25;
    ws3.getColumn(3).width = 20;
    ws3.getColumn(4).width = 12;
    ws3.getColumn(5).width = 12;
    ws3.getColumn(6).width = 12;
    ws3.getColumn(7).width = 20;
    
    // ========================================
    // HOJA 4: FISHER
    // ========================================
    const ws4 = workbook.addWorksheet('Fisher');
    
    ws4.getCell('B2').value = 'VALORES CRÍTICOS DE FISHER F₀.₀₅';
    ws4.getCell('B2').font = titleFont;
    
    ws4.getCell('B4').value = 'NOTA: Los valores críticos de Fisher deben consultarse en tablas estadísticas.';
    ws4.getCell('B5').value = 'Use los siguientes grados de libertad para buscar en la tabla Fisher:';
    
    ws4.getCell('B7').value = 'Tratamientos:';
    ws4.getCell('C7').value = 'gl_num = k-1 =';
    ws4.getCell('D7').value = { formula: 'ANOVA!D14' };
    ws4.getCell('E7').value = 'gl_den =';
    ws4.getCell('F7').value = { formula: 'ANOVA!D17' };
    
    ws4.getCell('B8').value = 'Renglones:';
    ws4.getCell('C8').value = 'gl_num = k-1 =';
    ws4.getCell('D8').value = { formula: 'ANOVA!D15' };
    ws4.getCell('E8').value = 'gl_den =';
    ws4.getCell('F8').value = { formula: 'ANOVA!D17' };
    
    ws4.getCell('B9').value = 'Columnas:';
    ws4.getCell('C9').value = 'gl_num = k-1 =';
    ws4.getCell('D9').value = { formula: 'ANOVA!D16' };
    ws4.getCell('E9').value = 'gl_den =';
    ws4.getCell('F9').value = { formula: 'ANOVA!D17' };
    
    ws4.getCell('B11').value = 'VALORES F₀ CALCULADOS:';
    ws4.getCell('B11').font = sectionFont;
    
    ws4.getCell('B12').value = 'Tratamientos:';
    ws4.getCell('C12').value = { formula: 'ANOVA!F35' };
    
    ws4.getCell('B13').value = 'Renglones:';
    ws4.getCell('C13').value = { formula: 'ANOVA!F36' };
    
    ws4.getCell('B14').value = 'Columnas:';
    ws4.getCell('C14').value = { formula: 'ANOVA!F37' };
    
    ws4.getColumn(2).width = 25;
    ws4.getColumn(3).width = 20;
    ws4.getColumn(4).width = 15;
    ws4.getColumn(5).width = 12;
    ws4.getColumn(6).width = 12;
    
    // Generar buffer
    const buffer = await workbook.xlsx.writeBuffer();
    
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="cuadrado_latino_${k}x${k}_r${r}.xlsx"`,
      },
    });
    
  } catch (error) {
    console.error('Excel generation error:', error);
    return NextResponse.json(
      { error: 'Error al generar el archivo Excel' },
      { status: 500 }
    );
  }
}
