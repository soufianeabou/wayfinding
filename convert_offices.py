import pandas as pd
import json
import openpyxl
from openpyxl import load_workbook
from collections import OrderedDict

def is_category_row(row, headers):
    """Check if a row is a category header (bold, all caps, other columns empty)"""
    if not row or len(row) == 0:
        return False
    
    name_cell = row[0] if len(row) > 0 else None
    
    if not name_cell or not name_cell.value:
        return False
    
    name_value = str(name_cell.value).strip()
    
    # Check if it's bold
    is_bold = name_cell.font and name_cell.font.bold
    
    # Check if other columns are empty (category rows typically have only name)
    other_columns_empty = True
    for i in range(1, min(len(row), len(headers))):
        if row[i] and row[i].value:
            other_columns_empty = False
            break
    
    # Category rows are usually all caps or mostly caps
    is_mostly_caps = name_value.isupper() or (len(name_value) > 5 and sum(1 for c in name_value if c.isupper()) > len(name_value) * 0.7)
    
    # Must be bold and have meaningful text
    return is_bold and len(name_value) > 3 and (is_mostly_caps or other_columns_empty)

def convert_to_json(file_path, output_path):
    """Convert Excel to JSON"""
    wb = load_workbook(file_path, data_only=True)
    result = OrderedDict()
    
    # Standard headers (used for both tables)
    standard_headers = ['NAME', 'EXT', 'DESIGNATION', 'BUILDING', 'OFFICE', 'Email']
    
    # Process both Table 1 and Table 2
    for sheet_name in wb.sheetnames:
        if 'table' in sheet_name.lower():
            ws = wb[sheet_name]
            
            # Find header row (row with "NAME", "EXT", etc.)
            headers = []
            header_row = None
            
            for row_idx, row in enumerate(ws.iter_rows(min_row=1, max_row=15), 1):
                row_values = [str(cell.value).strip().upper() if cell.value else "" for cell in row[:6]]
                # Look for header row with NAME, EXT, DESIGNATION, BUILDING, OFFICE
                if "NAME" in row_values and "EXT" in row_values and "DESIGNATION" in row_values:
                    headers = [str(cell.value).strip() if cell.value else "" for cell in row[:6]]
                    header_row = row_idx
                    break
            
            # If no header row found (like Table 2), use standard headers and start from row 1
            if not headers or not header_row:
                print(f"Note: No header row found in {sheet_name}, using standard headers")
                headers = standard_headers
                header_row = 0  # Start from first row
            
            print(f"\nProcessing {sheet_name}...")
            print(f"Headers: {headers}")
            
            # Read data
            current_category = None
            start_row = header_row + 1 if header_row > 0 else 1
            
            for row_idx, row in enumerate(ws.iter_rows(min_row=start_row), start_row):
                # Check if this is a category row
                if is_category_row(row, headers):
                    category_name = str(row[0].value).strip()
                    if category_name:
                        current_category = category_name
                        if current_category not in result:
                            result[current_category] = []
                        print(f"  Found category: {current_category}")
                else:
                    # This is a data row
                    if current_category:
                        row_data = {}
                        for col_idx, cell in enumerate(row[:len(headers)]):
                            if col_idx < len(headers):
                                header = headers[col_idx]
                                value = cell.value
                                if value is not None:
                                    # Clean the value
                                    if isinstance(value, (int, float)):
                                        row_data[header] = str(int(value)) if isinstance(value, float) and value.is_integer() else str(value)
                                    else:
                                        row_data[header] = str(value).strip()
                                
                        # Only add if row has meaningful data (at least name)
                        if row_data and row_data.get(headers[0]):  # Has a name
                            result[current_category].append(row_data)
    
    # Convert to list of lists format as requested
    json_output = []
    for category, items in result.items():
        json_output.append({
            "category": category,
            "items": items
        })
    
    # Write to JSON file
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(json_output, f, indent=2, ensure_ascii=False)
    
    print(f"\n{'='*50}")
    print(f"Successfully converted {file_path} to {output_path}")
    print(f"Found {len(json_output)} categories")
    total_items = 0
    for cat in json_output:
        item_count = len(cat['items'])
        total_items += item_count
        print(f"  - {cat['category']}: {item_count} items")
    print(f"Total items: {total_items}")
    
    return json_output

if __name__ == "__main__":
    input_file = "Offices.xlsx"
    output_file = "constants/offices.json"
    
    convert_to_json(input_file, output_file)
