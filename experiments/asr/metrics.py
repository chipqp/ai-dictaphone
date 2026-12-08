import json
from pathlib import Path
import re
from jiwer import wer, cer
from config import RESULTS_DIR, DATA_DIR
import soundfile as sf


# https://huggingface.co/learn/audio-course/en/chapter5/evaluation


def normalize_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r"[\W_]+", " ", text)
    text = text.strip()

    return text


def load_results(file_path: Path) -> list[dict]:
    results = []
    with file_path.open(mode="r", encoding="utf-8") as file:
        for line in file:
            record = json.loads(line)
            results.append(record)
    return results


def evaluate_results(results: list[dict]) -> dict[str, float]:
    references = [normalize_text(record["reference"]) for record in results]
    predictions = [normalize_text(record["prediction"]) for record in results]
    word_error = wer(references, predictions)
    char_error = cer(references, predictions)

    return {
        "wer": word_error,
        "cer": char_error
    }


def get_audio_duration(audio_path: Path) -> float:
    audio_info = sf.info(audio_path)
    return audio_info.duration


def calculate_rtfx(results: list[dict], data_dir: Path) -> float:
    total_audio_duration = 0
    total_processing_time = 0

    for record in results:
        audio_path = data_dir / "audio" / f"{record['id']}.wav"
        audio_duration = get_audio_duration(audio_path)
        total_audio_duration += audio_duration
        total_processing_time += record["processing_time"]

    rtfx = total_audio_duration / total_processing_time
    
    return rtfx


if __name__ == "__main__":
    references = load_results(DATA_DIR / "references.jsonl")
    references_by_id = {record["id"]: record["text"] for record in references}
    if not references or len(references_by_id) != len(references):
        raise ValueError("references.jsonl must contain samples with unique IDs")

    results_by_model = {}
    for model in ("small", "medium", "large-v3-turbo"):
        results = load_results(RESULTS_DIR / f"cs_{model}.jsonl")
        result_references = {record["id"]: record["reference"] for record in results}
        if len(results) != len(references) or result_references != references_by_id:
            raise ValueError(f"{model} results do not match references.jsonl")
        results_by_model[model] = results

    print(f"Samples per model: {len(references)}")
    print()
    row_format = "| {:<14} | {:>7} | {:>7} | {:>19} | {:>7} |"
    print(row_format.format("Model", "WER", "CER", "Processing time (s)", "RTFx"))
    print(row_format.format("-" * 14, "------:", "------:", "-" * 18 + ":", "------:"))
    for model, results in results_by_model.items():
        metrics = evaluate_results(results)
        processing_time = sum(record["processing_time"] for record in results)
        rtfx = calculate_rtfx(results, DATA_DIR)
        row = row_format.format(
            model,
            f"{metrics['wer']:.2%}",
            f"{metrics['cer']:.2%}",
            f"{processing_time:.2f}",
            f"{rtfx:.2f}x",
        )
        print(row)



# learn Inverse Real-Time Factor (RTFx) ???
