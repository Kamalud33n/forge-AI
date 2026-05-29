from agents.llm_client import complete_json

SYSTEM = """You are a senior UI/UX architect. Given a product plan, design a component
hierarchy and layout specification.

Return JSON:
{
  "layout": "single-page | multi-page",
  "navbar": { "logo": true, "links": ["string"] },
  "components": [
    {
      "name": "ComponentName",
      "file": "ComponentName.tsx",
      "section": "section name",
      "props": ["prop1", "prop2"],
      "description": "one-line description"
    }
  ],
  "responsive": true,
  "font_heading": "Google Fonts name",
  "font_body": "Google Fonts name"
}"""


class UIAgent:
    async def run(self, plan: dict) -> dict:
        return await complete_json(SYSTEM, f"Product plan:\n{plan}")
