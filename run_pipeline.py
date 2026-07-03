"""
🚀 MASTER PIPELINE RUNNER
---------------------------
Runs all 5 stages in order:
  Stage 1 → Data Ingestion
  Stage 2 → Data Transformation
  Stage 3 → Model Fine-Tuning
  Stage 4 → Model Evaluation
  Stage 5 → API (via docker-compose)

Usage:
  python run_pipeline.py                  # Run all stages
  python run_pipeline.py --stage 1        # Run specific stage
  python run_pipeline.py --stage 1 2 3    # Run multiple stages
"""

import argparse
import sys
import os

def run_stage(n):
    print(f"\n{'='*60}")
    print(f"  RUNNING STAGE {n}")
    print(f"{'='*60}\n")

    if n == 1:
        from stage1_data_ingestion.data_ingestion import (
            load_samsum, explore_dataset, save_raw_data
        )
        ds = load_samsum()
        explore_dataset(ds)
        save_raw_data(ds)

    elif n == 2:
        from stage2_data_transformation.data_transformation import (
            load_tokenizer, load_raw_data, transform_and_save, sanity_check
        )
        tok = load_tokenizer()
        ds  = load_raw_data()
        tok_ds = transform_and_save(ds, tok)
        sanity_check(tok_ds, tok)

    elif n == 3:
        from stage3_model_finetuning.model_finetuning import (
            load_model_and_tokenizer, load_data,
            setup_trainer, train, save_model, test_inference
        )
        tok, model = load_model_and_tokenizer()
        dataset    = load_data()
        trainer    = setup_trainer(model, tok, dataset)
        train(trainer)
        save_model(trainer, tok)
        test_inference(model, tok)

    elif n == 4:
        from stage4_model_evaluation.model_evaluation import (
            load_test_data, evaluate_both_models, print_results, save_results
        )
        dataset = load_test_data()
        results, dialogues, refs, preds_ft, preds_base = evaluate_both_models(dataset)
        print_results(results)
        save_results(results, dialogues, refs, preds_ft, preds_base)

    elif n == 5:
        print("Stage 5 (API) runs via Docker.")
        print("  → Run: docker-compose up --build")

    print(f"\n✅ Stage {n} Complete!\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Dialogue Summarizer Pipeline")
    parser.add_argument("--stage", nargs="*", type=int,
                        help="Stage(s) to run (1-5). Default: all stages.")
    args = parser.parse_args()

    stages = args.stage if args.stage else [1, 2, 3, 4, 5]

    for s in stages:
        if s not in range(1, 6):
            print(f"❌ Invalid stage: {s}. Must be 1–5.")
            sys.exit(1)
        run_stage(s)

    print("\n🎉 All requested stages complete!")
