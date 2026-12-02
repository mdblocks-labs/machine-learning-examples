---
mdblocks: 1
title: Failure model — held-out results
reads:
  - evaluate.metrics
  - ingest.data
  - report.dashboard
---

# Failure model — held-out results

The question this page answers: **did the model find the failures?** Accuracy
alone reads ~0.97 for a model that predicts "no failure" every time, so recall
and precision on the positive class lead, and the holdout's size is beside them
because 339 failures in 10,000 rows is what makes those numbers fragile.

The diagram and the run history are the viewer's, one link away (`mdb/`).
