from __future__ import annotations
from agents.llm_client import complete

SYSTEM = """You are a senior code reviewer and TypeScript expert. Review the given
React/Next.js file and fix any issues.

Fix:
- Syntax errors
- Missing imports
- Broken JSX
- Type errors
- Undefined variables
- Broken Tailwind classes (e.g. unterminated strings)
- Missing closing tags

Return ONLY the corrected file content, no explanation, no markdown fences."""


class QAAgent:
    async def run(self, files: dict[str, str]) -> dict[str, str]:
        reviewed: dict[str, str] = {}
        # Only QA TypeScript/TSX files — skip config/json
        for path, content in files.items():
            if path.endswith((".tsx", ".ts")) and "node_modules" not in path:
                fixed = await complete(
                    SYSTEM,
                    f"File: {path}\n\n{content}",
                    max_tokens=4096,
                )
                fixed = _strip_fences(fixed.strip())
                reviewed[path] = fixed
            else:
                reviewed[path] = content
        return reviewed


def _strip_fences(text: str) -> str:
    if text.startswith("```"):
        lines = text.split("\n")
        inner = lines[1:]
        if inner and inner[-1].strip() == "```":
            inner = inner[:-1]
        return "\n".join(inner)
    return text
