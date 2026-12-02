# data/ — the AI4I 2020 Predictive Maintenance Dataset

> **Not an `mdb` dataset**, despite the folder name and the source's title. This
> folder predates the `data/<name>/dataset.md` primitive; `ai4i2020.csv` is a
> plain file bound through a run preset's `in:`. The reserved dataset directory
> is `data/` at the *project* root, which for a workflow in this repository is
> the repository root — not here.

`ai4i2020.csv` is checked in **byte-for-byte as published**, so the file the demo
binds is the file the source distributes — BOM, bracketed unit names and all.
`ingest` deals with the mess, which is what an ingest block is for.

| | |
|---|---|
| Source | UCI Machine Learning Repository, dataset 601 — [AI4I 2020 Predictive Maintenance Dataset](https://archive.ics.uci.edu/dataset/601/ai4i+2020+predictive+maintenance+dataset) |
| Retrieved | 2026-08-14, from `https://archive.ics.uci.edu/static/public/601/ai4i+2020+predictive+maintenance+dataset.zip` |
| License | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Citation | Matzka, S. (2020). *Explainable Artificial Intelligence for Predictive Maintenance Applications.* Third International Conference on Artificial Intelligence for Industries (AI4I 2020). |
| Size | 522,048 bytes · 10,000 rows · 14 columns |
| SHA-256 | `dc6630cd9b1f0f853922fad78a1b6436570d3f1ec863f1dd5c4340ac56bc8a8e` |

## What it is

A synthetic-but-realistic milling-machine log, built to reflect real predictive
maintenance data. Each row is one workpiece: the machine's product quality
variant (`Type`: L/M/H), five sensor readings taken while it was worked, and
whether the machine failed.

| Column | Meaning |
|---|---|
| `UDI`, `Product ID` | row identifiers |
| `Type` | product quality variant — **L** (60%), **M** (30%), **H** (10%) |
| `Air temperature [K]`, `Process temperature [K]` | ambient and process temperature |
| `Rotational speed [rpm]`, `Torque [Nm]` | spindle speed and torque |
| `Tool wear [min]` | minutes of wear on the tool used |
| `Machine failure` | **the label** — 339 of 10,000 rows (3.39%) |
| `TWF`, `HDF`, `PWF`, `OSF`, `RNF` | the five failure *modes* |

## The trap, and why `ingest` drops five columns

`Machine failure` is (almost exactly) the logical OR of `TWF`, `HDF`, `PWF`,
`OSF` and `RNF`. Train on those five and the model scores near-perfectly while
having learned nothing: they are not observations available before a failure,
they are the failure, relabelled. `ingest` drops them along with the two
identifier columns, which is why the metrics `evaluate` reports are worth
reading.
