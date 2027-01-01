# Care-AI

**Live app:** https://care-ai-zeta.vercel.app

A small medical assistant chatbot. Describe your symptoms, or pick a first-aid condition, and it returns short bullet-point advice, when to see a doctor, and a disclaimer.

> Care-AI gives general information only. It is not a substitute for professional medical advice.

## How it works

1. The React client sends the symptoms or condition to the Express API.
2. The API builds a prompt and calls the Google Gemini API. If the main model is busy, it falls back to a lighter one.
3. The reply is returned as plain text and shown in the chat.

The Gemini API key stays on the server and is never sent to the browser.

## Tech stack

- **Client:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui (scaffolded with Lovable)
- **Server:** Node.js, Express, Axios
- **LLM:** Google Gemini API (`gemini-3.8-flash`, with `gemini-3.5-flash-lite` as fallback)
- **Hosting:** Vercel (client) and Render (server)

## API

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/health` | none | `{ "status": "ok" }` |
| POST | `/api/openai/symptoms` | `{ "message": "headache and fever" }` | `{ "advice": "..." }` |
| POST | `/api/openai/firstaid` | `{ "condition": "burns" }` | `{ "firstAid": "..." }` |

The `openai` in the path is a legacy name; both POST routes call Gemini.

## Run locally

You need Node.js 18+ and a Gemini API key.

**Server**

```sh
cd server
npm install
echo "GEMINI_API_KEY=your_key_here" > .env
npm run dev
```

It runs on port 8000 unless you set `PORT`.

**Client**

```sh
cd client
npm install
npm run dev
```

The client calls the deployed API by default. To use your local server, create `client/.env.local` with:

```sh
VITE_API_URL=http://localhost:8000
```
