"""
train.py — mdblocks leaf block (Python)

Declares `resources: gpu: true` — a hardware need, not a place. The runner
is chosen at run time (`mdb run --on <runner>`); `mdb check` warns if this
block is bound to a non-GPU runner.
"""
import io

from mdblocks_harness import log_metric


def holdout_mask(n, every):
    """Every `every`-th row is held out. Positional, so `evaluate` reproduces
    it from the same table and the same param value without a wire."""
    return [i % every == 0 for i in range(n)]


def run(features, holdout_every):
    """
    Args:
        features:      pa.Table — the `features` in-port
        holdout_every: int      — every n-th row is held out (the root sets it)

    Returns:
        {"model": bytes}
    """
    import pandas as pd
    from sklearn.ensemble import HistGradientBoostingClassifier
    from threadpoolctl import threadpool_limits
    import joblib

    df = features.to_pandas()

    # The label is the last column (ingest puts it there, encode keeps it
    # there); everything before it is the numeric feature matrix.
    X = df.iloc[:, :-1].select_dtypes("number")
    y = df.iloc[:, -1]

    # `holdout_every` is declared here and on `evaluate`, and answered once by
    # the pipeline root — one setting reaching two leaves through the block
    # hierarchy rather than through a wire, because it is not a value that
    # flows (decision 108).
    test = pd.Series(holdout_mask(len(df), holdout_every), index=df.index)
    X_train, y_train = X[~test], y[~test]

    # 3.4% of rows are failures. Left alone, the model learns to say "no
    # failure" and is right 96.6% of the time — so the positive class is
    # weighted up by its own scarcity.
    positives = int(y_train.sum())
    negatives = int(len(y_train) - positives)
    pos_weight = negatives / positives if positives else 1.0

    # scikit-learn's histogram boosting bundles its own OpenMP, so the demo
    # needs no system library (xgboost's macOS wheel wants Homebrew's libomp).
    # It trains on CPU; `resources: gpu: true` still declares the need.
    clf = HistGradientBoostingClassifier(
        max_iter=200,
        max_depth=4,
        learning_rate=0.1,
        early_stopping=False,
        class_weight={0: 1.0, 1: pos_weight},
        random_state=42,
    )
    # One OpenMP thread: on a busy machine the default thread team waits on
    # its slowest member, and a 3 s fit took 5 minutes. On a table this
    # small, one thread is as fast as many.
    with threadpool_limits(limits=1, user_api="openmp"):
        clf.fit(X_train, y_train)

    log_metric("train_rows", len(X_train))
    log_metric("train_failures", positives)

    # Serialize to bytes
    buf = io.BytesIO()
    joblib.dump(clf, buf)
    model_bytes = buf.getvalue()

    return {"model": model_bytes}
