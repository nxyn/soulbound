# Lana Studio

School project by **Kirthan Ganesh**, Class **11 B**, **Padmashree School CBSE**.

Build custom AI chat agents and run visual object / disease screening. Agents, chats, and scans live in **your browser** (IndexedDB). Every agent is powered by **Lana v2**.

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

- `NARA_API_KEY` — API key for the model router
- `NARA_BASE_URL` — router base URL
- `NARA_MODEL` — model id used by the router

## Deploy on Vercel

Set the same env vars in the Vercel project, then:

```bash
vercel --prod --yes
```
