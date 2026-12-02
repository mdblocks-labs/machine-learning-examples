RATES = ("accuracy", "precision", "recall", "f1", "auc")


def run(metrics):
    # metrics arrives as a parsed Json value (dict)
    rows = "".join(
        f"<tr><td>{k}</td><td>{v:.3f}</td></tr>"
        for k, v in metrics.items()
        if k in RATES
    )
    counts = "".join(
        f"<tr><td>{k.replace('_', ' ')}</td><td>{v}</td></tr>"
        for k, v in metrics.items()
        if k not in RATES
    )
    bars = "".join(
        f'<div class="bar" style="width:{v * 100:.0f}%">{k} {v:.2f}</div>'
        for k, v in metrics.items()
        if k in RATES
    )
    html = f"""<!doctype html><meta charset="utf-8">
<style>
  body {{ font: 13px sans-serif; background: #0f1320; color: #e2e8f0; }}
  td {{ padding: 2px 10px 2px 0; }}
  .bar {{ background: #3b82f6; color: #fff; margin: 4px 0; padding: 2px 6px;
          border-radius: 3px; white-space: nowrap; }}
  .muted {{ color: #94a3b8; }}
</style>
<h3>train_pipeline — machine failure, held-out rows</h3>
<table>{rows}</table>
{bars}
<table class="muted">{counts}</table>"""
    return {"dashboard": html.encode()}
