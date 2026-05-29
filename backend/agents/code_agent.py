from __future__ import annotations
import json
from agents.llm_client import complete, complete_json

SYSTEM_ROUTER = """You are a React/TypeScript architect. Given a plan, UI spec, and
content, list every file that needs to be generated.

Return JSON:
{
  "files": [
    { "path": "src/components/Hero.tsx", "purpose": "Hero section" },
    ...
  ]
}
Always include: package.json, tailwind.config.ts, src/app/layout.tsx,
src/app/page.tsx, src/app/globals.css, src/lib/utils.ts
"""

SYSTEM_CODER = """You are an expert React/Next.js developer. Write complete,
production-ready TypeScript code.

Rules:
- Use Next.js 14 App Router
- Tailwind CSS for all styling — no inline style objects
- shadcn/ui components where appropriate (import from "@/components/ui/...")
- Fully typed with TypeScript
- No TODO comments — write real implementations
- Use the provided content exactly (no lorem ipsum)
- The primary color is provided — use it as a CSS variable or Tailwind arbitrary value
- Export components as default exports
- Keep components self-contained

Return ONLY the raw file content, no markdown fences, no explanation."""


class CodeAgent:
    async def run(self, plan: dict, ui_spec: dict, content: dict) -> dict[str, str]:
        context = json.dumps(
            {"plan": plan, "ui_spec": ui_spec, "content": content}, indent=2
        )

        # Step 1: get file manifest
        manifest = await complete_json(SYSTEM_ROUTER, f"Context:\n{context}")
        file_list: list[dict] = manifest.get("files", [])

        # Step 2: generate each file
        files: dict[str, str] = {}
        for file_info in file_list:
            path = file_info["path"]
            purpose = file_info.get("purpose", path)
            code = await complete(
                SYSTEM_CODER,
                f"Context:\n{context}\n\nGenerate file: {path}\nPurpose: {purpose}",
                max_tokens=4096,
            )
            # Strip accidental markdown fences
            code = _strip_fences(code)
            files[path] = code

        return files


def _strip_fences(text: str) -> str:
    text = text.strip()
    if text.startswith("```"):
        lines = text.split("\n")
        # Remove first line (``` or ```tsx etc.) and last ``` line
        inner = lines[1:]
        if inner and inner[-1].strip() == "```":
            inner = inner[:-1]
        return "\n".join(inner)
    return text
