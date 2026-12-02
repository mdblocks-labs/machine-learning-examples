---
mdblocks: 1
kind: composite
ports:
  in:
    raw: Table
  out:
    model: Bytes
    metrics: Json
    dashboard: Bytes
params:
  chunk_rows:
    dtype: int
    default: 50000
  holdout_every:
    dtype: int
    default: 5
  scheme:
    dtype: string
    default: "onehot"
card:
  usage:
    - workflow
  field: Machine learning / Tabular / Classification
---

# train_pipeline

**Predicting milling-machine failure from sensor readings.** Ingests the [AI4I 2020 predictive maintenance log](data/README.md) — 10,000 workpieces, five sensor readings each, 339 of them ending in a failure — [featurizes](featurize) it, fits a gradient-boosted classifier, and scores it on rows the model never saw. The `scheme` param controls the encoding strategy used during featurization. A final `report` block renders the metrics as an HTML dashboard. To see what any of it produced, run `mdb site show train_pipeline` in `tabular/` — every endpoint with its provenance and its recorded value — or open the page in `site/`, which draws the two the pipeline is usually read for.

`holdout_every` is declared here and answered here: `train` and `evaluate` must split the same table the same way or the metrics are meaningless, and the value does not *flow* from one to the other — it is *set*, once, above both. Each leaf declares its own `default: 10`; this declaration is the nearest ancestor, so both run at `5`. Run `mdb params` to see which layer answered.

```mdb-wire
import evaluate
import featurize
import ingest
import report
import train

@in.raw -> ingest.raw

ingest.data -> featurize.raw
featurize.features -> train.features
featurize.features -> evaluate.features : "shared features"
train.model -> evaluate.model
evaluate.metrics -> report.metrics

train.model -> @out.model
evaluate.metrics -> @out.metrics
report.dashboard -> @out.dashboard
```

```mdb-card overview
Ingest → featurize → train/evaluate → report. `@in.raw` is **bound to
[data/ai4i2020.csv](data/ai4i2020.csv)** by [presets/dev.yaml](presets/dev.yaml):
the CSV as published, BOM and all.
[presets/prod.yaml](presets/prod.yaml) is the same graph against the
production extract: a **binding and config diff, never a semantic one**.
```

```mdb-card architecture
![system sketch](docs/architecture.svg)
```
