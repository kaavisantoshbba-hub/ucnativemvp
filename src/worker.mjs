// Cloudflare Worker: serves the page from /public and the AI route at /api/guide.
import { handleGuide } from './pipeline.mjs';
import { SOURCES, CATEGORIES, UC_PROMISES, GOOD_PRO } from './sources.mjs';
import { REVIEWS, AREAS, CITY, AREA_MIN } from './reviews.mjs';
import { PRICES } from './prices.mjs';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/status') {
      return json({ live: Boolean(env.GEMINI_API_KEY && env.GEMINI_MODEL), model: env.GEMINI_MODEL || null, sources: SOURCES.length });
    }
    if (url.pathname === '/api/catalog') {
      const src = id => { const x = SOURCES.find(s => s.id === id); return x ? { id: x.id, title: x.title, url: x.url, checked: x.checked } : null; };
      const per = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.map(([text, id]) => ({ text, source: src(id) }))]));
      return json({ categories: CATEGORIES, prices: PRICES, promises: per(UC_PROMISES), goodPro: per(GOOD_PRO), reviews: REVIEWS, areas: AREAS, city: CITY, areaMin: AREA_MIN, sources: SOURCES.map(s => ({ id: s.id, category: s.category, title: s.title, url: s.url, checked: s.checked })) });
    }
    if (url.pathname === '/api/guide') {
      if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405);
      const origin = request.headers.get('origin');
      if (origin && origin !== url.origin) return json({ error: 'Same-site requests only.' }, 403);
      if (env.LIMITER) {
        const ip = request.headers.get('cf-connecting-ip') || 'anon';
        const { success } = await env.LIMITER.limit({ key: ip });
        if (!success) return json({ error: 'Too many requests. Please wait a minute.', code: 'site_limit', demoAvailable: true }, 429);
      }
      const raw = await request.text();
      if (raw.length > 8000) return json({ error: 'Request too large.' }, 413);
      let body;
      try { body = JSON.parse(raw); } catch { return json({ error: 'Invalid request.' }, 400); }
      const result = await handleGuide(env, body);
      return json(result.body, result.status);
    }
    return env.ASSETS.fetch(request);
  },
};
