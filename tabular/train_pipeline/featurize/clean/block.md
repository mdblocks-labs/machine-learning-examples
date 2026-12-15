---
mdblocks: 1
kind: leaf
execution: transform
ports:
  in:
    raw: Table
  out:
    rows: Table
params:
  chunk_rows:
    dtype: int
    default: 10000
  scheme:
    dtype: string
    default: "onehot"
code:
  lang: python
  entry: clean.py
---

# clean

Drops physically impossible rows — a spindle at rest, a negative torque: instrument faults rather than observations — and then removes duplicates. Passes the `scheme` param through to inform downstream blocks of the encoding strategy, but does not itself perform encoding.

Rows where every column is identical are collapsed to the first occurrence. Deduplication is global, so it runs on the assembled table; the row-local filtering above it runs **a batch at a time**, which is what `chunk_rows` is for.

On the committed sample both filters are no-ops — the published log has no duplicate and no impossible row — so this block emits exactly the bytes `ingest` produced, and the content-addressed store holds **one** object for the two ports. Defensive is the point: the filter is about the extract that will not be this clean.

`chunk_rows` is a **param, not a port**: it is never produced by another block and is fixed for the whole run. This block's own `default` of `10000` is the last layer consulted, so it is what runs only when no ancestor and no preset answer — and `featurize` does answer, with `20000`.

It is also the demonstration that a param can change **how** work is done without changing **what** it computes: `chunk_rows` bounds how many rows are in pandas at once and the output bytes are identical whatever it is set to. Edit it and this block re-runs (`params_changed` — the value is in its cache key), while everything downstream stays warm, because the bytes it produced did not move.
