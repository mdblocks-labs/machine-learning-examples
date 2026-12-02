"""
evaluate.py — mdblocks leaf block (Python)

Declared execution: io — runs every time, never cached.
The declared secret MLFLOW_TRACKING_TOKEN is injected as an env var by the
runner (decision 12); it never appears in wiring, events, or the cache key.
"""
import io


def holdout_mask(n, every):
    """The same rule `train.py` fits *around*. Same table, same param value,
    so the rows this block scores are exactly the ones the model never saw."""
    return [i % every == 0 for i in range(n)]


def run(features, model, holdout_every, tracking_uri):
    """
    Args:
        features:      pa.Table — the `features` in-port
        model:         bytes    — the `model` in-port
        holdout_every: int      — every n-th row is scored (the root sets it)
        tracking_uri:  str      — where the metrics would be logged

    Returns:
        {"metrics": dict}  — serialized as Json wire type
    """
    import pandas as pd
    from sklearn.metrics import (
        accuracy_score,
        f1_score,
        precision_score,
        recall_score,
        roc_auc_score,
    )
    from threadpoolctl import threadpool_limits
    import joblib

    df = features.to_pandas()
    # Mirror train.py's convention exactly: the label is the last column and
    # the features are the numeric columns before it — the two blocks must
    # agree on the matrix or the model scores garbage.
    X = df.iloc[:, :-1].select_dtypes("number")
    y = df.iloc[:, -1]

    test = pd.Series(holdout_mask(len(df), holdout_every), index=df.index)
    X_test, y_true = X[test], y[test]

    clf = joblib.load(io.BytesIO(model))
    # One OpenMP thread, as in `train.py`.
    with threadpool_limits(limits=1, user_api="openmp"):
        y_pred = clf.predict(X_test)
        y_prob = clf.predict_proba(X_test)

    # Accuracy alone would read ~0.97 for a model that predicted "no failure"
    # every time, so precision/recall/F1 on the positive class are the numbers
    # that mean something here, and AUC is the threshold-free summary.
    metrics = {
        "accuracy": float(accuracy_score(y_true, y_pred)),
        "precision": float(precision_score(y_true, y_pred, zero_division=0)),
        "recall": float(recall_score(y_true, y_pred, zero_division=0)),
        "f1": float(f1_score(y_true, y_pred, zero_division=0)),
    }
    if y_prob.shape[1] == 2:
        metrics["auc"] = float(roc_auc_score(y_true, y_prob[:, 1]))
    metrics["holdout_rows"] = int(len(y_true))
    metrics["holdout_failures"] = int(y_true.sum())

    # Side effect: log to experiment tracker — this is why execution: io
    # token = os.environ["MLFLOW_TRACKING_TOKEN"]  # runner-injected secret
    # mlflow.log_metrics(metrics)  # to the configured tracker

    return {"metrics": metrics}
