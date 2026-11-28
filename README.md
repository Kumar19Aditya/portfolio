# Kumar Aditya: Portfolio

Personal portfolio of **Kumar Aditya**, Data Scientist (GenAI · Agentic AI · RAG · ML).

An interactive blue-and-white single-page site with an **AI "Ask my resume" chatbot**. The chatbot is an LLM grounded only on my resume, served from a serverless backend so the API key never reaches the browser.

## Features
- Animated neural-network hero, typing effect, scroll reveals, light/dark mode
- Filterable skills with "where I've used it" details, expandable experience timeline
- Featured work and GitHub repositories, certificate viewer (PDFs in a modal)
- **Ask my resume**: `openai/gpt-oss-120b` on Groq with a strict, resume-only system prompt, automatic fallback to `qwen/qwen3.8-27b`, and an in-browser **BM25** retriever as an offline fallback
- Contact form delivered to email via Web3Forms

## Structure
```
public/                 static site (served)
  index.html, style.css, script.js, images, resume, certificates/
functions/              Cloudflare Pages Functions (server-side, not served)
  api/chat.js           POST /api/chat: LLM chatbot backend
  config.js.js          GET  /config.js: runtime config from environment variables
run_local.py            local dev server (same behaviour as the Pages Functions)
.env.example            environment variables template
```

## Run locally
Requires Python 3.10+ (standard library only).
```bash
cp .env.example .env      # then fill in your keys
python run_local.py
```
Open http://127.0.0.1:8000

## Deploy (Cloudflare Pages)
1. Workers & Pages → Create → Pages → Connect to Git → select this repo
2. Framework preset: **None** · Build command: *(empty)* · Build output directory: **`public`**
3. Environment variables (Secret): `GROQ_API_KEY`, `WEB3FORMS_ACCESS_KEY`
4. Save and Deploy, then add your custom domain under **Custom domains**

## Environment variables
| Name | Purpose |
|---|---|
| `GROQ_API_KEY` | Groq API key for the chatbot (server-side only) |
| `WEB3FORMS_ACCESS_KEY` | Web3Forms key for the contact form (public by design) |

## Contact
kumar.aditya.datascientist@gmail.com · [LinkedIn](https://www.linkedin.com/in/kumar34aditya) · [GitHub](https://github.com/Kumar19Aditya)
