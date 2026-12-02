---
mdblocks: 1
kind: leaf
execution: transform
ports:
  in:
    raw: Table
  out:
    data: Table
env:
  requires_python: ">=3.11"
  python:
    - "pandas>=2"
    - "pyarrow>=16"
code:
  lang: python
  entry: ingest.py
---

# ingest

Reads the raw input Table and makes it modellable. Normalizes column names to snake_case (the published CSV carries a UTF-8 BOM on its first header cell and spells units in brackets — `Air temperature [K]` becomes `air_temperature_k`), drops rows with a missing value, and puts the label last, which is the one structural convention every block downstream reads.

It also **drops seven columns**, and that is the block's real work. `UDI` and `Product ID` identify the row rather than describe it. `TWF`, `HDF`, `PWF`, `OSF` and `RNF` are the five failure *modes* whose logical OR is (almost exactly) the label: train on them and the model scores near-perfectly having learned nothing, because they are not observations available before a failure — they are the failure, relabelled. See [../data/README.md](../data/README.md).

Since this block is a `transform`, it is pure and content-addressed: running it twice on the same input produces the same output, so `mdb run` will cache the result and skip re-execution on subsequent runs.
