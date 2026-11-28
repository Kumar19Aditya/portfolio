/**
 * Cloudflare Worker entry point.
 *
 * - Static site: everything in ./public is served automatically as Worker static assets.
 *   This code only runs for paths that are not a file in ./public.
 * - POST /api/chat : AI "Ask my resume" chatbot (src/chat.js)
 * - GET  /config.js: runtime settings for the page, from the Worker's variables/secrets
 */
import { handleChat, json } from './chat.js';

function configScript(env) {
  const cfg = {
    chatEndpoint: env.GROQ_API_KEY ? '/api/chat' : '',
    // Web3Forms keys are public by design (they can only send mail to the owner).
    web3formsKey: env.WEB3FORMS_ACCESS_KEY || '',
  };
  return new Response(`window.APP_CONFIG = ${JSON.stringify(cfg)};\n`, {
    headers: { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/chat') {
      if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405);
      return handleChat(request, env);
    }
    if (pathname === '/config.js') return configScript(env);

    // Anything else: hand back to the static assets (also gives a proper 404).
    return env.ASSETS.fetch(request);
  },
};
