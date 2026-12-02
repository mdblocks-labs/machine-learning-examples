---
mdblocks: 1
kind: leaf
execution: transform
ports:
  in:
    metrics: Json
  out:
    dashboard: Bytes
env:
  requires_python: ">=3.11"
code:
  lang: python
  entry: report.py
---

# report

Renders the evaluation metrics as a small self-contained HTML dashboard, emitted as `Bytes`. Pure `transform`: the same metrics always produce the same bytes, so the dashboard is content-addressed and cached like any other output.

This block sits directly downstream of an `io` block (`evaluate`), so its cache key needs care. Its cache key includes the *content address* of the metrics object, not a key derived from `evaluate`'s code and inputs — those never change between runs, so a derived key would make this block cache-hit forever and serve a stale dashboard. Concretely: re-run the pipeline and this block recomputes **iff** the metrics actually changed.

It also declares no `deps` at all, and still gets a lockfile: an environment is an interpreter plus the harness plus whatever the block declares, and `report.py` needs nothing beyond the standard library.

The parent pipeline's page draws this block's `dashboard` port with `data-renderer="html"` — `auto` reads a `Bytes` port as an image, and this one is a page (`specs/site.md` §4.2.2).
