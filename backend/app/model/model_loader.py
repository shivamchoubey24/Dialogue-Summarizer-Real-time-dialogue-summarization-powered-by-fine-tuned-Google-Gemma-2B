import threading
import os

ADAPTER_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "gemma2-2b-final-adapter", "gemma2-2b-samsum")

_instance = None
_lock = threading.Lock()

def get_model():
    """Return shared SummarizerModel singleton (thread-safe)"""
    global _instance
    if _instance is None:
        with _lock:
            if _instance is None:
                _instance = SummarizerModel()
    return _instance

class SummarizerModel:
    def __init__(self):
        from transformers import AutoTokenizer, AutoModelForCausalLM
        from peft import PeftModel
        import torch

        base_model = "google/gemma-2-2b-it"

        print("Loading tokenizer...")
        self.tokenizer = AutoTokenizer.from_pretrained(ADAPTER_PATH)

        print("Loading base model (float16)...")
        model = AutoModelForCausalLM.from_pretrained(
            base_model,
            torch_dtype=torch.float16,
            low_cpu_mem_usage=True,
        )

        print("Loading adapter...")
        self.model = PeftModel.from_pretrained(model, ADAPTER_PATH)
        self.model.eval()
        print("Model loaded successfully! (~5GB RAM)")

    def summarize(self, text, style="detailed"):
        import torch

        STYLE_PROMPTS = {
            "detailed": (
                "Summarize the following dialogue accurately. "
                "Include key decisions, actions taken, and future plans."
            ),
            "concise": (
                "Summarize the following dialogue in 1-2 sentences. "
                "Be extremely brief."
            ),
            "bullets": (
                "Summarize the following dialogue as bullet points. "
                "List each key point on a new line starting with •"
            ),
            "action_items": (
                "Extract the action items and decisions from the following dialogue. "
                "List each action on a new line starting with •"
            ),
        }

        instruction = STYLE_PROMPTS.get(style, STYLE_PROMPTS["detailed"])

        # Use Gemma's chat template format
        chat = [
            {
                "role": "user",
                "content": f"{instruction}\n\nDialogue:\n{text}\n\nSummary:",
            }
        ]

        try:
            prompt = self.tokenizer.apply_chat_template(
                chat, tokenize=False, add_generation_prompt=True
            )
        except Exception:
            prompt = f"{instruction}\n\nDialogue:\n{text}\n\nSummary:"

        inputs = self.tokenizer(prompt, return_tensors="pt", truncation=True, max_length=512)
        input_len = inputs["input_ids"].shape[1]

        with torch.no_grad():
            outputs = self.model.generate(
                **inputs,
                max_new_tokens=80,
                do_sample=False,
                repetition_penalty=1.2,
            )

        # Only decode NEW tokens (not the prompt)
        new_tokens = outputs[0][input_len:]
        result = self.tokenizer.decode(new_tokens, skip_special_tokens=True).strip()

        if result.lower().startswith("summary:"):
            result = result[len("summary:"):].strip()

        print(f"[DEBUG] Raw output length: {len(result)}, text: {result[:200]}")
        return result