# Example mdBlocks workflows for machine learning

Each example is one workflow you can run, read and copy, in its domain's folder.

| Example | Domain / Application | What it does |
|---|---|---|
| [Document search](text/document-search/) | Text / Search | Splits PDFs, Word files, web pages, Markdown and text into chunks under their headings, embeds each chunk with all-MiniLM-L6-v2 on your machine, and finds the five chunks closest to a question. |
| [Machine failure](tabular/train_pipeline/) | Tabular / Classification | Trains a gradient-boosted classifier that predicts milling-machine failure from the AI4I 2020 sensor readings, scores it on rows it never saw, and writes the scores as an HTML page. |

## Try one

You need [mdBlocks](https://mdblocks.com) and [uv](https://docs.astral.sh/uv/). From the
repository root:

```sh
uv run text/document-search/samples/generate.py
mdb run text/document-search --preset text/document-search/presets/samples.yaml
```

The generator writes invented sample documents. The first run downloads the model, about 90 MB, once.

Machine failure's `evaluate` logs to an experiment tracker; a local folder and any token will do:

```sh
cd tabular
export MLFLOW_TRACKING_URI=file://$PWD/mlruns MLFLOW_TRACKING_TOKEN=local
mdb run train_pipeline --preset train_pipeline/presets/dev.yaml
```

Each workflow's `block.md` explains what it does, what it promises and how to use your own files.

## Licence

MIT. See [LICENSE](LICENSE). The AI4I 2020 dataset in `tabular/train_pipeline/data/` is
CC BY 4.0; its [README](tabular/train_pipeline/data/README.md) gives the source and citation.
