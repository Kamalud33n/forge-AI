from agents.llm_client import complete_json

SYSTEM = """You are a senior product analyst. Extract structured requirements from a
user's app description. Be precise, concise, and practical.

Return JSON with this exact shape:
{
  "business": "string – business/domain name",
  "app_type": "landing_page | dashboard | saas | ecommerce | portfolio | other",
  "theme": "string – e.g. Modern Dark, Minimal Light, Vibrant SaaS",
  "primary_color": "string – hex color that fits the brand",
  "sections": ["Hero", "Features", ...],
  "features": ["feature1", ...],
  "tone": "string – e.g. professional, playful, bold",
  "target_audience": "string"
}"""


class PlannerAgent:
    async def run(self, prompt: str) -> dict:
        return await complete_json(SYSTEM, f"User request:\n{prompt}")
