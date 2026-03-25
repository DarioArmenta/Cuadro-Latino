#!/usr/bin/env python3
"""
Generador de Excel para análisis de Cuadrado Latino
Crea un archivo Excel con fórmulas (no valores planos) para todos los cálculos
"""

import sys
import json
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

def create_latin_square_excel(data):
    """Crea el archivo Excel con fórmulas"""
    
    wb = Workbook()
    
    # Estilos
    title_font = Font(name='Times New Roman', size=16, bold=True)
    header_font = Font(name='Times New Roman', size=11, bold=True, color='FFFFFF')
    header_fill = PatternFill(start_color='333333', end_color='333333', fill_type='solid')
    section_font = Font(name='Times New Roman', size=12, bold=True)
    formula_font = Font(name='Times New Roman', size=11, color='000000')
    input_font = Font(name='Times New Roman', size=11, color='0000FF')
    thin_border = Border(
        left=Side(style='thin'),
        right=Side(style='thin'),
        top=Side(style='thin'),
        bottom=Side(style='thin')
    )
    center_align = Alignment(horizontal='center', vertical='center')
    
    # ========================================
    # HOJA 1: DATOS Y PARÁMETROS
    # ========================================
    ws1 = wb.active
    ws1.title = "Datos"
    
    k = data['k']
    r = data['r']
    treatments = data['treatments']
    observations = data['observations']
    treatment_matrix = data['treatmentMatrix']
    
    # Título
    ws1['B2'] = "CUADRADO LATINO - DATOS DE ENTRADA"
    ws1['B2'].font = title_font
    
    # Parámetros
    ws1['B4'] = "PARÁMETROS DEL DISEÑO"
    ws1['B4'].font = section_font
    
    ws1['B5'] = "k (tamaño):"
    ws1['C5'] = k
    ws1['C5'].font = input_font
    
    ws1['B6'] = "r (repeticiones):"
    ws1['C6'] = r
    ws1['C6'].font = input_font
    
    ws1['B7'] = "N (total obs):"
    ws1['C7'] = f"=C5*C5*C6"
    
    ws1['B8'] = "α (nivel sign.):"
    ws1['C8'] = 0.05
    ws1['C8'].font = input_font
    
    # Tratamientos
    ws1['B10'] = "Tratamientos:"
    for i, t in enumerate(treatments):
        ws1.cell(row=10, column=3+i, value=t)
        ws1.cell(row=10, column=3+i).font = input_font
        ws1.cell(row=10, column=3+i).alignment = center_align
    
    # ========================================
    # CUADRO DE TRATAMIENTOS (LETRAS)
    # ========================================
    start_row = 13
    ws1['B' + str(start_row)] = "MATRIZ DE TRATAMIENTOS"
    ws1['B' + str(start_row)].font = section_font
    
    ws1.cell(row=start_row+1, column=2, value="Fila\\Col")
    ws1.cell(row=start_row+1, column=2).font = header_font
    ws1.cell(row=start_row+1, column=2).fill = header_fill
    ws1.cell(row=start_row+1, column=2).border = thin_border
    
    for j in range(k):
        ws1.cell(row=start_row+1, column=3+j, value=j+1)
        ws1.cell(row=start_row+1, column=3+j).font = header_font
        ws1.cell(row=start_row+1, column=3+j).fill = header_fill
        ws1.cell(row=start_row+1, column=3+j).border = thin_border
        ws1.cell(row=start_row+1, column=3+j).alignment = center_align
    
    treatment_start_row = start_row + 2
    for i in range(k):
        row_num = treatment_start_row + i
        ws1.cell(row=row_num, column=2, value=i+1)
        ws1.cell(row=row_num, column=2).font = header_font
        ws1.cell(row=row_num, column=2).fill = header_fill
        ws1.cell(row=row_num, column=2).border = thin_border
        
        for j in range(k):
            ws1.cell(row=row_num, column=3+j, value=treatment_matrix[i][j])
            ws1.cell(row=row_num, column=3+j).font = input_font
            ws1.cell(row=row_num, column=3+j).border = thin_border
            ws1.cell(row=row_num, column=3+j).alignment = center_align
    
    # ========================================
    # CUADRO DE OBSERVACIONES (NÚMEROS)
    # ========================================
    obs_start_row = treatment_start_row + k + 2
    ws1['B' + str(obs_start_row-1)] = "MATRIZ DE OBSERVACIONES"
    ws1['B' + str(obs_start_row-1)].font = section_font
    
    ws1.cell(row=obs_start_row, column=2, value="Fila\\Col")
    ws1.cell(row=obs_start_row, column=2).font = header_font
    ws1.cell(row=obs_start_row, column=2).fill = header_fill
    ws1.cell(row=obs_start_row, column=2).border = thin_border
    
    for j in range(k):
        ws1.cell(row=obs_start_row, column=3+j, value=j+1)
        ws1.cell(row=obs_start_row, column=3+j).font = header_font
        ws1.cell(row=obs_start_row, column=3+j).fill = header_fill
        ws1.cell(row=obs_start_row, column=3+j).border = thin_border
        ws1.cell(row=obs_start_row, column=3+j).alignment = center_align
    
    total_col = 3 + k
    ws1.cell(row=obs_start_row, column=total_col, value="Total Fila")
    ws1.cell(row=obs_start_row, column=total_col).font = header_font
    ws1.cell(row=obs_start_row, column=total_col).fill = header_fill
    ws1.cell(row=obs_start_row, column=total_col).border = thin_border
    
    obs_data_start_row = obs_start_row + 1
    for i in range(k):
        row_num = obs_data_start_row + i
        ws1.cell(row=row_num, column=2, value=i+1)
        ws1.cell(row=row_num, column=2).font = header_font
        ws1.cell(row=row_num, column=2).fill = header_fill
        ws1.cell(row=row_num, column=2).border = thin_border
        
        for j in range(k):
            if r == 1:
                val = observations[i][j][0]
            else:
                val = sum(observations[i][j])
            ws1.cell(row=row_num, column=3+j, value=val)
            ws1.cell(row=row_num, column=3+j).font = input_font
            ws1.cell(row=row_num, column=3+j).border = thin_border
            ws1.cell(row=row_num, column=3+j).alignment = center_align
        
        col_letters = [get_column_letter(3 + jj) for jj in range(k)]
        formula = "=" + "+".join([f"{col}{row_num}" for col in col_letters])
        ws1.cell(row=row_num, column=total_col, value=formula)
        ws1.cell(row=row_num, column=total_col).font = formula_font
        ws1.cell(row=row_num, column=total_col).border = thin_border
    
    total_row = obs_data_start_row + k
    ws1.cell(row=total_row, column=2, value="Total Col")
    ws1.cell(row=total_row, column=2).font = header_font
    ws1.cell(row=total_row, column=2).fill = header_fill
    ws1.cell(row=total_row, column=2).border = thin_border
    
    for j in range(k):
        col_letter = get_column_letter(3 + j)
        formula = f"=SUM({col_letter}{obs_data_start_row}:{col_letter}{total_row-1})"
        ws1.cell(row=total_row, column=3+j, value=formula)
        ws1.cell(row=total_row, column=3+j).font = formula_font
        ws1.cell(row=total_row, column=3+j).border = thin_border
    
    total_col_letter = get_column_letter(total_col)
    ws1.cell(row=total_row, column=total_col, value=f"=SUM({total_col_letter}{obs_data_start_row}:{total_col_letter}{total_row-1})")
    ws1.cell(row=total_row, column=total_col).font = formula_font
    ws1.cell(row=total_row, column=total_col).border = thin_border
    
    for col in range(2, total_col + 2):
        ws1.column_dimensions[get_column_letter(col)].width = 12
    
    # ========================================
    # HOJA 2: CÁLCULOS PASO A PASO
    # ========================================
    ws2 = wb.create_sheet("Cálculos")
    
    total_grand_ref = f"Datos!{get_column_letter(total_col)}${total_row}"
    
    ws2['B2'] = "CÁLCULOS PASO A PASO - CUADRADO LATINO"
    ws2['B2'].font = title_font
    
    # 1. TOTALES
    ws2['B4'] = "1. TOTALES Y SUMAS"
    ws2['B4'].font = section_font
    
    ws2['B5'] = "Y... (Total General):"
    ws2['C5'] = f"={total_grand_ref}"
    ws2['C5'].font = formula_font
    
    ws2['B6'] = "N (Total observaciones):"
    ws2['C6'] = "=Datos!$C$7"
    ws2['C6'].font = formula_font
    
    ws2['B7'] = "k (Tamaño):"
    ws2['C7'] = "=Datos!$C$5"
    ws2['C7'].font = formula_font
    
    ws2['B8'] = "r (Repeticiones):"
    ws2['C8'] = "=Datos!$C$6"
    ws2['C8'].font = formula_font
    
    ws2['B9'] = "Ȳ... (Media General):"
    ws2['C9'] = "=C5/C6"
    ws2['C9'].font = formula_font
    
    ws2['B10'] = "FC (Factor Corrección):"
    ws2['C10'] = "=(C5^2)/C6"
    ws2['C10'].font = formula_font
    
    # 2. TOTALES POR TRATAMIENTO
    ws2['B12'] = "2. TOTALES POR TRATAMIENTO (Yi..)"
    ws2['B12'].font = section_font
    
    ws2['B13'] = "Tratamiento"
    ws2['C13'] = "Yi.. (Total)"
    ws2['D13'] = "Ȳi.. (Media)"
    ws2['E13'] = "(Yi..)²"
    for col in range(2, 6):
        ws2.cell(row=13, column=col).font = header_font
        ws2.cell(row=13, column=col).fill = header_fill
        ws2.cell(row=13, column=col).border = thin_border
    
    treatment_letters = treatments
    for idx, t in enumerate(treatment_letters):
        row = 14 + idx
        ws2.cell(row=row, column=2, value=t)
        ws2.cell(row=row, column=2).font = input_font
        ws2.cell(row=row, column=2).border = thin_border
        
        ws2.cell(row=row, column=3, value=f"=SUMIF(Datos!$C${treatment_start_row}:${get_column_letter(2+k)}${treatment_start_row+k-1},B{row},Datos!$C${obs_data_start_row}:${get_column_letter(2+k)}${obs_data_start_row+k-1})")
        ws2.cell(row=row, column=3).font = formula_font
        ws2.cell(row=row, column=3).border = thin_border
        
        ws2.cell(row=row, column=4, value=f"=C{row}/(C7*C8)")
        ws2.cell(row=row, column=4).font = formula_font
        ws2.cell(row=row, column=4).border = thin_border
        
        ws2.cell(row=row, column=5, value=f"=C{row}^2")
        ws2.cell(row=row, column=5).font = formula_font
        ws2.cell(row=row, column=5).border = thin_border
    
    sum_squares_row = 14 + k
    ws2.cell(row=sum_squares_row, column=2, value="Σ(Yi..)²")
    ws2.cell(row=sum_squares_row, column=2).font = Font(name='Times New Roman', bold=True)
    ws2.cell(row=sum_squares_row, column=2).border = thin_border
    
    ws2.cell(row=sum_squares_row, column=5, value=f"=SUM(E14:E{sum_squares_row-1})")
    ws2.cell(row=sum_squares_row, column=5).font = formula_font
    ws2.cell(row=sum_squares_row, column=5).border = thin_border
    
    # 3. TOTALES POR RENGLONES
    row_totals_section = sum_squares_row + 2
    ws2['B' + str(row_totals_section)] = "3. TOTALES POR RENGLONES - BLOQUE I (Y.j.)"
    ws2['B' + str(row_totals_section)].font = section_font
    
    ws2.cell(row=row_totals_section+1, column=2, value="Fila")
    ws2.cell(row=row_totals_section+1, column=3, value="Y.j. (Total)")
    ws2.cell(row=row_totals_section+1, column=4, value="(Y.j.)²")
    for col in range(2, 5):
        ws2.cell(row=row_totals_section+1, column=col).font = header_font
        ws2.cell(row=row_totals_section+1, column=col).fill = header_fill
        ws2.cell(row=row_totals_section+1, column=col).border = thin_border
    
    for i in range(k):
        row = row_totals_section + 2 + i
        ws2.cell(row=row, column=2, value=f"Fila {i+1}")
        ws2.cell(row=row, column=2).font = input_font
        ws2.cell(row=row, column=2).border = thin_border
        
        ws2.cell(row=row, column=3, value=f"=Datos!{total_col_letter}{obs_data_start_row + i}")
        ws2.cell(row=row, column=3).font = formula_font
        ws2.cell(row=row, column=3).border = thin_border
        
        ws2.cell(row=row, column=4, value=f"=C{row}^2")
        ws2.cell(row=row, column=4).font = formula_font
        ws2.cell(row=row, column=4).border = thin_border
    
    sum_row_sq = row_totals_section + 2 + k
    ws2.cell(row=sum_row_sq, column=2, value="Σ(Y.j.)²")
    ws2.cell(row=sum_row_sq, column=2).font = Font(name='Times New Roman', bold=True)
    ws2.cell(row=sum_row_sq, column=2).border = thin_border
    
    ws2.cell(row=sum_row_sq, column=4, value=f"=SUM(D{row_totals_section+2}:D{sum_row_sq-1})")
    ws2.cell(row=sum_row_sq, column=4).font = formula_font
    ws2.cell(row=sum_row_sq, column=4).border = thin_border
    
    # 4. TOTALES POR COLUMNAS
    col_totals_section = sum_row_sq + 2
    ws2['B' + str(col_totals_section)] = "4. TOTALES POR COLUMNAS - BLOQUE II (Y..l)"
    ws2['B' + str(col_totals_section)].font = section_font
    
    ws2.cell(row=col_totals_section+1, column=2, value="Columna")
    ws2.cell(row=col_totals_section+1, column=3, value="Y..l (Total)")
    ws2.cell(row=col_totals_section+1, column=4, value="(Y..l)²")
    for col in range(2, 5):
        ws2.cell(row=col_totals_section+1, column=col).font = header_font
        ws2.cell(row=col_totals_section+1, column=col).fill = header_fill
        ws2.cell(row=col_totals_section+1, column=col).border = thin_border
    
    for j in range(k):
        row = col_totals_section + 2 + j
        ws2.cell(row=row, column=2, value=f"Col {j+1}")
        ws2.cell(row=row, column=2).font = input_font
        ws2.cell(row=row, column=2).border = thin_border
        
        col_letter = get_column_letter(3 + j)
        ws2.cell(row=row, column=3, value=f"=Datos!{col_letter}${total_row}")
        ws2.cell(row=row, column=3).font = formula_font
        ws2.cell(row=row, column=3).border = thin_border
        
        ws2.cell(row=row, column=4, value=f"=C{row}^2")
        ws2.cell(row=row, column=4).font = formula_font
        ws2.cell(row=row, column=4).border = thin_border
    
    sum_col_sq = col_totals_section + 2 + k
    ws2.cell(row=sum_col_sq, column=2, value="Σ(Y..l)²")
    ws2.cell(row=sum_col_sq, column=2).font = Font(name='Times New Roman', bold=True)
    ws2.cell(row=sum_col_sq, column=2).border = thin_border
    
    ws2.cell(row=sum_col_sq, column=4, value=f"=SUM(D{col_totals_section+2}:D{sum_col_sq-1})")
    ws2.cell(row=sum_col_sq, column=4).font = formula_font
    ws2.cell(row=sum_col_sq, column=4).border = thin_border
    
    # 5. SUMA DE CUADRADOS DE OBSERVACIONES
    ss_obs_section = sum_col_sq + 2
    ws2['B' + str(ss_obs_section)] = "5. SUMA DE CUADRADOS DE OBSERVACIONES (ΣY²)"
    ws2['B' + str(ss_obs_section)].font = section_font
    
    ws2['B' + str(ss_obs_section+1)] = "ΣY²:"
    obs_range = f"Datos!$C${obs_data_start_row}:${get_column_letter(2+k)}${obs_data_start_row+k-1}"
    ws2['C' + str(ss_obs_section+1)] = f"=SUMSQ({obs_range})"
    ws2['C' + str(ss_obs_section+1)].font = formula_font
    
    ws2.column_dimensions['B'].width = 25
    ws2.column_dimensions['C'].width = 15
    ws2.column_dimensions['D'].width = 15
    ws2.column_dimensions['E'].width = 15
    
    # ========================================
    # HOJA 3: ANOVA
    # ========================================
    ws3 = wb.create_sheet("ANOVA")
    
    ws3['B2'] = "SUMAS DE CUADRADOS Y TABLA ANOVA"
    ws3['B2'].font = title_font
    
    # SUMAS DE CUADRADOS
    ws3['B4'] = "SUMAS DE CUADRADOS"
    ws3['B4'].font = section_font
    
    ws3['B5'] = "Componente"
    ws3['C5'] = "Fórmula"
    ws3['D5'] = "Valor"
    for col in range(2, 5):
        ws3.cell(row=5, column=col).font = header_font
        ws3.cell(row=5, column=col).fill = header_fill
        ws3.cell(row=5, column=col).border = thin_border
    
    ws3['B6'] = "SST (Total)"
    ws3['C6'] = "ΣY² - (Y...)²/N"
    ws3['D6'] = f"=Cálculos!$C${ss_obs_section+1}-Cálculos!$C$10"
    ws3['D6'].font = formula_font
    for col in range(2, 5):
        ws3.cell(row=6, column=col).border = thin_border
    
    ws3['B7'] = "SSTr (Tratamientos)"
    ws3['C7'] = "(1/kr)×Σ(Yi..)² - FC"
    ws3['D7'] = f"=(Cálculos!$E${sum_squares_row}/(Cálculos!$C$7*Cálculos!$C$8))-Cálculos!$C$10"
    ws3['D7'].font = formula_font
    for col in range(2, 5):
        ws3.cell(row=7, column=col).border = thin_border
    
    ws3['B8'] = "SSR (Renglones/Bloque I)"
    ws3['C8'] = "(1/kr)×Σ(Y.j.)² - FC"
    ws3['D8'] = f"=(Cálculos!$D${sum_row_sq}/(Cálculos!$C$7*Cálculos!$C$8))-Cálculos!$C$10"
    ws3['D8'].font = formula_font
    for col in range(2, 5):
        ws3.cell(row=8, column=col).border = thin_border
    
    ws3['B9'] = "SSC (Columnas/Bloque II)"
    ws3['C9'] = "(1/kr)×Σ(Y..l)² - FC"
    ws3['D9'] = f"=(Cálculos!$D${sum_col_sq}/(Cálculos!$C$7*Cálculos!$C$8))-Cálculos!$C$10"
    ws3['D9'].font = formula_font
    for col in range(2, 5):
        ws3.cell(row=9, column=col).border = thin_border
    
    ws3['B10'] = "SSE (Error)"
    ws3['C10'] = "SST - SSTr - SSR - SSC"
    ws3['D10'] = "=D6-D7-D8-D9"
    ws3['D10'].font = formula_font
    for col in range(2, 5):
        ws3.cell(row=10, column=col).border = thin_border
    
    # GRADOS DE LIBERTAD
    ws3['B12'] = "GRADOS DE LIBERTAD"
    ws3['B12'].font = section_font
    
    ws3['B13'] = "Componente"
    ws3['C13'] = "Fórmula"
    ws3['D13'] = "Valor"
    for col in range(2, 5):
        ws3.cell(row=13, column=col).font = header_font
        ws3.cell(row=13, column=col).fill = header_fill
        ws3.cell(row=13, column=col).border = thin_border
    
    ws3['B14'] = "gl Tratamientos"
    ws3['C14'] = "k - 1"
    ws3['D14'] = "=Cálculos!$C$7-1"
    ws3['D14'].font = formula_font
    for col in range(2, 5):
        ws3.cell(row=14, column=col).border = thin_border
    
    ws3['B15'] = "gl Renglones"
    ws3['C15'] = "k - 1"
    ws3['D15'] = "=Cálculos!$C$7-1"
    ws3['D15'].font = formula_font
    for col in range(2, 5):
        ws3.cell(row=15, column=col).border = thin_border
    
    ws3['B16'] = "gl Columnas"
    ws3['C16'] = "k - 1"
    ws3['D16'] = "=Cálculos!$C$7-1"
    ws3['D16'].font = formula_font
    for col in range(2, 5):
        ws3.cell(row=16, column=col).border = thin_border
    
    ws3['B17'] = "gl Error"
    ws3['C17'] = "(k-1)(k-2)+k²(r-1)"
    ws3['D17'] = f"=(Cálculos!$C$7-1)*(Cálculos!$C$7-2)+Cálculos!$C$7^2*(Cálculos!$C$8-1)"
    ws3['D17'].font = formula_font
    for col in range(2, 5):
        ws3.cell(row=17, column=col).border = thin_border
    
    ws3['B18'] = "gl Total"
    ws3['C18'] = "N - 1"
    ws3['D18'] = "=Cálculos!$C$6-1"
    ws3['D18'].font = formula_font
    for col in range(2, 5):
        ws3.cell(row=18, column=col).border = thin_border
    
    # CUADRADOS MEDIOS
    ws3['B20'] = "CUADRADOS MEDIOS"
    ws3['B20'].font = section_font
    
    ws3['B21'] = "Componente"
    ws3['C21'] = "Fórmula"
    ws3['D21'] = "Valor"
    for col in range(2, 5):
        ws3.cell(row=21, column=col).font = header_font
        ws3.cell(row=21, column=col).fill = header_fill
        ws3.cell(row=21, column=col).border = thin_border
    
    ws3['B22'] = "MSTr"
    ws3['C22'] = "SSTr / gl_Tr"
    ws3['D22'] = "=D7/D14"
    ws3['D22'].font = formula_font
    for col in range(2, 5):
        ws3.cell(row=22, column=col).border = thin_border
    
    ws3['B23'] = "MSR"
    ws3['C23'] = "SSR / gl_R"
    ws3['D23'] = "=D8/D15"
    ws3['D23'].font = formula_font
    for col in range(2, 5):
        ws3.cell(row=23, column=col).border = thin_border
    
    ws3['B24'] = "MSC"
    ws3['C24'] = "SSC / gl_C"
    ws3['D24'] = "=D9/D16"
    ws3['D24'].font = formula_font
    for col in range(2, 5):
        ws3.cell(row=24, column=col).border = thin_border
    
    ws3['B25'] = "MSE"
    ws3['C25'] = "SSE / gl_E"
    ws3['D25'] = "=D10/D17"
    ws3['D25'].font = formula_font
    for col in range(2, 5):
        ws3.cell(row=25, column=col).border = thin_border
    
    # ESTADÍSTICOS F
    ws3['B27'] = "ESTADÍSTICOS F"
    ws3['B27'].font = section_font
    
    ws3['B28'] = "Fuente"
    ws3['C28'] = "Fórmula"
    ws3['D28'] = "F₀"
    for col in range(2, 5):
        ws3.cell(row=28, column=col).font = header_font
        ws3.cell(row=28, column=col).fill = header_fill
        ws3.cell(row=28, column=col).border = thin_border
    
    ws3['B29'] = "Tratamientos"
    ws3['C29'] = "MSTr / MSE"
    ws3['D29'] = "=D22/D25"
    ws3['D29'].font = formula_font
    for col in range(2, 5):
        ws3.cell(row=29, column=col).border = thin_border
    
    ws3['B30'] = "Renglones"
    ws3['C30'] = "MSR / MSE"
    ws3['D30'] = "=D23/D25"
    ws3['D30'].font = formula_font
    for col in range(2, 5):
        ws3.cell(row=30, column=col).border = thin_border
    
    ws3['B31'] = "Columnas"
    ws3['C31'] = "MSC / MSE"
    ws3['D31'] = "=D24/D25"
    ws3['D31'].font = formula_font
    for col in range(2, 5):
        ws3.cell(row=31, column=col).border = thin_border
    
    # TABLA ANOVA
    ws3['B33'] = "TABLA ANOVA"
    ws3['B33'].font = section_font
    
    anova_headers = ["Fuente", "SC", "gl", "CM", "F₀", "Decisión"]
    for i, h in enumerate(anova_headers):
        ws3.cell(row=34, column=2+i, value=h)
        ws3.cell(row=34, column=2+i).font = header_font
        ws3.cell(row=34, column=2+i).fill = header_fill
        ws3.cell(row=34, column=2+i).border = thin_border
        ws3.cell(row=34, column=2+i).alignment = center_align
    
    ws3['B35'] = "Tratamientos"
    ws3['C35'] = "=D7"
    ws3['D35'] = "=D14"
    ws3['E35'] = "=D22"
    ws3['F35'] = "=D29"
    ws3['G35'] = '=IF(F35>D35,"RECHAZAR H₀","NO RECHAZAR H₀")'
    for col in range(2, 8):
        ws3.cell(row=35, column=col).font = formula_font
        ws3.cell(row=35, column=col).border = thin_border
    
    ws3['B36'] = "Renglones (Bloque I)"
    ws3['C36'] = "=D8"
    ws3['D36'] = "=D15"
    ws3['E36'] = "=D23"
    ws3['F36'] = "=D30"
    ws3['G36'] = '=IF(F36>D36,"RECHAZAR H₀","NO RECHAZAR H₀")'
    for col in range(2, 8):
        ws3.cell(row=36, column=col).font = formula_font
        ws3.cell(row=36, column=col).border = thin_border
    
    ws3['B37'] = "Columnas (Bloque II)"
    ws3['C37'] = "=D9"
    ws3['D37'] = "=D16"
    ws3['E37'] = "=D24"
    ws3['F37'] = "=D31"
    ws3['G37'] = '=IF(F37>D37,"RECHAZAR H₀","NO RECHAZAR H₀")'
    for col in range(2, 8):
        ws3.cell(row=37, column=col).font = formula_font
        ws3.cell(row=37, column=col).border = thin_border
    
    ws3['B38'] = "Error"
    ws3['C38'] = "=D10"
    ws3['D38'] = "=D17"
    ws3['E38'] = "=D25"
    ws3['F38'] = "—"
    ws3['G38'] = "—"
    for col in range(2, 8):
        ws3.cell(row=38, column=col).border = thin_border
    
    ws3['B39'] = "Total"
    ws3['C39'] = "=D6"
    ws3['D39'] = "=D18"
    ws3['E39'] = "—"
    ws3['F39'] = "—"
    ws3['G39'] = "—"
    for col in range(2, 8):
        ws3.cell(row=39, column=col).font = Font(name='Times New Roman', bold=True)
        ws3.cell(row=39, column=col).border = thin_border
    
    ws3.column_dimensions['B'].width = 25
    ws3.column_dimensions['C'].width = 20
    ws3.column_dimensions['D'].width = 12
    ws3.column_dimensions['E'].width = 12
    ws3.column_dimensions['F'].width = 12
    ws3.column_dimensions['G'].width = 20
    
    # ========================================
    # HOJA 4: FISHER
    # ========================================
    ws4 = wb.create_sheet("Fisher")
    
    ws4['B2'] = "VALORES CRÍTICOS DE FISHER F₀.₀₅"
    ws4['B2'].font = title_font
    
    ws4['B4'] = "NOTA: Los valores críticos de Fisher deben consultarse en tablas estadísticas."
    ws4['B5'] = "Use los siguientes grados de libertad para buscar en la tabla Fisher:"
    
    ws4['B7'] = "Tratamientos:"
    ws4['C7'] = "gl_num = k-1 ="
    ws4['D7'] = "=ANOVA!D14"
    ws4['E7'] = "gl_den ="
    ws4['F7'] = "=ANOVA!D17"
    
    ws4['B8'] = "Renglones:"
    ws4['C8'] = "gl_num = k-1 ="
    ws4['D8'] = "=ANOVA!D15"
    ws4['E8'] = "gl_den ="
    ws4['F8'] = "=ANOVA!D17"
    
    ws4['B9'] = "Columnas:"
    ws4['C9'] = "gl_num = k-1 ="
    ws4['D9'] = "=ANOVA!D16"
    ws4['E9'] = "gl_den ="
    ws4['F9'] = "=ANOVA!D17"
    
    ws4['B11'] = "VALORES F₀ CALCULADOS:"
    ws4['B11'].font = section_font
    
    ws4['B12'] = "Tratamientos:"
    ws4['C12'] = "=ANOVA!F35"
    
    ws4['B13'] = "Renglones:"
    ws4['C13'] = "=ANOVA!F36"
    
    ws4['B14'] = "Columnas:"
    ws4['C14'] = "=ANOVA!F37"
    
    ws4.column_dimensions['B'].width = 25
    ws4.column_dimensions['C'].width = 20
    ws4.column_dimensions['D'].width = 15
    ws4.column_dimensions['E'].width = 12
    ws4.column_dimensions['F'].width = 12
    
    return wb

def main():
    if len(sys.argv) < 3:
        print(json.dumps({"error": "Usage: python generate_excel.py <output_path> <json_data>"}))
        sys.exit(1)
    
    output_path = sys.argv[1]
    json_data = sys.argv[2]
    
    try:
        data = json.loads(json_data)
        wb = create_latin_square_excel(data)
        wb.save(output_path)
        print(json.dumps({"success": True, "path": output_path}))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)

if __name__ == "__main__":
    main()
