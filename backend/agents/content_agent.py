from agents.llm_client import complete_json

SYSTEM = """You are a conversion-focused copywriter. Generate real, compelling content
for each section. No placeholder text — write actual copy.

Return JSON:
{
  "brand_name": "string",
  "tagline": "string",
  "hero": {
    "headline": "string",
    "subheadline": "string",
    "cta_primary": "string",
    "cta_secondary": "string"
  },
  "features": [
    { "title": "string", "description": "string", "icon": "emoji" }
  ],
  "testimonials": [
    { "quote": "string", "name": "string", "role": "string", "company": "string" }
  ],
  "pricing": [
    {
      "plan": "string",
      "price": "string",
      "period": "string",
      "features": ["string"],
      "cta": "string",
      "highlighted": false
    }
  ],
  "footer": {
    "tagline": "string",
    "links": [{ "label": "string", "href": "string" }]
  }
}"""


class ContentAgent:
    async def run(self, plan: dict) -> dict:
        return await complete_json(
            SYSTEM,
            f"Business plan:\n{plan}\n\nWrite for: {plan.get('target_audience', 'general audience')}",
            max_tokens=4096,
        )
