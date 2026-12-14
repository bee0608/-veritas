// Cloudflare Worker: forwards Veritas AI requests to OpenAI so the API key stays on the server.
// Secrets/vars (set in Cloudflare, never in code): OPENAI_API_KEY (secret), ALLOWED_ORIGIN (e.g. https://yourname.github.io)
const OPENAI = 'https://api.openai.com/v1';
const ALLOWED_MODELS = ['gpt-4o-mini', 'gpt-4o', 'whisper-1'];
const MAX_BYTES = 30 * 1024 * 1024;

export default {
  async fetch(req, env) {
    const allowed = env.ALLOWED_ORIGIN || '*';
    const cors = {
      'Access-Control-Allow-Origin': allowed,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type',
      'Vary': 'Origin'
    };
    const reply = (status, msg) => new Response(JSON.stringify({ error: { message: msg } }), { status, headers: { ...cors, 'content-type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (allowed !== '*' && req.headers.get('Origin') !== allowed) return reply(403, 'Origin not allowed.');
    if (!env.OPENAI_API_KEY) return reply(500, 'Server is missing OPENAI_API_KEY.');
    const path = new URL(req.url).pathname;
    if (req.method !== 'POST' || (path !== '/chat/completions' && path !== '/audio/transcriptions')) return reply(404, 'Not found.');
    if (Number(req.headers.get('content-length') || 0) > MAX_BYTES) return reply(413, 'Request too large.');

    let body, ct = req.headers.get('content-type') || '';
    if (path === '/chat/completions') {
      let j; try { j = await req.json(); } catch (e) { return reply(400, 'Invalid JSON.'); }
      if (!ALLOWED_MODELS.includes(j.model)) j.model = 'gpt-4o-mini';
      j.max_tokens = Math.min(Number(j.max_tokens) || 1500, 1500);
      body = JSON.stringify(j); ct = 'application/json';
    } else {
      body = await req.arrayBuffer();
    }
    const up = await fetch(OPENAI + path, { method: 'POST', headers: { authorization: 'Bearer ' + env.OPENAI_API_KEY, 'content-type': ct }, body });
    return new Response(up.body, { status: up.status, headers: { ...cors, 'content-type': up.headers.get('content-type') || 'application/json' } });
  }
};
