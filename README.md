# Forge AI — AI SaaS App Generator

Generate complete Next.js + Tailwind web applications from a single natural language prompt using a multi-agent Claude pipeline.

---

## Architecture

```
User Prompt
    │
    ▼
┌─────────────────────────────────────────────┐
│              FastAPI Backend                │
│                                             │
│  PlannerAgent → UIAgent → ContentAgent      │
│       → CodeAgent → QAAgent → Writer        │
│                                             │
│  (Each agent calls Claude claude-sonnet-4-5)     │
└─────────────────────────────────────────────┘
    │ SSE stream (progress + files)
    ▼
┌─────────────────────────────────────────────┐
│           Next.js 14 Frontend               │
│                                             │
│  • Agent pipeline sidebar                  │
│  • Monaco code editor                      │
│  • File explorer                           │
│  • ZIP download                            │
└─────────────────────────────────────────────┘
```

---

## Quick Start

### 1. Prerequisites

- Python 3.12+
- Node.js 20+
- API key , (OpenAPI , Gemini , Anthropic , or any open/free llm model)

### 2. Backend

```bash

cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp ../.env.example ../.env
# Edit .env and add your ANTHROPIC_API_KEY

export ANTHROPIC_API_KEY=sk-ant-...
uvicorn main:app --reload --port 8000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

### 4. Docker (full stack)

```bash
cp .env.example .env
# Add your ANTHROPIC_API_KEY to .env

docker compose -f docker/docker-compose.yml up --build
# → http://localhost:3000
```

---

## How It Works

| Agent | Responsibility | Output |
|-------|---------------|--------|
| **Planner** | Parses prompt, extracts business/UI requirements | JSON plan |
| **UI Agent** | Designs component hierarchy & layout | UI spec JSON |
| **Content Agent** | Writes headlines, copy, CTAs, testimonials | Content JSON |
| **Code Agent** | Generates all React/TSX/Tailwind files | File map |
| **QA Agent** | Reviews & fixes TypeScript/JSX issues | Cleaned files |
| **Writer** | Persists files to `generated_apps/<session_id>/` | Disk files |

All agents use `claude-sonnet-4-5` via the Anthropic SDK. Progress streams to the frontend via Server-Sent Events.

---

## Project Structure

```
ai-saas/
├── backend/
│   ├── main.py                 # FastAPI app + SSE endpoint
│   ├── requirements.txt
│   ├── Dockerfile
│   └── agents/
│       ├── orchestrator.py     # Pipeline coordinator
│       ├── llm_client.py       # Anthropic SDK wrapper
│       ├── planner.py
│       ├── ui_agent.py
│       ├── content_agent.py
│       ├── code_agent.py
│       ├── qa_agent.py
│       └── writer.py
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx        # Main UI
│   │   │   └── globals.css
│   │   ├── components/
│   │   │   ├── AgentPipeline.tsx
│   │   │   ├── PlanCard.tsx
│   │   │   ├── FileExplorer.tsx
│   │   │   ├── CodeEditor.tsx
│   │   │   └── DownloadButton.tsx
│   │   ├── hooks/
│   │   │   └── useGenerate.ts  # SSE streaming hook
│   │   └── types/
│   │       └── index.ts
│   ├── package.json
│   ├── tailwind.config.js
│   └── Dockerfile
├── generated_apps/             # Output directory (git-ignored)
├── docker/
│   └── docker-compose.yml
└── .env.example
```

---

## Example Prompts

```
A SaaS landing page for a project management tool with dark theme,
feature grid, pricing cards, and a signup CTA

A bakery website with warm amber tones, product cards,
customer testimonials, and a WhatsApp contact button

A gym membership landing page with bold dark design,
membership tiers, trainer profiles, and class schedule section
```

---

## Extending the Platform

### Add a new agent

1. Create `backend/agents/my_agent.py` with a class that has `async def run(...)` 
2. Import and call it in `backend/agents/orchestrator.py`
3. Yield a `{"type": "progress", "agent": "my_agent", ...}` event

### Switch LLM provider

Edit `backend/agents/llm_client.py` — the `complete()` and `complete_json()` functions are the only LLM call sites.

### Add live preview

Integrate [StackBlitz WebContainers](https://webcontainers.io/) in the `PreviewPane` component in `frontend/src/app/page.tsx`. Pass the generated files as a virtual file system.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, React, TypeScript, Tailwind CSS |
| Backend | FastAPI, Python 3.12, async/await |
| AI | Anthropic Claude claude-sonnet-4-5 |
| Streaming | Server-Sent Events (SSE) |
| Editor | Monaco Editor |
| Deployment | Docker, docker-compose |
