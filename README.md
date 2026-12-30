# Kumar Aditya: Portfolio

Personal portfolio of **Kumar Aditya**, Data Scientist (GenAI · Agentic AI · RAG · ML).

An interactive single-page portfolio with an **AI "Ask my resume" chatbot**. The chatbot is an LLM grounded only on my resume, served from a serverless backend so the API key never reaches the browser.

## Features
- Six interactive GitHub project demos in public/showcase.js and public/showcase.css. All use browser-local sample data and preset examples.
- Skippable particle intro, portrait hero, interactive 3D project gallery, scroll reveals, light/dark mode
- Five skill categories with expandable examples, expandable experience timeline
- Featured work and GitHub repositories, certificate viewer (PDFs in a modal)
- **Ask my resume**: `openai/gpt-oss-120b` on Groq with a strict, resume-only system prompt, automatic fallback to `qwen/qwen3.8-27b`, and an in-browser **BM25** retriever as an offline fallback
- Contact form with animated Web3Forms submission and a mailto draft fallback when no access key is configured

## Structure
```
public/                 static site (served as Worker static assets)
  index.html, style.css, script.js, images, resume, certificates/
src/                    Cloudflare Worker (server-side, not served)
  index.js              routes: POST /api/chat, GET /config.js, everything else -> static assets
  chat.js               LLM chatbot backend (resume, system prompt, Groq calls)
wrangler.jsonc          Worker config
run_local.py            local dev server (same behaviour as the Worker)
.env.example            environment variables template
```

## Run locally
Requires Python 3.10+ (standard library only).
```bash
cp .env.example .env      # then fill in your keys
python run_local.py
```
Open http://127.0.0.1:8000

## Deploy (Cloudflare Workers)
1. Compute → Workers & Pages → Create → Import a repository → select this repo
2. Build command: *(empty)* · Deploy command: `npx wrangler deploy` (uses `wrangler.jsonc`)
3. After the first deploy: Worker → Settings → Variables and Secrets → add `GROQ_API_KEY` and `WEB3FORMS_ACCESS_KEY` as **Secret**
4. Worker → Settings → Domains & Routes → add your custom domain

## Environment variables
| Name | Purpose |
|---|---|
| `GROQ_API_KEY` | Groq API key for the chatbot (server-side only) |
| `WEB3FORMS_ACCESS_KEY` | Web3Forms key for the contact form (public by design) |

## Contact
kumar.aditya.datascientist@gmail.com · [LinkedIn](https://www.linkedin.com/in/kumar34aditya) · [GitHub](https://github.com/Kumar19Aditya)
