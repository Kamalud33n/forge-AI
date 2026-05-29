"""
Orchestrator: runs each specialized agent in sequence and streams
progress events back to the caller via async generators.
"""
from __future__ import annotations
import asyncio
from typing import AsyncIterator
from agents.planner import PlannerAgent
from agents.ui_agent import UIAgent
from agents.content_agent import ContentAgent
from agents.code_agent import CodeAgent
from agents.qa_agent import QAAgent
from agents.writer import write_files


async def run_pipeline(prompt: str, session_id: str) -> AsyncIterator[dict]:
    """
    Yields SSE-style dicts:
      { type: "progress", agent: str, message: str }
      { type: "plan",     data: dict }
      { type: "file",     name: str, content: str }
      { type: "done",     session_id: str }
      { type: "error",    message: str }
    """
    state: dict = {"prompt": prompt, "session_id": session_id}

    # ── 1. Planner ──────────────────────────────────────────────────────────
    yield {"type": "progress", "agent": "planner", "message": "Analyzing requirements…"}
    planner = PlannerAgent()
    plan = await planner.run(prompt)
    state["plan"] = plan
    yield {"type": "plan", "data": plan}

    # ── 2. UI Agent ──────────────────────────────────────────────────────────
    yield {"type": "progress", "agent": "ui", "message": "Designing layout structure…"}
    ui_agent = UIAgent()
    ui_spec = await ui_agent.run(plan)
    state["ui_spec"] = ui_spec

    # ── 3. Content Agent ─────────────────────────────────────────────────────
    yield {"type": "progress", "agent": "content", "message": "Generating content & copy…"}
    content_agent = ContentAgent()
    content = await content_agent.run(plan)
    state["content"] = content

    # ── 4. Code Agent ────────────────────────────────────────────────────────
    yield {"type": "progress", "agent": "code", "message": "Writing React components…"}
    code_agent = CodeAgent()
    files: dict[str, str] = await code_agent.run(plan, ui_spec, content)
    state["files"] = files

    # ── 5. QA Agent ──────────────────────────────────────────────────────────
    yield {"type": "progress", "agent": "qa", "message": "Running quality checks…"}
    qa_agent = QAAgent()
    files = await qa_agent.run(files)

    # ── 6. Write to disk ─────────────────────────────────────────────────────
    yield {"type": "progress", "agent": "writer", "message": "Saving generated files…"}
    await write_files(session_id, files)

    for name, content_str in files.items():
        yield {"type": "file", "name": name, "content": content_str}

    yield {"type": "done", "session_id": session_id, "file_count": len(files)}
