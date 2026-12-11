# Fix-ya-Not

Describe a home problem and see possible causes, what a good professional should check first, and whether you even need one. Concept for a feature inside the Urban Company app. Independent student prototype, not affiliated with Urban Company.

## What's inside

| Path | What it does |
| --- | --- |
| `public/` | The page: start screen with a simulated notification, the guide, the track-record concept, the evaluation page, About |
| `public/data.js` | Nudge lines, example problems, labelled demo answers, the 22 evaluation cases, the sample track-record screen |
| `src/worker.mjs` | Cloudflare Worker: serves the page and `/api/guide` |
| `src/pipeline.mjs` | Removes personal details, rule checks before AI (safety, book/call requests, price questions), the Gemini call, the code quality gate, one rewrite, then a safe reply |
| `src/sources.mjs` | The approved public sources. The AI may only use these facts |
| `src/gemini.mjs` | Gemini API call with a JSON schema |
| `test/test.mjs` | Checks for rules, the gate and the pipeline (fake model) |
| `test/dev-server.mjs` | Local preview with a FAKE model. Never deployed |

## Deploy on Cloudflare (same way as the discovery engine)

1. Make a new GitHub repository (for example `fix-ya-not`) and upload everything in this folder.
2. In Cloudflare: **Workers & Pages → Create → Import a repository**, pick the repo. Build command: leave empty. Deploy command: `npx wrangler deploy`.
3. Add the key as a secret: the Worker → **Settings → Variables and Secrets → Add → Secret**, name `GEMINI_API_KEY`, value = your Google AI Studio key. Never put the key in any file.
4. Check the model name in `wrangler.jsonc` (`gemini-3.5-flash-lite`, the one your engine uses). Change it there if AI Studio shows a different name.
5. If the deploy complains about the rate limiter, change `namespace_id` in `wrangler.jsonc` to another unused number.
6. Open `https://<your-worker>.workers.dev/api/status`. It should say `"live": true`.

## Before you submit

- Open every source in `src/sources.mjs`, confirm each fact, and update its `checked` date.
- Run the Evaluation page once and save the first-run result (Download results). Label any later run "after fixing".
- Test in a private window on a phone and a laptop, and once with the key removed to see demo mode.

## Run checks locally (optional)

```
node test/test.mjs
node test/dev-server.mjs   # preview at http://localhost:8787 with a fake model
```
