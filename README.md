# OwnIt

OwnIt turns source material into a copy-ready ChatGPT Voice Mode packet.

It is for the moment before you speak, send, record, or put your name on AI-assisted material. The first MVP does not record audio or run a realtime voice agent. It prepares the context that helps ChatGPT Voice Mode test whether you actually own the material.

## What It Generates

Given a local source file, OwnIt writes:

- `ownit-packet.md` — copy-ready packet for ChatGPT and Voice Mode
- `ownit-packet.json` — structured packet for inspection or future app reuse

The packet includes:

- first-pass understanding packet
- ChatGPT Voice Mode setup prompt
- post-voice judge prompt
- final output prompt

## Setup

Install dependencies:

```bash
pnpm install
```

Create `.env`:

```bash
cp .env.example .env
```

Then set:

```bash
OPENAI_API_KEY=your_api_key_here
OWNIT_MODEL=gpt-5.5
```

`.env` is ignored by git. Do not commit real API keys.

## Usage

Generate a packet:

```bash
pnpm ownit generate ./evals/fixtures/singapore-admin.md --context meeting --out ./ownit-output/singapore
```

By default, OwnIt uses `OWNIT_MODEL` from `.env`. To override it for one run:

```bash
pnpm ownit generate ./input.md --context camera --out ./ownit-output/custom --model gpt-5.5
```

Available contexts:

- `meeting`
- `camera`
- `email`
- `report`
- `qa`

Then:

1. Open `ownit-output/<name>/ownit-packet.md`.
2. Paste the “ChatGPT Voice Mode Setup Prompt” into ChatGPT text chat.
3. Switch to ChatGPT iPhone Voice Mode.
4. Answer without reading the source.
5. After the voice session, use the “Post-Voice Judge Prompt”.
6. Repair weak spots.
7. Use the “Final Output Prompt” to write the final answer/script/report.

## Verification

Run unit and CLI tests:

```bash
pnpm test
```

Run TypeScript checks:

```bash
pnpm typecheck
```

Run fixture evals with the real OpenAI API:

```bash
pnpm eval
```

`pnpm eval` writes snapshots to `evals/snapshots/`.

## Mac Mini

The current deployment shape is private remote CLI access:

- MacBook: develop, commit, and sync
- Mac mini: keep the runnable project under `/Users/peter/Projects/Understand-Anything`
- External computer: connect to the Mac mini through Tailscale + SSH

Sync from the MacBook:

```bash
pnpm sync:macmini
```

The sync script copies source, git history, and `.env`, while excluding `node_modules/`, `ownit-output/`, `.gstack-codex-txn/`, and `.DS_Store`.

Connect from another Tailscale-enabled computer:

```bash
ssh peter@100.86.8.53
cd ~/Projects/Understand-Anything
pnpm ownit --help
```

If the Mac mini Tailscale IP changes, override the sync target:

```bash
OWNIT_REMOTE_HOST=peter@<tailscale-ip> pnpm sync:macmini
```

## MVP Boundaries

In scope:

- TypeScript Node CLI
- OpenAI Responses API
- structured output schema
- `store:false` on API calls
- local Markdown/JSON output
- fixture-based evals

Not in scope:

- OwnIt-owned voice recording
- speech-to-text
- Realtime API
- web UI
- auth
- database/session history
- npm publishing
- long-input chunking
