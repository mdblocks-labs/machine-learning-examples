"""
clean.py — mdblocks leaf block (Python)
"""
import pyarrow as pa

#: Physical impossibilities. A spindle at rest and a negative torque are
#: instrument faults, not observations of a machine that did not fail.
MIN_RPM = 1
MIN_TORQUE = 0.0


def run(raw, scheme, chunk_rows):
    """
    Args:
        raw:        pa.Table — the `raw` in-port
        scheme:     str      — the `scheme` param (unused here)
        chunk_rows: int      — how many rows are in pandas at once

    Returns:
        {"rows": pa.Table}
    """
    import pandas as pd

    # `chunk_rows` bounds how many rows are in pandas at once. It changes how
    # the work is done, never what it computes — which is why editing it
    # re-runs this block and leaves everything downstream warm.

    kept = [
        plausible(batch.to_pandas())
        for batch in raw.to_batches(max_chunksize=chunk_rows)
    ]
    df = pd.concat(kept, ignore_index=True) if kept else raw.to_pandas()

    # Duplicates are global, so this one runs on the assembled frame.
    df = df.drop_duplicates()

    return {"rows": pa.Table.from_pandas(df, preserve_index=False)}


def plausible(df):
    """Row-local filtering — the part that is safe to do a batch at a time."""
    return df[(df["rotational_speed_rpm"] >= MIN_RPM) & (df["torque_nm"] >= MIN_TORQUE)]
