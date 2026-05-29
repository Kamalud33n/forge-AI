"""
LLM client using Ollama local API.
Make sure Ollama is running: ollama serve
And the model is pulled: ollama pull llama3
"""
from __future__ import annotations
import json
import httpx

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL = "llama3.2:3b"  # change to "mistral" or "llama3.1" etc. if needed


async def complete(
    system: str,
    user: str,
    *,
    model: str = MODEL,
    max_tokens: int = 8192,
    retries: int = 3,
) -> str:
    """Return full assistant text for a single turn."""
    prompt = f"<|system|>\n{system}\n<|user|>\n{user}\n<|assistant|>"
    
    for attempt in range(retries):
        try:
            async with httpx.AsyncClient(timeout=300.0) as client:
                response = await client.post(
                    OLLAMA_URL,
                    json={
                        "model": model,
                        "prompt": prompt,
                        "stream": False,
                        "options": {
                            "num_predict": max_tokens,
                            "temperature": 0.7,
                        },
                    },
                )
                response.raise_for_status()
                data = response.json()
                return data.get("response", "")
        except httpx.ReadTimeout:
            if attempt == retries - 1:
                raise RuntimeError("Ollama timed out. Is 'ollama serve' running?")
        except httpx.ConnectError:
            raise RuntimeError(
                "Cannot connect to Ollama. Run: ollama serve"
            )
    return ""


async def complete_json(system: str, user: str, **kwargs) -> dict:
    """Like complete(), but JSON-parses the response."""
    raw = await complete(
        system,
        user + "\n\nRespond ONLY with valid JSON. No markdown, no explanation, just the JSON object.",
        **kwargs,
    )
    raw = raw.strip()
    # Strip markdown fences if model adds them anyway
    if raw.startswith("```"):
        raw = raw.split("\n", 1)[-1]
        raw = raw.rsplit("```", 1)[0]
    # Extract first JSON object if there's extra text
    start = raw.find("{")
    end = raw.rfind("}") + 1
    if start != -1 and end > start:
        raw = raw[start:end]
    return json.loads(raw)