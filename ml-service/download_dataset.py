"""
EMSCAD Dataset Downloader & Inspector
Downloads the Employment Scam Aegean Dataset (EMSCAD - fake_job_postings.csv)
from a verified public mirror and saves it to ml-service/data/fake_job_postings.csv.
"""

import os
import sys
import requests
import pandas as pd

DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
DATASET_PATH = os.path.join(DATA_DIR, "fake_job_postings.csv")

# Verified public mirror of EMSCAD (17,880 rows, 18 columns)
DATASET_URLS = [
    "https://raw.githubusercontent.com/abbylmm/fake_job_posting/main/data/fake_job_postings.csv",
]


def download_dataset(force: bool = False) -> str:
    os.makedirs(DATA_DIR, exist_ok=True)
    if os.path.exists(DATASET_PATH) and not force:
        size_mb = os.path.getsize(DATASET_PATH) / (1024 * 1024)
        if size_mb > 1.0:
            print(f"[INFO] Dataset already exists at {DATASET_PATH} ({size_mb:.2f} MB)")
            return DATASET_PATH

    for url in DATASET_URLS:
        print(f"[INFO] Downloading EMSCAD dataset from {url} ...")
        try:
            resp = requests.get(url, timeout=120, stream=True)
            resp.raise_for_status()
            with open(DATASET_PATH, "wb") as f:
                for chunk in resp.iter_content(chunk_size=65536):
                    if chunk:
                        f.write(chunk)
            size_mb = os.path.getsize(DATASET_PATH) / (1024 * 1024)
            print(f"[SUCCESS] Downloaded dataset to {DATASET_PATH} ({size_mb:.2f} MB)")
            return DATASET_PATH
        except Exception as exc:
            print(f"[WARN] Failed from {url}: {exc}")

    raise RuntimeError("Could not download EMSCAD dataset from any configured mirror.")


def inspect_dataset(path: str) -> None:
    df = pd.read_csv(path)
    print(f"\n--- EMSCAD Dataset Summary ---")
    print(f"Shape: {df.shape[0]} rows x {df.shape[1]} columns")
    print(f"Columns: {list(df.columns)}")
    print(f"Duplicates: {df.duplicated().sum()}")
    print("\nMissing values per column:")
    print(df.isnull().sum()[df.isnull().sum() > 0])
    print("\nClass distribution (fraudulent):")
    counts = df["fraudulent"].value_counts()
    for label, count in counts.items():
        pct = (count / len(df)) * 100
        name = "FAKE (1)" if label == 1 else "REAL (0)"
        print(f"  {name}: {count} ({pct:.2f}%)")


if __name__ == "__main__":
    force_flag = "--force" in sys.argv
    path = download_dataset(force=force_flag)
    inspect_dataset(path)
