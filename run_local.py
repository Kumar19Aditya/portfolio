"""
Local dev server for the portfolio.

- Serves the static site from ./public at http://127.0.0.1:8000
- Reads secrets from ./.env (never sent to the browser except the public Web3Forms key)
- POST /api/chat  -> same behaviour as functions/api/chat.js (the Cloudflare Pages Function) (Groq LLM, strict resume-only prompt)
- GET  /config.js -> tells the page where the chat endpoint is and gives it the Web3Forms key

The resume text and system prompt are read from functions/api/chat.js, so local and
deployed behaviour stay identical.

Run:  python run_local.py
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from collections import defaultdict, deque
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SITE_DIR = ROOT / "public"
WORKER_JS = ROOT / "functions" / "api" / "chat.js"

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODELS = ["openai/gpt-oss-120b", "qwen/qwen3.8-27b"]
MAX_TURNS = 8
MAX_CHARS = 600
RATE_LIMIT, RATE_WINDOW = 10, 60


def load_env(path: Path) -> dict:
    env = {}
    if path.exists():
        for line in path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                env[k.strip()] = v.strip().strip('"').strip("'")
    return env


ENV = {**load_env(ROOT / ".env"), **{k: v for k, v in os.environ.items() if k in ("GROQ_API_KEY", "WEB3FORMS_ACCESS_KEY", "PORT")}}
GROQ_KEY = ENV.get("GROQ_API_KEY", "")
WEB3FORMS_KEY = ENV.get("WEB3FORMS_ACCESS_KEY", "")
PORT = int(ENV.get("PORT", "8000"))

_src = WORKER_JS.read_text(encoding="utf-8")
RESUME = re.search(r"const RESUME = `(.*?)`\.trim\(\);", _src, re.S).group(1).strip()
SYSTEM_PROMPT = re.search(r"const SYSTEM_PROMPT = `(.*?)`;", _src, re.S).group(1).replace("${RESUME}", RESUME)

_hits = defaultdict(deque)


def rate_limited(ip: str) -> bool:
    now = time.time()
    q = _hits[ip]
    while q and now - q[0] > RATE_WINDOW:
        q.popleft()
    q.append(now)
    return len(q) > RATE_LIMIT


def clean_messages(raw):
    if not isinstance(raw, list):
        return None
    msgs = [
        {"role": m["role"], "content": m["content"].strip()[:MAX_CHARS]}
        for m in raw
        if isinstance(m, dict) and m.get("role") in ("user", "assistant") and isinstance(m.get("content"), str) and m["content"].strip()
    ][-MAX_TURNS:]
    while msgs and msgs[0]["role"] != "user":
        msgs.pop(0)
    if not msgs or msgs[-1]["role"] != "user":
        return None
    return msgs


def call_groq(model: str, messages: list) -> str:
    body = {
        "model": model,
        "messages": [{"role": "system", "content": SYSTEM_PROMPT}, *messages],
        "temperature": 0.3,
        "max_completion_tokens": 600,
        "reasoning_effort": "low" if model.startswith("openai/gpt-oss") else "none",
    }
    req = urllib.request.Request(
        GROQ_URL,
        data=json.dumps(body).encode(),
        headers={"Authorization": f"Bearer {GROQ_KEY}", "Content-Type": "application/json", "User-Agent": "portfolio-local/1.0"},
    )
    with urllib.request.urlopen(req, timeout=30) as r:
        data = json.load(r)
    answer = (data.get("choices") or [{}])[0].get("message", {}).get("content", "").strip()
    if not answer:
        raise RuntimeError("empty answer")
    return answer


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(SITE_DIR), **kw)

    def log_message(self, fmt, *args):
        sys.stdout.write("  %s %s\n" % (self.command, self.path))

    def _json(self, status: int, payload: dict):
        data = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        if self.path.split("?")[0] == "/config.js":
            cfg = {"chatEndpoint": "/api/chat" if GROQ_KEY else "", "web3formsKey": WEB3FORMS_KEY}
            data = f"window.APP_CONFIG = {json.dumps(cfg)};\n".encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/javascript")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        super().do_GET()

    def do_POST(self):
        if self.path != "/api/chat":
            return self._json(404, {"error": "Not found"})
        if not GROQ_KEY:
            return self._json(500, {"error": "GROQ_API_KEY missing in .env"})
        if rate_limited(self.client_address[0]):
            return self._json(429, {"error": "Too many questions. Please wait a minute."})
        try:
            length = min(int(self.headers.get("Content-Length", 0)), 20_000)
            payload = json.loads(self.rfile.read(length) or b"{}")
        except (ValueError, json.JSONDecodeError):
            return self._json(400, {"error": "Invalid JSON."})
        messages = clean_messages(payload.get("messages"))
        if not messages:
            return self._json(400, {"error": "Send a non-empty question."})

        for model in MODELS:
            try:
                answer = call_groq(model, messages)
                print(f"    -> answered by {model}")
                return self._json(200, {"answer": answer, "model": model})
            except urllib.error.HTTPError as e:
                print(f"    -> {model} failed: HTTP {e.code}")
                if e.code < 500 and e.code != 429:
                    break
            except Exception as e:  # timeouts, empty answers
                print(f"    -> {model} failed: {e}")
        return self._json(503, {"error": "The AI is busy right now."})


if __name__ == "__main__":
    print(f"Groq key loaded: {'yes' if GROQ_KEY else 'NO'} | Web3Forms key loaded: {'yes' if WEB3FORMS_KEY else 'NO'}")
    print(f"Portfolio running at  http://127.0.0.1:{PORT}   (Ctrl+C to stop)")
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
