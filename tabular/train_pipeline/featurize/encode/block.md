---
mdblocks: 1
kind: leaf
execution: transform
ports:
  in:
    raw: Table
  out:
    table: Table
params:
  scheme:
    dtype: string
    default: "onehot"
code:
  lang: python
  entry: encode.py
---

# encode

Encodes the categorical columns of the cleaned table so downstream training sees a fully numeric feature matrix. In this dataset that is `type`, the machine's L/M/H product quality variant. The `scheme` param selects the strategy:

- `onehot` — expands each categorical column into N binary indicator columns
- `ordinal` — maps categories to integer codes in lexicographic order

The label is lifted out first and put back on the end. Encoding it would be a bug, and `onehot`'s deterministic (sorted) column ordering would otherwise move it quietly into the middle of the feature matrix — where `train`'s "the label is the last column" convention would pick up a feature instead.

Being a `transform`, this block is content-addressed: the same cleaned table + the same `scheme` + the same locked environment always produce the same encoded table, so `mdb run` caches the result and skips re-execution on unchanged inputs.

The output port is named `table` (not `out`) to reflect that this block always returns a full Arrow Table, making the type explicit at the wiring boundary.
