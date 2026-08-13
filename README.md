# Aether Studio

Build custom AI chat agents and run visual object / disease screening. Agents, chats, and scans live in **your browser** (IndexedDB). The model is Agnes 2.5 Flash via a Nara-compatible OpenAI API.

## Features

- Agent builder with a core system prompt plus stacked addons (personality, domain, output, knowledge pack, attached data, guardrails)
- Streaming chat against each saved agent
- Vision lab: object detection and disease visual screening (not a medical diagnosis)
- Local-only app database (Dexie / IndexedDB)

## Setup

```bash
npm install
cp .env.example .env.local
# set NARA_API_KEY in .env.local
npm run dev
```

Required environment variables:

- `NARA_API_KEY` — API key for the Nara router
- `NARA_BASE_URL` — defaults to `https://router.bynara.id/v1`
- `NARA_MODEL` — defaults to `agnes-2.5-flash`

## Deploy on Vercel

Set the same env vars in the Vercel project, then:

```bash
vercel --prod --yes
```
