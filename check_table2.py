import openpyxl
from openpyxl import load_workbook

file_path = "Offices.xlsx"
wb = load_workbook(file_path, data_only=True)

ws = wb['Table 2']

print("Table 2 - First 15 rows:")
for row_idx, row in enumerate(ws.iter_rows(min_row=1, max_row=15), 1):
    row_values = []
    for cell in row[:6]:
        value = cell.value
        is_bold = cell.font and cell.font.bold
        display = str(value) if value else ""
        if is_bold:
            display += " [BOLD]"
        row_values.append(display)
    if any(v.strip() for v in row_values if v):
        print(f"Row {row_idx}: {row_values}")

