"""
STAGE 4: Model Evaluation
---------------------------
- Loads fine-tuned Pegasus model (from Stage 3)
- Runs inference on the test set
- Computes ROUGE-1, ROUGE-2, ROUGE-L scores
- Compares fine-tuned model vs base pre-trained model
- Saves evaluation report as CSV + prints summary
"""

from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
from datasets import load_dataset
import evaluate
import pandas as pd
import torch
import os
import json
from tqdm import tqdm

# ─────────────────────────────────────────
# Config
# ─────────────────────────────────────────
FINETUNED_MODEL_DIR = "models/pegasus-samsum-finetuned"
BASE_MODEL          = "google/pegasus-cnn_dailymail"
RESULTS_DIR         = "evaluation_results"
NUM_TEST_SAMPLES    = 100   # Use subset for speed; set None for full test set
BATCH_SIZE          = 4


# ─────────────────────────────────────────
# 1. Load Models
# ─────────────────────────────────────────
def load_model(model_path, label):
    print(f"📦 Loading model: {label}")
    tokenizer = AutoTokenizer.from_pretrained(model_path)
    model     = AutoModelForSeq2SeqLM.from_pretrained(model_path)
    model.eval()
    if torch.cuda.is_available():
        model = model.cuda()
    print(f"   ✅ Loaded on {'GPU' if torch.cuda.is_available() else 'CPU'}\n")
    return tokenizer, model


# ─────────────────────────────────────────
# 2. Load Test Data
# ─────────────────────────────────────────
def load_test_data(n=NUM_TEST_SAMPLES):
    print("📂 Loading SAMSum test set...")
    dataset = load_dataset("samsum", split="test")
    if n:
        dataset = dataset.select(range(min(n, len(dataset))))
    print(f"   Using {len(dataset)} test samples\n")
    return dataset


# ─────────────────────────────────────────
# 3. Generate Summaries (Batched)
# ─────────────────────────────────────────
def generate_summaries(dialogues, tokenizer, model, batch_size=BATCH_SIZE):
    all_summaries = []

    for i in tqdm(range(0, len(dialogues), batch_size), desc="   Generating"):
        batch = dialogues[i : i + batch_size]

        inputs = tokenizer(
            batch,
            return_tensors="pt",
            truncation=True,
            padding=True,
            max_length=1024
        )

        if torch.cuda.is_available():
            inputs = {k: v.cuda() for k, v in inputs.items()}

        with torch.no_grad():
            output_ids = model.generate(
                inputs["input_ids"],
                attention_mask=inputs["attention_mask"],
                max_new_tokens=60,
                num_beams=4,
                early_stopping=True
            )

        decoded = tokenizer.batch_decode(output_ids, skip_special_tokens=True)
        all_summaries.extend(decoded)

    return all_summaries


# ─────────────────────────────────────────
# 4. Compute ROUGE Scores
# ─────────────────────────────────────────
def compute_rouge(predictions, references):
    rouge = evaluate.load("rouge")
    results = rouge.compute(
        predictions=predictions,
        references=references,
        use_stemmer=True
    )
    return {k: round(v * 100, 2) for k, v in results.items()}


# ─────────────────────────────────────────
# 5. Compare Both Models
# ─────────────────────────────────────────
def evaluate_both_models(dataset):
    dialogues  = dataset["dialogue"]
    references = dataset["summary"]

    results = {}

    # ── Fine-tuned Model ──
    if os.path.exists(FINETUNED_MODEL_DIR):
        tok_ft, model_ft = load_model(FINETUNED_MODEL_DIR, "Fine-tuned Pegasus")
        preds_ft = generate_summaries(dialogues, tok_ft, model_ft)
        results["Fine-tuned Pegasus"] = compute_rouge(preds_ft, references)
    else:
        print("⚠️  Fine-tuned model not found. Run Stage 3 first!\n")
        preds_ft = None

    # ── Base Pre-trained Model ──
    tok_base, model_base = load_model(BASE_MODEL, "Base Pegasus (pre-trained)")
    preds_base = generate_summaries(dialogues, tok_base, model_base)
    results["Base Pegasus"] = compute_rouge(preds_base, references)

    return results, dialogues, references, preds_ft, preds_base


# ─────────────────────────────────────────
# 6. Print & Save Results
# ─────────────────────────────────────────
def print_results(results):
    print("\n" + "=" * 60)
    print("📊 ROUGE EVALUATION RESULTS")
    print("=" * 60)
    print(f"{'Metric':<15} ", end="")
    for model_name in results:
        print(f"{model_name:<30}", end="")
    print()
    print("-" * 60)

    for metric in ["rouge1", "rouge2", "rougeL", "rougeLsum"]:
        print(f"{metric:<15} ", end="")
        for model_name, scores in results.items():
            print(f"{scores.get(metric, 'N/A'):<30}", end="")
        print()

    print("=" * 60)
    print("\n💡 Higher ROUGE = Better summarization quality")
    print("   ROUGE-1: Unigram overlap | ROUGE-2: Bigram overlap | ROUGE-L: Longest common sequence")


def save_results(results, dialogues, references, preds_ft, preds_base):
    os.makedirs(RESULTS_DIR, exist_ok=True)

    # Save scores JSON
    scores_path = os.path.join(RESULTS_DIR, "rouge_scores.json")
    with open(scores_path, "w") as f:
        json.dump(results, f, indent=2)
    print(f"\n💾 ROUGE scores saved → {scores_path}")

    # Save sample predictions CSV
    rows = []
    for i, (dial, ref) in enumerate(zip(dialogues, references)):
        row = {
            "dialogue"           : dial,
            "reference_summary"  : ref,
            "base_model_summary" : preds_base[i] if preds_base else "N/A",
            "finetuned_summary"  : preds_ft[i]   if preds_ft   else "N/A",
        }
        rows.append(row)

    df = pd.DataFrame(rows)
    csv_path = os.path.join(RESULTS_DIR, "predictions.csv")
    df.to_csv(csv_path, index=False)
    print(f"💾 Predictions saved    → {csv_path}")


# ─────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────
if __name__ == "__main__":
    dataset = load_test_data()

    results, dialogues, references, preds_ft, preds_base = evaluate_both_models(dataset)

    print_results(results)
    save_results(results, dialogues, references, preds_ft, preds_base)

    print("\n✅ Stage 4 Complete! Results saved to evaluation_results/")
