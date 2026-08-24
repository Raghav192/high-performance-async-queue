from pathlib import Path

import pytest

from app.core.processor import process_csv_file


import io

def test_process_csv_file_returns_summary() -> None:
    fixture = Path(__file__).parent / "fixtures" / "sample.csv"
    with fixture.open("rb") as f:
        file_obj = io.BytesIO(f.read())
        
    result = process_csv_file(file_obj, "sample.csv")

    assert result["filename"] == "sample.csv"
    assert result["row_count"] == 4
    assert result["column_count"] == 4
    assert result["numeric_columns"] == ["id", "amount"]
    assert result["numeric_summary"]["amount"]["sum"] == pytest.approx(440.75)
    assert result["categorical_summary"]["category"]["Alpha"] == 2


def test_process_csv_file_raises_for_missing_file() -> None:
    import pandas as pd
    file_obj = io.BytesIO(b"")
    with pytest.raises(pd.errors.EmptyDataError):
        process_csv_file(file_obj, "empty.csv")
