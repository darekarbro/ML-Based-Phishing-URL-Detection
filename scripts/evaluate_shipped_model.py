"""Re-evaluate the shipped artifacts on the notebook split without retraining."""

import argparse
import csv
from pathlib import Path

import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split

from API import FEATURE_NAMES, model, scaler
from feature_extraction import extract_features


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dataset", type=Path, default=Path(__file__).resolve().parents[1] / "urldata.csv")
    args = parser.parse_args()
    if model is None:
        parser.exit(1, "The expected model and scaler are required. See Docs/Release.md.\n")
    if not args.dataset.is_file():
        parser.exit(1, "Provide a local URL corpus with --dataset. See Docs/Model.md.\n")
    with args.dataset.open(encoding="utf-8", newline="") as raw_data:
        rows = list(csv.DictReader(raw_data))
    targets = [int(row["result"]) for row in rows]
    _, held_out, _, expected = train_test_split(
        rows, targets, test_size=0.2, random_state=42, stratify=targets,
    )
    extracted = []
    malformed = 0
    for row in held_out:
        try:
            extracted.append(extract_features(row["url"]))
        except ValueError:
            # The notebook's parallel extractor uses an all-zero row for malformed inputs.
            extracted.append(dict.fromkeys(FEATURE_NAMES, 0))
            malformed += 1
    features = pd.DataFrame(extracted, columns=FEATURE_NAMES)
    predictions = model.predict(scaler.transform(features))
    print(f"Held-out rows: {len(expected)}")
    print(f"Malformed rows using notebook fallback: {malformed}")
    print(f"Confusion matrix [0, 1]: {confusion_matrix(expected, predictions, labels=[0, 1]).tolist()}")
    for name, metric in (
        ("Accuracy", accuracy_score),
        ("Precision", precision_score),
        ("Recall", recall_score),
        ("F1", f1_score),
    ):
        print(f"{name}: {metric(expected, predictions):.6f}")


if __name__ == "__main__":
    main()
