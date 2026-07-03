"""
STAGE 2: Data Transformation & Tokenization
---------------------------------------------
- Loads raw SAMSum data from Stage 1
- Tokenizes dialogues & summaries using Google Pegasus tokenizer
- Applies padding, truncation
- Saves tokenized dataset ready for fine-tuning
"""

from transformers import AutoTokenizer
from datasets import load_dataset, DatasetDict
import os
import json

# ─────────────────────────────────────────
# Config
# ─────────────────────────────────────────
MODEL_CHECKPOINT  = "google/pegasus-cnn_dailymail"
MAX_INPUT_LENGTH  = 1024   # Max tokens for dialogue
MAX_TARGET_LENGTH = 128    # Max tokens for summary
OUTPUT_DIR        = "data/tokenized"

# ─────────────────────────────────────────
# 1. Load Tokenizer
# ─────────────────────────────────────────
def load_tokenizer():
    print(f"🔤 Loading tokenizer: {MODEL_CHECKPOINT}")
    tokenizer = AutoTokenizer.from_pretrained(MODEL_CHECKPOINT)
    print(f"✅ Tokenizer loaded. Vocab size: {tokenizer.vocab_size}\n")
    return tokenizer


# ─────────────────────────────────────────
# 2. Load Raw Data
# ─────────────────────────────────────────
def load_raw_data():
    print("📂 Loading SAMSum from HuggingFace (or use local data/raw)...")
    dataset = load_dataset("samsum")
    return dataset


# ─────────────────────────────────────────
# 3. Tokenize Function
# ─────────────────────────────────────────
def tokenize_batch(batch, tokenizer):
    # Tokenize inputs (dialogues)
    model_inputs = tokenizer(
        batch["dialogue"],
        max_length=MAX_INPUT_LENGTH,
        truncation=True,
        padding="max_length"
    )

    # Tokenize targets (summaries)
    with tokenizer.as_target_tokenizer():
        labels = tokenizer(
            batch["summary"],
            max_length=MAX_TARGET_LENGTH,
            truncation=True,
            padding="max_length"
        )

    # Replace padding token id with -100 so it's ignored in loss
    labels["input_ids"] = [
        [(l if l != tokenizer.pad_token_id else -100) for l in label]
        for label in labels["input_ids"]
    ]

    model_inputs["labels"] = labels["input_ids"]
    return model_inputs


# ─────────────────────────────────────────
# 4. Apply Tokenization & Save
# ─────────────────────────────────────────
def transform_and_save(dataset, tokenizer):
    print("⚙️  Tokenizing dataset (this may take a minute)...")

    tokenized = dataset.map(
        lambda batch: tokenize_batch(batch, tokenizer),
        batched=True,
        remove_columns=["id", "dialogue", "summary"]
    )

    os.makedirs(OUTPUT_DIR, exist_ok=True)
    tokenized.save_to_disk(OUTPUT_DIR)

    print(f"\n✅ Tokenized dataset saved to: {OUTPUT_DIR}")
    print(f"\n📊 Tokenized splits:")
    for split in tokenized:
        print(f"   {split}: {len(tokenized[split])} samples | "
              f"columns: {tokenized[split].column_names}")

    return tokenized


# ─────────────────────────────────────────
# 5. Sanity Check
# ─────────────────────────────────────────
def sanity_check(tokenized, tokenizer):
    print("\n" + "=" * 55)
    print("🔍 SANITY CHECK — First training sample")
    print("=" * 55)
    sample = tokenized["train"][0]

    input_ids = sample["input_ids"]
    labels    = [l for l in sample["labels"] if l != -100]

    decoded_input = tokenizer.decode(input_ids, skip_special_tokens=True)
    decoded_label = tokenizer.decode(labels,    skip_special_tokens=True)

    print(f"\n  Input tokens  : {len(input_ids)}")
    print(f"  Label tokens  : {len(labels)}")
    print(f"\n  Decoded input (first 120 chars):\n  {decoded_input[:120]}...")
    print(f"\n  Decoded label:\n  {decoded_label}")


# ─────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────
if __name__ == "__main__":
    tokenizer = load_tokenizer()
    dataset   = load_raw_data()
    tokenized = transform_and_save(dataset, tokenizer)
    sanity_check(tokenized, tokenizer)
    print("\n✅ Stage 2 Complete! Tokenized data saved to data/tokenized/")
