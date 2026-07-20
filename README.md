# LeadFlow — Multi-Agent Lead Triage

## Live demo

https://upwork-demo-w936-ai-automation-engi.vercel.app


A fast, end-to-end demo of a Claude-powered, multi-agent pipeline for inbound lead triage: **Research → Scoring → Routing**, with RAG-style knowledge-base retrieval, a simulated Slack brief, and a simulated CRM log — the visible core of a heavier n8n/CRM automation, without the infra.

## What it demonstrates

- **Seeded lead list** (5 leads) that drive a three-agent pipeline when selected.
- **Research agent** — keyword/similarity retrieval over a seeded knowledge base (stands in for a vector DB), visibly listing the snippets it matched.
- **Scoring agent** — a deterministic, server-computed 0–100 fit score and Hot/Warm/Cold tier, with reasoning grounded in the matched snippets and lead source.
- **Routing agent** — picks the next action from the tier (Hot → notify sales, Warm → nurture, Cold → archive) with a rationale.
- **Slack brief + CRM log** — Hot leads render a simulated Slack-style brief card; every triage run appends a row to an in-memory CRM log table.
- **Progressive reveal** — each agent step animates in as it completes, so the pipeline reads as a live chain rather than one blocking call.
- **BYOK live AI** — bring your own Anthropic/OpenAI/Google API key (stored only in your browser's `localStorage`, sent directly from the browser to the provider) to swap the Scoring agent's canned reasoning for a live model-generated insight. Without a key, the full pipeline still works end-to-end on seeded/deterministic logic — the live-AI panel just shows a hint.

## Stack

Next.js (App Router) + TypeScript + Tailwind, Vercel AI SDK (`ai`, `@ai-sdk/anthropic`, `@ai-sdk/openai`, `@ai-sdk/google`) for the optional BYOK live-AI call, Playwright for behavioral tests.

## Run locally

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000, pick a lead, and watch the pipeline run. Visit `/settings` to add your own API key if you want live AI-generated reasoning instead of the seeded fallback.

## Tests

```bash
pnpm exec playwright install --with-deps chromium   # first time only
pnpm test
```

Playwright drives the real UI end-to-end — no API key is required; the BYOK happy-path test seeds a mock provider in `localStorage` instead of calling a real LLM.
