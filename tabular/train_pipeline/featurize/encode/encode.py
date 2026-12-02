"""
encode.py — mdblocks leaf block (Python)

The mdblocks Python harness deserializes Arrow IPC inputs from the task
manifest, calls `run(**inputs, **params)`, type-checks the returned values
against the declared out-ports, and serializes Arrow IPC back out.
"""
import pyarrow as pa


def run(raw, scheme="onehot"):
    """
    Args:
        raw:    pa.Table — the `raw` in-port (cleaned rows, label last)
        scheme: str      — the `scheme` Param port: "onehot" | "ordinal"

    Returns:
        {"table": pa.Table} — the `table` out-port, fully numeric, label last
    """
    import pandas as pd
    df = raw.to_pandas()

    # The label rides through untouched and goes back on the end. Encoding it
    # would be a bug, and sorting the columns without lifting it out first
    # would quietly move it into the middle of the feature matrix.
    label = df.columns[-1]
    y = df[label]
    features = df.drop(columns=[label])

    # Categorical columns = string columns: `object` in pandas 2, `str` in
    # pandas 3. In this dataset that is `type`, the L/M/H product quality variant.
    cat_cols = [c for c in features.columns if pd.api.types.is_string_dtype(features[c])]

    if scheme == "ordinal":
        # Map each category to an integer code in lexicographic order.
        for c in cat_cols:
            cats = sorted(features[c].dropna().unique())
            codes = {v: i for i, v in enumerate(cats)}
            features[c] = features[c].map(codes).astype("int64")
    else:
        # onehot — expand each categorical column into N binary columns,
        # with deterministic (sorted) column ordering.
        features = pd.get_dummies(features, columns=cat_cols, dtype="int64")
        features = features.reindex(sorted(features.columns), axis=1)

    features[label] = y
    table = pa.Table.from_pandas(features, preserve_index=False)
    return {"table": table}
