# Preliminary Czech ASR benchmark

This is an initial comparison of three Whisper models on short Czech recordings. The results come from a single CPU run on an Apple M4.

## Dataset

The benchmark uses the first 30 unique IDs from the Czech (`cs_cz`) `test` split at the dataset's default revision. The clips last 6.42–30.96 seconds and total 375 seconds. The script saves the WAVs and their reference transcriptions under `data/cs/`. [Google FLEURS dataset](https://huggingface.co/datasets/google/fleurs)

## Reproduce the experiment

Run from the repository root with Python 3.14 and `uv`. The first command installs the experiment dependencies from `uv.lock`.

```bash
uv sync --project backend --locked
uv run --project backend --no-sync python experiments/asr/prepare_dataset.py
uv run --project backend --no-sync python experiments/asr/benchmark.py
uv run --project backend --no-sync python experiments/asr/metrics.py
```

Preparation downloads FLEURS and replaces `references.jsonl` and WAVs with matching IDs. The first benchmark run may download model weights. Each run writes a JSONL per model in `results/` and replaces any files with the same names.

To rebuild the table, run just the last command with the matching WAVs, `references.jsonl`, and three result files.

## Setup and measurement

The test environment was macOS 27.2.1 (arm64) with Python 3.14.4. Package versions were faster-whisper 1.2.1, CTranslate2 4.8.5, PyAV 18.1.0, Datasets 5.2.0, JiWER 4.0.0, and SoundFile 0.14.0.

- **Inference.** All three models use CPU, INT8, `beam_size=5`, and `language="cs"`. The run used cached model weights.
- **Timing.** Each model loads before timing starts. `time.perf_counter()` measures each `model.transcribe()` call through collection of the segment text. RTFx is total audio duration divided by total processing time.
- **Accuracy.** The script lowercases references and predictions, replaces runs of non-word characters and underscores with a single space, and trims the edges. JiWER computes word error rate (WER) and character error rate (CER) across the 30 clips.

## Results on 30 recordings

| Model | WER | CER | Processing time (s) | RTFx |
| --- | ---: | ---: | ---: | ---: |
| `small` | 37.84% | 9.62% | 58.53 | 6.41x |
| `medium` | 21.06% | 5.58% | 154.87 | 2.42x |
| `large-v3-turbo` | 11.82% | 3.25% | 160.97 | 2.33x |
