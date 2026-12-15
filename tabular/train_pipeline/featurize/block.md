---
mdblocks: 1
kind: composite
ports:
  in:
    raw: Table
  out:
    features: Table
params:
  chunk_rows:
    dtype: int
    default: 20000
  scheme:
    dtype: string
env:
  group: featurize
  requires_python: ">=3.11"
  python:
    - "pandas>=2"
    - "pyarrow>=16"
---

# featurize

Cleans raw rows then encodes categorical columns. The `scheme` param, declared here and on `encode`, selects between `onehot` and `ordinal` encoding strategies.

This **composite** declares the whole shared environment: `env.group` gathers `clean` and `encode`, which declare nothing at all, and `env.python` / `env.requires_python` say what that environment contains. The union is locked once into `.envs/featurize.lock` — one environment for the subtree, and one file to read to know what is in it. A leaf may still add a requirement of its own, which unions on top; a leaf that needed isolation back would say `env.group: isolated`. Groups do not cascade: a nested composite naming a *different* group would start a fresh union rather than inheriting this one.

`chunk_rows` is the middle of three declarations of one key — the pipeline root says `50000`, this block says `20000`, `clean` says `10000` — and resolution takes the **nearest** ancestor that answers (`block-md.md` §3.1 layer 3), so `clean` runs at `20000`. Run `mdb params` to see that, per block, with the layer that supplied it.

```mdb-wire
import clean
import encode

@in.raw -> clean.raw

clean.rows -> encode.raw : "deduped rows"
encode.table -> @out.features
```

```mdb-card scheme-note
`scheme` fans out from the boundary Param — an unwired Param falls back
to its default (`onehot`).
```
