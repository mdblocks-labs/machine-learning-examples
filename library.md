---
mdblocks: 1
name: Machine learning examples
description: A search index over a folder of documents, and a classifier that predicts machine failure from sensor readings, built and run on your own machine.
license: MIT
field: Machine learning / Text / Search
---

# Machine learning examples

Each example is one workflow you can run, read and copy, in its domain's folder.

| Example | Domain / Application | What it does |
|---|---|---|
| [Document search](text/document-search/) | Text / Search | Splits PDFs, Word files, web pages, Markdown and text into chunks under their headings, embeds each chunk with all-MiniLM-L6-v2 on your machine, and finds the five chunks closest to a question. |
| [Machine failure](tabular/train_pipeline/) | Tabular / Classification | Trains a gradient-boosted classifier that predicts milling-machine failure from the AI4I 2020 sensor readings, scores it on rows it never saw, and writes the scores as an HTML page. |
