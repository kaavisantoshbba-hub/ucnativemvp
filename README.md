# Fix-ya-Not × Padosi Pro-View

Ask about a home service and hear what people near you said, what Urban Company's page says, and what it costs, before you book. Concept for a feature inside the Urban Company app. Independent student prototype, not affiliated with Urban Company.

## What's inside

| Path | What it does |
| --- | --- |
| `public/` | The page: the funny notification, the app home (all services, Padosi Pro-View preview), service pages with four tabs (Services, Reviews, Trust, Fix-ya-Not), demo booking, track record, Evaluation, About |
| `public/data.js` | Notification lines, home tiles, suggested questions, the 24 evaluation cases, sample past work |
| `src/worker.mjs` | Cloudflare Worker: serves the page, `/api/catalog` (prices, sources, sample reviews) and `/api/guide` (the AI) |
| `src/pipeline.mjs` | Removes personal details; rules before AI (gas, electrical, skin reactions, book/call requests, price questions); picks reviews (area, then city, then all); the Gemini call; the code quality gate; one rewrite, then a safe reply; a labelled code-built demo when the AI is unavailable |
| `src/sources.mjs` | Approved public sources (AC, fridge, washing machine, sofa, nails, salon). The AI may only use these facts |
| `src/prices.mjs` | Real "starts at" prices copied by hand from UC's public pages, with page and date. Shown by code only |
| `src/reviews.mjs` | SAMPLE local reviews written for the prototype (not real reviews or people) |
| `src/gemini.mjs` | Gemini API call with a JSON schema |
| `test/test.mjs` | Checks for rules, the review ladder, the gate and the pipeline (fake model) |
| `test/dev-server.mjs` | Local preview with a FAKE model. Never deployed |

## Deploy on Cloudflare (same way as the discovery engine)

1. Make a new GitHub repository (for example `fix-ya-not`) and upload everything in this folder.
2. In Cloudflare: **Workers & Pages → Create → Import a repository**, pick the repo. Build command: leave empty. Deploy command: `npx wrangler deploy`.
3. Add the key as a secret: the Worker → **Settings → Variables and Secrets → Add → Secret**, name `GEMINI_API_KEY`, value = your Google AI Studio key. Never put the key in any file.
4. Check the model name in `wrangler.jsonc` (`gemini-3.5-flash-lite`, the one your engine uses). Change it there if AI Studio shows a different name.
5. If the deploy complains about the rate limiter, change `namespace_id` in `wrangler.jsonc` to another unused number.
6. Open `https://<your-worker>.workers.dev/api/status`. It should say `"live": true`.

## Two links

- Mentors: `https://<your-worker>.workers.dev/` (guided tour, side panel with checks, Evaluation).
- User testers: `https://<your-worker>.workers.dev/?mode=test` (just the app with a short "Try these" tour, no Evaluation or checks panel, still labelled as a prototype).

## Before you submit

- Open every source in `src/sources.mjs` and every price page in `src/prices.mjs`, confirm each fact and price, and update the `checked` dates.
- Run the Evaluation page once and save the first-run result (Download results). Label any later run "after fixing".
- Test in a private window on a phone and a laptop, and once with the key removed to see demo mode.

## Run checks locally (optional)

```
node test/test.mjs
node test/dev-server.mjs   # preview at http://localhost:8787 with a fake model
```
