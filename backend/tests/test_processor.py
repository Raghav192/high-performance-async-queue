from pathlib import Path

import pytest

from app.core.processor import process_csv_file


def test_process_csv_file_returns_summary() -> None:
    fixture = Path(__file__).parent / "fixtures" / "sample.csv"

    result = process_csv_file(fixture)

    assert result["filename"] == "sample.csv"
    assert result["row_count"] == 4
    assert result["column_count"] == 4
    assert result["numeric_columns"] == ["id", "amount"]
    assert result["numeric_summary"]["amount"]["sum"] == pytest.approx(440.75)
    assert result["categorical_summary"]["category"]["Alpha"] == 2


def test_process_csv_file_raises_for_missing_file() -> None:
    with pytest.raises(FileNotFoundError):
        process_csv_file("does-not-exist.csv")
