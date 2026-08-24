import pytest
import io
import pandas as pd
from app.core.processor import process_csv_file

def test_process_csv_file():
    # Create a mock CSV in memory
    csv_content = b"col1,col2,col3\n1,A,3.14\n2,B,1.59\n3,C,2.65"
    file_obj = io.BytesIO(csv_content)
    
    result = process_csv_file(file_obj, "test.csv")
    
    assert result["filename"] == "test.csv"
    assert result["row_count"] == 3
    assert result["column_count"] == 3
    assert "col1" in result["numeric_columns"]
    assert "col3" in result["numeric_columns"]
    assert "col2" in result["text_columns"]
    
    # Check numeric summary
    assert result["numeric_summary"]["col1"]["sum"] == 6.0
    assert result["numeric_summary"]["col1"]["max"] == 3.0
    
    # Check categorical summary
    assert result["categorical_summary"]["col2"]["A"] == 1

def test_process_empty_csv():
    file_obj = io.BytesIO(b"")
    with pytest.raises(Exception):
        process_csv_file(file_obj, "empty.csv")
