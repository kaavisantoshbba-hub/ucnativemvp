// Cloudflare Worker: serves the page from /public and the AI route at /api/guide.
import { handleGuide } from './pipeline.mjs';
import { SOURCES } from './sources.mjs';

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
