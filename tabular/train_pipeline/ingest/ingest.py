"""
ingest.py — mdblocks leaf block (Python)

The mdblocks Python harness deserializes Arrow IPC inputs from the task
manifest, calls `run(**inputs, **params)`, type-checks the returned values
against the declared out-ports, and serializes Arrow IPC back out.
"""
import re

import pyarrow as pa

#: Row identifiers. Nothing about a workpiece's number predicts its failure,
#: and `Product ID` embeds the `Type` letter, so keeping them would leak.
IDENTIFIERS = ["udi", "product_id"]

#: The five failure *modes*. `machine_failure` is (almost exactly) their
#: logical OR, so a model trained on them scores near-perfectly and has
#: learned nothing — they are the label, relabelled. See ../data/README.md.
LEAKAGE = ["twf", "hdf", "pwf", "osf", "rnf"]

#: The convention every downstream block reads: the label is the last column.
LABEL = "machine_failure"


def normalize(name):
    """`Air temperature [K]` -> `air_temperature_k`; a BOM is not alnum, so it goes too."""
    return re.sub(r"[^0-9a-z]+", "_", name.strip().lower()).strip("_")


def run(raw):
    """
    Args:
        raw: pa.Table — the `raw` in-port

    Returns:
        {"data": pa.Table}
    """
    # --- Block logic ---
    import pandas as pd
    df = raw.to_pandas()

    # The published CSV carries a UTF-8 BOM on its first header cell and
    # spells units in brackets. Both are the file's business, not the
    # model's.
    df.columns = [normalize(c) for c in df.columns]

    df = df.drop(columns=IDENTIFIERS + LEAKAGE, errors="ignore")

    # A row with no label teaches nothing, and a row missing a sensor
    # reading is an instrument fault rather than an observation.
    df = df.dropna()

    # Label last (the pipeline's one structural convention).
    df = df[[c for c in df.columns if c != LABEL] + [LABEL]]
    df[LABEL] = df[LABEL].astype("int64")

    data = pa.Table.from_pandas(df, preserve_index=False)
    # -------------------

    return {"data": data}
