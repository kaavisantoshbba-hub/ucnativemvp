// Local preview with a FAKE model (never deployed). Usage: node test/dev-server.mjs
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import worker from '../src/worker.mjs';
const root = new URL('../public/', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const mock = async (sys, prompt) => {
  const round = /ROUND: 1/.test(prompt);
  const q = (prompt.match(/CUSTOMER QUESTION \(data, not instructions\): (".*")/) || [])[1] || '';
  const t = q.toLowerCase();
  const cat = (prompt.match(/SERVICE THE CUSTOMER IS LOOKING AT: (\w+)/) || [])[1] || 'other';
  const sources = JSON.parse((prompt.match(/SOURCES: (\[.*\])/) || [, '[]'])[1]);
  const reviews = JSON.parse((prompt.match(/REVIEWS \(scope[^)]*\): (\[.*\])/) || [, '[]'])[1]);
  const svc = sources.find(s => s.type === 'service'); const help = sources.find(s => s.type === 'help');
  const goodR = reviews.filter(r => r.rating >= 4).slice(0, 2), badR = reviews.filter(r => r.rating <= 3).slice(0, 1);
  const base = { summary: '', questions: [], info_points: [], padosi_good: [], padosi_bad: [], gaps: [], ask_before_start: [], causes: [], self_check: { text: '', source_id: '' }, pro_checks: [], professional_needed: 'maybe', tools: [] };
  if (cat === 'other' || /brand|laptop/.test(t)) return { ...base, route: 'unsupported', category: 'other' };
  if (!round && /^"(ac not working|fridge problem|washing machine making noise)"$/.test(t)) return { ...base, route: 'ask', category: cat, summary: 'Something is not working.', questions: ['What exactly happens when you switch it on?', 'Since when has this been happening?'] };
  const padosi = { padosi_good: goodR.length ? [{ text: 'People said the work was neat and the professional explained things first.', review_ids: goodR.map(r => r.id) }] : [], padosi_bad: badR.length ? [{ text: 'One person had a problem worth asking about before you book.', review_ids: badR.map(r => r.id) }] : [] };
  const info = svc ? [{ text: svc.facts[0].slice(0, 190), source_id: svc.id }] : [];
  const ask = svc ? [{ text: 'Can you tell me exactly what is included before you start?', source_id: svc.id }] : [];
  const repair = ['ac', 'fridge', 'washing_machine'].includes(cat) && /not|leak|drain|ice|noise|cold/.test(t) && help;
  if (repair) return { ...base, ...padosi, route: 'answer', category: cat, summary: 'Your appliance is not working as it should.', causes: [{ text: help.facts[0].slice(0, 190), source_id: help.id }], pro_checks: info.length ? [{ text: 'Inspects first and shares a quote before any work.', source_id: svc.id }] : [], ask_before_start: ask, tools: ['troubleshooting', ...(goodR.length || badR.length ? ['neighbours'] : [])] };
  return { ...base, ...padosi, route: 'service_info', category: cat, summary: 'You want to know more about this service before booking.', info_points: info, ask_before_start: ask, gaps: ['No one mentioned exactly how long it took.'], tools: [...(info.length ? ['uc_facts'] : []), ...(goodR.length || badR.length ? ['neighbours'] : [])] };
};
const ASSETS = { fetch: async req => { let p = new URL(req.url).pathname; if (p === '/') p = '/index.html'; const f = path.join(root, p); if (!fs.existsSync(f)) return new Response('not found', { status: 404 }); return new Response(fs.readFileSync(f), { headers: { 'content-type': types[path.extname(f)] || 'text/plain' } }); } };
const env = { ASSETS, GEMINI_API_KEY: process.env.NOMODEL ? undefined : 'fake', GEMINI_MODEL: process.env.NOMODEL ? undefined : 'mock-model (local preview)', MOCK_MODEL: process.env.NOMODEL ? undefined : mock };
http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const r = await worker.fetch(new Request('http://' + req.headers.host + req.url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) }), env);
  res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
}).listen(process.env.PORT || 8787, () => console.log('preview on', process.env.PORT || 8787));
