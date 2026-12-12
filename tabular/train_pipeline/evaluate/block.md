---
mdblocks: 1
kind: leaf
execution: io
retries: 2
ports:
  in:
    features: Table
    model: Bytes
  out:
    metrics: Json
params:
  holdout_every:
    dtype: int
    default: 10
  tracking_uri:
    dtype: string
    from_env: MLFLOW_TRACKING_URI
env:
  requires_python: ">=3.11"
  python:
    - "scikit-learn>=1.4"
    - "pandas>=2"
    - "pyarrow>=16"
    - "joblib>=1.3"
code:
  lang: python
  entry: evaluate.py
secrets:
  - MLFLOW_TRACKING_TOKEN
---

# evaluate

Deserializes the trained model, predicts on the **held-out** rows — every `holdout_every`-th row, reproduced from the same config value `train` fitted around — and computes accuracy, precision, recall, F1 and AUC. Returns them as a `Json` object.

Precision and recall are the metrics that carry information here. 3.4% of workpieces fail, so a model that never predicts a failure scores 0.966 accuracy and is worthless; the positive class is what the numbers have to be read on.

This block is declared `execution: io` because it writes a metrics record to an external experiment tracker (e.g. MLflow). That side-effect means it is **never cached** — re-running the pipeline always re-evaluates and re-logs, ensuring the tracker reflects the actual run.

It is also where the line between a param and a secret is visible in one file. `tracking_uri` reads `MLFLOW_TRACKING_URI` through `from_env`: the resolved **value** is hashed into the cache key and recorded in `run_started`, so pointing the tracker somewhere else re-runs what depends on it. `MLFLOW_TRACKING_TOKEN` is a secret and is neither hashed nor recorded. One lookup chain, two treatments — and naming the same variable in both is `L313`.

Because it is an `io` block, its output is **content-addressed after execution** rather than given a derived cache key: the runner writes the metrics as a store object keyed by their bytes, and no result entry is recorded. That is what keeps the downstream `report` block honest — see its prose for the other half.

The tracker credential is a **declared secret**: `MLFLOW_TRACKING_TOKEN` is injected as an environment variable at run time — resolved from the OS environment, a gitignored `.mdblocks/local/secrets.env`, or the platform config service — and never appears in wiring, presets, run events, or the cache key.

The `retries: 2` field means `mdb run` will retry this block up to 2 times on transient failure (e.g. network error writing to the tracker) before surfacing the error to the user.
