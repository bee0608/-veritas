# Veritas AI

A multi-page misinformation review tool. Separate modules review text, images, audio and video (four sampled frames). Each result shows a classification, a confidence estimate, the details that drove the verdict, and steps for verifying primary sources. Plain HTML, CSS and JavaScript, no build step.

- **Text**: paste an article or post.
- **Image**: upload a picture, optionally with the claim attached to it.
- **Audio**: upload a recording (transcribed with OpenAI Whisper) or paste a transcript.
- **Video**: upload a video; four frames are captured in your browser and reviewed in order.

## Run locally

    python3 -m http.server 8000

Open http://localhost:8000, click **AI settings**, and paste your OpenAI API key (default provider). It is kept in your browser only.

## Deploy on GitHub Pages

1. Create a repository and push everything in this folder to `main`.
2. Settings → Pages → "Deploy from a branch" → `main` and `/ (root)` → Save.
3. Open the URL GitHub shows. Visitors can now use the site by entering their own key in **AI settings**.

## Let visitors use the site without a key (recommended for a public site)

Never put your OpenAI key in the repository. Instead, keep it in a free Cloudflare Worker that forwards requests:

1. Install Wrangler and sign in: `npm i -g wrangler` then `wrangler login`.
2. Edit `worker/wrangler.toml` and set `ALLOWED_ORIGIN` to your Pages origin, for example `https://yourname.github.io`.
3. From the `worker` folder run:

        wrangler secret put OPENAI_API_KEY
        wrangler deploy

   Paste the key when asked. Wrangler prints the worker URL.
4. Put that URL in `config.js` as `proxy`, commit and push. The **AI settings** button disappears and everything works with no key on the page.
5. In your OpenAI dashboard set a monthly spend limit. The worker only allows the chat and transcription endpoints, a short list of models and one origin, but anyone who opens your site can use your quota.

## Other providers

| Provider | Setting | Notes |
| --- | --- | --- |
| OpenAI | Provider: OpenAI | Default model `gpt-4o-mini`. Supports images and audio transcription. |
| OpenAI-compatible | Provider: OpenAI, set a base URL | OpenRouter, Groq and similar, for example `https://openrouter.ai/api/v1`. |
| Ollama | Base URL `http://localhost:11434/v1` | Start it with `OLLAMA_ORIGINS=*`. Use a vision model for images. No transcription. |
| Anthropic (Claude) | Provider: Anthropic | Default model `claude-sonnet-5-5`. Paste a transcript for audio. |

## Files

- `index.html`: page shell, nav and settings dialog
- `styles.css`: design and textures
- `app.js`: pages, modules, results and history
- `ai.js`: provider calls, image preparation, transcription, settings
- `config.js`: deployment settings (proxy URL)
- `worker/`: optional Cloudflare Worker proxy that keeps the API key secret

The AI cannot browse the web. Its verdicts are assessments, not proof. Confirm important claims with primary sources.
