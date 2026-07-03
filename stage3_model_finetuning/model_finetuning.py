"""
STAGE 3: Model Fine-Tuning
---------------------------
- Loads pre-trained Google Pegasus model
- Fine-tunes on SAMSum tokenized data (from Stage 2)
- Uses HuggingFace Trainer API with PyTorch
- Saves fine-tuned model & tokenizer for inference
"""

from transformers import (
    AutoTokenizer,
    AutoModelForSeq2SeqLM,
    Seq2SeqTrainer,
    Seq2SeqTrainingArguments,
    DataCollatorForSeq2Seq,
    EarlyStoppingCallback
)
from datasets import load_from_disk, load_dataset
import torch
import os

# ─────────────────────────────────────────
# Config
# ─────────────────────────────────────────
MODEL_CHECKPOINT   = "google/pegasus-cnn_dailymail"
TOKENIZED_DATA_DIR = "data/tokenized"
OUTPUT_MODEL_DIR   = "models/pegasus-samsum-finetuned"
LOGS_DIR           = "logs"

TRAINING_ARGS = {
    "num_train_epochs"        : 3,
    "per_device_train_batch_size": 2,    # Increase if you have more GPU VRAM
    "per_device_eval_batch_size" : 2,
    "warmup_steps"            : 500,
    "weight_decay"            : 0.01,
    "learning_rate"           : 5e-5,
    "fp16"                    : torch.cuda.is_available(),  # Use mixed precision on GPU
    "evaluation_strategy"     : "epoch",
    "save_strategy"           : "epoch",
    "load_best_model_at_end"  : True,
    "predict_with_generate"   : True,
    "logging_steps"           : 100,
}


# ─────────────────────────────────────────
# 1. Load Tokenizer & Model
# ─────────────────────────────────────────
def load_model_and_tokenizer():
    print(f"🤗 Loading pre-trained model: {MODEL_CHECKPOINT}")
    tokenizer = AutoTokenizer.from_pretrained(MODEL_CHECKPOINT)
    model     = AutoModelForSeq2SeqLM.from_pretrained(MODEL_CHECKPOINT)

    total_params = sum(p.numel() for p in model.parameters()) / 1e6
    print(f"✅ Model loaded | Parameters: {total_params:.1f}M")
    print(f"   Device: {'GPU ✅' if torch.cuda.is_available() else 'CPU ⚠️ (slower)'}\n")
    return tokenizer, model


# ─────────────────────────────────────────
# 2. Load Tokenized Dataset
# ─────────────────────────────────────────
def load_data():
    if os.path.exists(TOKENIZED_DATA_DIR):
        print(f"📂 Loading tokenized data from: {TOKENIZED_DATA_DIR}")
        dataset = load_from_disk(TOKENIZED_DATA_DIR)
    else:
        print("⚠️  Tokenized data not found. Run Stage 2 first!")
        print("   Falling back to raw SAMSum for demo...")
        from stage2_data_transformation.data_transformation import (
            load_tokenizer, load_raw_data, transform_and_save
        )
        tok  = load_tokenizer()
        raw  = load_raw_data()
        dataset = transform_and_save(raw, tok)

    print(f"✅ Data loaded: {len(dataset['train'])} train | "
          f"{len(dataset['validation'])} val | {len(dataset['test'])} test\n")
    return dataset


# ─────────────────────────────────────────
# 3. Setup Training
# ─────────────────────────────────────────
def setup_trainer(model, tokenizer, dataset):
    data_collator = DataCollatorForSeq2Seq(
        tokenizer, model=model, padding=True
    )

    training_args = Seq2SeqTrainingArguments(
        output_dir=OUTPUT_MODEL_DIR,
        logging_dir=LOGS_DIR,
        **TRAINING_ARGS
    )

    trainer = Seq2SeqTrainer(
        model=model,
        args=training_args,
        train_dataset=dataset["train"],
        eval_dataset=dataset["validation"],
        tokenizer=tokenizer,
        data_collator=data_collator,
        callbacks=[EarlyStoppingCallback(early_stopping_patience=2)]
    )

    return trainer


# ─────────────────────────────────────────
# 4. Train
# ─────────────────────────────────────────
def train(trainer):
    print("🚀 Starting Fine-Tuning...")
    print("=" * 55)
    train_result = trainer.train()

    print("\n📊 Training Results:")
    print(f"   Train Loss     : {train_result.training_loss:.4f}")
    print(f"   Train Runtime  : {train_result.metrics['train_runtime']:.1f}s")
    return train_result


# ─────────────────────────────────────────
# 5. Save Fine-Tuned Model
# ─────────────────────────────────────────
def save_model(trainer, tokenizer):
    os.makedirs(OUTPUT_MODEL_DIR, exist_ok=True)
    trainer.save_model(OUTPUT_MODEL_DIR)
    tokenizer.save_pretrained(OUTPUT_MODEL_DIR)
    print(f"\n💾 Fine-tuned model saved to: {OUTPUT_MODEL_DIR}")


# ─────────────────────────────────────────
# 6. Quick Inference Test
# ─────────────────────────────────────────
def test_inference(model, tokenizer):
    print("\n" + "=" * 55)
    print("🧪 QUICK INFERENCE TEST")
    print("=" * 55)

    sample_dialogue = """
    Hannah: Hey, are you coming to the party tonight?
    Peter: I'm not sure. What time does it start?
    Hannah: 8 PM at Jake's place. You should come!
    Peter: Alright, I'll try to make it after dinner.
    Hannah: Great! See you there.
    """

    inputs = tokenizer(
        sample_dialogue,
        return_tensors="pt",
        truncation=True,
        max_length=1024
    )

    summary_ids = model.generate(
        inputs["input_ids"],
        max_new_tokens=60,
        num_beams=4,
        early_stopping=True
    )

    summary = tokenizer.decode(summary_ids[0], skip_special_tokens=True)
    print(f"\nDialogue:\n{sample_dialogue.strip()}")
    print(f"\nGenerated Summary:\n{summary}")


# ─────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────
if __name__ == "__main__":
    tokenizer, model = load_model_and_tokenizer()
    dataset          = load_data()
    trainer          = setup_trainer(model, tokenizer, dataset)
    train_result     = train(trainer)
    save_model(trainer, tokenizer)
    test_inference(model, tokenizer)
    print("\n✅ Stage 3 Complete! Model saved to models/pegasus-samsum-finetuned/")
