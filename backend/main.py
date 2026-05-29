from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import uuid
import json
import asyncio
from agents.orchestrator import run_pipeline

app = FastAPI(title="AI SaaS Generator", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class GenerateRequest(BaseModel):
    prompt: str
    session_id: str | None = None


@app.post("/api/generate")
async def generate(req: GenerateRequest):
    session_id = req.session_id or str(uuid.uuid4())

    async def event_stream():
        try:
            async for event in run_pipeline(req.prompt, session_id):
                yield f"data: {json.dumps(event)}\n\n"
                await asyncio.sleep(0)
        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
        finally:
            yield "data: [DONE]\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


@app.get("/api/session/{session_id}/files")
async def get_files(session_id: str):
    import os
    output_dir = f"../generated_apps/{session_id}"
    if not os.path.exists(output_dir):
        raise HTTPException(status_code=404, detail="Session not found")

    files = {}
    for root, _, filenames in os.walk(output_dir):
        for filename in filenames:
            filepath = os.path.join(root, filename)
            rel_path = os.path.relpath(filepath, output_dir)
            with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
                files[rel_path] = f.read()
    return {"session_id": session_id, "files": files}


@app.get("/health")
async def health():
    return {"status": "ok"}
