from __future__ import annotations
from typing import Any
import pandas as pd
import io
import math

def _sanitize_nan(obj: Any) -> Any:
    if isinstance(obj, dict):
        return {k: _sanitize_nan(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [_sanitize_nan(v) for v in obj]
    elif isinstance(obj, float) and math.isnan(obj):
        return None
    return obj

def process_csv_file(file_obj: io.BytesIO, filename: str) -> dict[str, Any]:
    try:
        frame = pd.read_csv(file_obj, encoding="utf-8")
    except UnicodeDecodeError:
        file_obj.seek(0)
        frame = pd.read_csv(file_obj, encoding="latin1")
        
    if frame.empty:
        raise ValueError("CSV file is empty.")

    numeric_columns = frame.select_dtypes(include="number").columns.tolist()
    text_columns = frame.select_dtypes(exclude="number").columns.tolist()

    numeric_summary = {
        column: {
            "sum": float(frame[column].sum()),
            "mean": float(frame[column].mean()),
            "min": float(frame[column].min()),
            "max": float(frame[column].max()),
        }
        for column in numeric_columns
    }

    categorical_summary = {
        column: frame[column].astype(str).value_counts(dropna=False).head(10).to_dict()
        for column in text_columns
    }

    missing_values = frame.isna().sum().to_dict()

    result = {
        "filename": filename,
        "row_count": int(frame.shape[0]),
        "column_count": int(frame.shape[1]),
        "columns": frame.columns.tolist(),
        "numeric_columns": numeric_columns,
        "text_columns": text_columns,
        "numeric_summary": numeric_summary,
        "categorical_summary": categorical_summary,
        "missing_values": missing_values,
        "sample_rows": frame.head(5).to_dict(orient="records"),
    }
    
    return _sanitize_nan(result)
