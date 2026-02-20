# Coachmind AI

An AI-powered field hockey coaching assistant built on Cloudflare's developer platform.

## Architecture

The app is built using four Cloudflare primitives:

- **Workers AI (Llama 3.3)** — generates coaching responses from conversation history
- **Durable Objects** — persists conversation history per team, giving the AI memory
  across sessions. Each team gets its own Durable Object instance keyed by `teamId`
- **Cloudflare Worker** — handles API routing, injects stored history into each AI
  prompt, and manages read/write to the Durable Object
- **Cloudflare Assets** — serves the static chat frontend from the `public/` directory

## Getting started

### Prerequisites
- Node.js
- A Cloudflare account
- Wrangler CLI: `npm install -g wrangler`

### Run locally
```bash
git clone https://github.com/your-username/coachmind
cd coachmind
npm install
wrangler login
npx wrangler dev
```

### Deploy
```bash
npx wrangler deploy
```

## API

`POST /api/chat`
```json
{ "message": "Suggest a passing drill for 8 players", "teamId": "team1" }
```

`POST /api/clear`
```json
{ "teamId": "team1" }
```

##  Future Improvements

- **Streaming responses** — use Cloudflare's streaming API so replies appear token by token rather than all at once
- **Voice input** — integrate Cloudflare Realtime for speech-to-text input
- **Per-player profiles** — store individual player data (position, strengths, weaknesses) in the Durable Object and inject into the system prompt
- **Authentication** — tie teamId to a real user account rather than a hardcoded string
- **Richer UI** — proper markdown rendering, session history sidebar, exportable session plans

## Built with

- [Cloudflare Workers](https://developers.cloudflare.com/workers/)
- [Workers AI — Llama 3.3](https://developers.cloudflare.com/workers-ai/)
- [Durable Objects](https://developers.cloudflare.com/durable-objects/)