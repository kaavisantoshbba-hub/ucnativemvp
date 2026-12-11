// Local preview with a FAKE model (never deployed). Usage: node test/dev-server.mjs
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import worker from '../src/worker.mjs';
const root = new URL('../public/', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const mock = async (sys, prompt) => {
  const round = /ROUND: 1/.test(prompt); const t = prompt.toLowerCase().split('sources:')[0];
  const base = { summary: '', questions: [], ask_before_start: [], causes: [], self_check: { text: '', source_id: '' }, pro_checks: [], professional_needed: 'maybe', service_includes: [], info_points: [] };
  if (/geyser|laptop|brand/.test(t)) return { ...base, route: 'unsupported', category: 'other' };
  if (/sofa/.test(t)) return { ...base, route: 'service_info', category: 'sofa_cleaning', summary: 'You want to know what sofa cleaning includes.', info_points: [{ text: 'Dry vacuuming of the front and back of the sofa.', source_id: 'uc-sofa-cleaning' }, { text: 'The sofa needs about 3 to 4 hours to dry.', source_id: 'uc-sofa-cleaning' }] };
  if (!round && /"(ac not working|fridge problem|washing machine making noise)"/.test(t)) return { ...base, route: 'ask', category: 'ac', summary: 'Something is not working.', questions: ['What exactly happens when you switch it on?', 'Since when has this been happening?', 'When was it last serviced?'] };
  return { ...base, route: 'answer', category: 'fridge', summary: 'Your fridge is not cooling well and has ice build-up.', causes: [{ text: 'Possible cause: ice build-up blocking airflow.', source_id: 'samsung-in-fridge-direct-cool' }, { text: 'Possible cause: the knob is set too low for the weather.', source_id: 'samsung-in-fridge-direct-cool' }], self_check: { text: 'Defrost it fully, then check the knob setting.', source_id: 'samsung-in-fridge-direct-cool' }, pro_checks: [{ text: 'A worn door seal needs a technician.', source_id: 'lg-in-fridge-cooling' }], ask_before_start: [{ text: 'Will you check for ice build-up first?', source_id: 'samsung-in-fridge-direct-cool' }, { text: 'Can I have the old part back if you replace one?', source_id: 'uc-fridge-repair' }], professional_needed: 'possibly_not', service_includes: [{ text: 'Repair starts with a check-up; the visit fee is adjusted in the quote.', source_id: 'uc-fridge-repair' }] };
};
const ASSETS = { fetch: async req => { let p = new URL(req.url).pathname; if (p === '/') p = '/index.html'; const f = path.join(root, p); if (!fs.existsSync(f)) return new Response('not found', { status: 404 }); return new Response(fs.readFileSync(f), { headers: { 'content-type': types[path.extname(f)] || 'text/plain' } }); } };
const env = { ASSETS, GEMINI_API_KEY: process.env.NOMODEL ? undefined : 'fake', GEMINI_MODEL: process.env.NOMODEL ? undefined : 'mock-model (local preview)', MOCK_MODEL: process.env.NOMODEL ? undefined : mock };
http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const r = await worker.fetch(new Request('http://' + req.headers.host + req.url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) }), env);
  res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
}).listen(process.env.PORT || 8787, () => console.log('preview on', process.env.PORT || 8787));
