/**
 * Cloudflare Pages Function: GET /config.js
 * Gives the page its runtime settings from the project's environment variables.
 * Only the Web3Forms key is exposed here; it's a public key by design (it can only send mail to you).
 */
export function onRequestGet({ env }) {
  const cfg = {
    chatEndpoint: env.GROQ_API_KEY ? '/api/chat' : '',
    web3formsKey: env.WEB3FORMS_ACCESS_KEY || '',
  };
  return new Response(`window.APP_CONFIG = ${JSON.stringify(cfg)};
`, {
    headers: { 'Content-Type': 'application/javascript', 'Cache-Control': 'no-store' },
  });
}
