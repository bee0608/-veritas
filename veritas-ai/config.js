// Deployment settings. Leave `proxy` empty to make each visitor enter their own API key in "AI settings".
// To let visitors use the site without a key, deploy worker/worker.js (see README) and paste its URL here.
// NEVER put an API key in this file.
window.VERITAS = {
  proxy: '',              // e.g. 'https://veritas-ai-proxy.YOURNAME.workers.dev'
  model: 'gpt-4o-mini'    // model used through the proxy (must be listed in the worker's ALLOWED_MODELS)
};
