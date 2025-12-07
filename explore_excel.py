import pandas as pd
import openpyxl
from openpyxl import load_workbook

file_path = "Offices.xlsx"
wb = load_workbook(file_path, data_only=True)

print("Sheet names:", wb.sheetnames)
print("\n" + "="*50 + "\n")

for sheet_name in wb.sheetnames:
    print(f"\n{'='*50}")
    print(f"Sheet: {sheet_name}")
    print(f"{'='*50}")
    
    ws = wb[sheet_name]
    
    # Print first 20 rows to understand structure
    print("\nFirst 20 rows:")
    for row_idx, row in enumerate(ws.iter_rows(min_row=1, max_row=20), 1):
        row_values = []
        for cell in row:
            value = cell.value
            # Check formatting
            is_bold = cell.font and cell.font.bold
            fill_color = None
            if cell.fill and cell.fill.start_color:
                if hasattr(cell.fill.start_color, 'rgb') and cell.fill.start_color.rgb:
                    fill_color = cell.fill.start_color.rgb
            
            display_value = str(value) if value is not None else ""
            if is_bold:
                display_value += " [BOLD]"
            if fill_color:
                display_value += f" [COLOR:{fill_color}]"
            
            row_values.append(display_value)
        
        if any(v.strip() for v in row_values if v):
            print(f"Row {row_idx}: {row_values[:6]}")  # First 6 columns

