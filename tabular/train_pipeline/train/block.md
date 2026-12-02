---
mdblocks: 1
kind: leaf
execution: transform
resources:
  gpu: true
ports:
  in:
    features: Table
  out:
    model: Bytes
params:
  holdout_every:
    dtype: int
    default: 10
env:
  requires_python: ">=3.11"
  python:
    - "scikit-learn>=1.4"
    - "pandas>=2"
    - "pyarrow>=16"
    - "joblib>=1.3"
code:
  lang: python
  entry: train.py
---

# train

Fits a gradient-boosted classifier (scikit-learn's `HistGradientBoostingClassifier`) on the feature table and serializes the trained model to `Bytes` using `joblib`. The serialized model is the canonical wire value passed to `evaluate` and emitted as the pipeline's output.

Two things make the fit honest rather than decorative. It trains on a **subset**: every `holdout_every`-th row is left out positionally, so `evaluate` has rows the model never saw — the same rule, from the same config value, applied to the same table, which is why no wire carries the split. And failures are **3.4% of the data**, so the positive class is weighted up by its own scarcity (`class_weight`); without that the model learns to predict "no failure" and is right 96.6% of the time.

`resources: gpu: true` declares a hardware **need, not a place**: the runner is bound only at run time (`mdb run --on <runner>`, default `local`), and `mdb check` warns when this block is bound to a non-GPU runner. This demo's classifier trains on CPU, so it runs on any runner; the declaration shows how a block states the need and how `mdb check` holds a binding to it. The same text runs locally and on a cloud runner with zero diff.

Being a `transform`, this block is content-addressed: the same feature table + the same locked environment always produces the same model bytes, so `mdb run` will cache the result.

**Note:** non-deterministic training (e.g. random seeds not fixed) would violate the `transform` contract. If you need stochastic training, declare this block `execution: io` instead — an unseeded run reads entropy, which is state outside its ports.
