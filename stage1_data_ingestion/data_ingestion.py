"""
STAGE 1: Data Ingestion & Understanding
----------------------------------------
- Loads the SAMSum dataset from HuggingFace
- Explores dataset structure, statistics
- Saves raw data locally for next stage
"""

from datasets import load_dataset
import pandas as pd
import os
import json

# ─────────────────────────────────────────
# 1. Load SAMSum Dataset
# ─────────────────────────────────────────
def load_samsum():
    print("📥 Loading SAMSum dataset from HuggingFace...")
    dataset = load_dataset("samsum")
    print(f"✅ Dataset loaded successfully!\n")
    return dataset


# ─────────────────────────────────────────
# 2. Explore & Understand the Dataset
# ─────────────────────────────────────────
def explore_dataset(dataset):
    print("=" * 55)
    print("📊 DATASET OVERVIEW")
    print("=" * 55)

    for split in ["train", "validation", "test"]:
        print(f"\n🔹 Split: {split.upper()}")
        print(f"   Total samples : {len(dataset[split])}")
        print(f"   Columns       : {dataset[split].column_names}")

    # Show a sample
    print("\n" + "=" * 55)
    print("📝 SAMPLE DIALOGUE (Train[0])")
    print("=" * 55)
    sample = dataset["train"][0]
    print(f"\nDIALOGUE:\n{sample['dialogue']}")
    print(f"\nSUMMARY:\n{sample['summary']}")

    # Basic statistics
    print("\n" + "=" * 55)
    print("📈 BASIC STATISTICS")
    print("=" * 55)
    train_df = pd.DataFrame(dataset["train"])
    train_df["dialogue_len"] = train_df["dialogue"].apply(lambda x: len(x.split()))
    train_df["summary_len"]  = train_df["summary"].apply(lambda x: len(x.split()))

    print(f"\n  Avg dialogue words : {train_df['dialogue_len'].mean():.1f}")
    print(f"  Max dialogue words : {train_df['dialogue_len'].max()}")
    print(f"  Avg summary words  : {train_df['summary_len'].mean():.1f}")
    print(f"  Max summary words  : {train_df['summary_len'].max()}")


# ─────────────────────────────────────────
# 3. Save Raw Data Locally
# ─────────────────────────────────────────
def save_raw_data(dataset, output_dir="data/raw"):
    os.makedirs(output_dir, exist_ok=True)
    for split in ["train", "validation", "test"]:
        path = os.path.join(output_dir, f"{split}.json")
        data = [{"id": row["id"], "dialogue": row["dialogue"], "summary": row["summary"]}
                for row in dataset[split]]
        with open(path, "w") as f:
            json.dump(data, f, indent=2)
        print(f"💾 Saved {split} → {path}  ({len(data)} samples)")


# ─────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────
if __name__ == "__main__":
    dataset = load_samsum()
    explore_dataset(dataset)
    save_raw_data(dataset)
    print("\n✅ Stage 1 Complete! Raw data saved to data/raw/")
