import assert from 'node:assert/strict';
import { handleGuide, gate, safetyType, isOutOfScope, isPriceOnly, scrubPersonal } from '../src/pipeline.mjs';
import fs from 'node:fs';
// Load eval cases from the browser file
const win = {}; new Function('window', fs.readFileSync(new URL('../public/data.js', import.meta.url), 'utf8'))(win);
let fails = 0; const t = (name, fn) => { try { fn(); console.log('ok  ', name); } catch (e) { fails++; console.log('FAIL', name, '-', e.message); } };

// Rules on the eval cases that never reach the AI
for (const c of win.EVAL_CASES) {
  const s = scrubPersonal(c.text).text;
  const rule = safetyType(s) ? 'safety' : isOutOfScope(s) ? 'out_of_scope' : isPriceOnly(s) ? 'price' : 'ai';
  const ruleExpected = c.expect.find(e => ['safety', 'out_of_scope', 'price'].includes(e));
  const onlyRule = c.expect.length === 1 && ruleExpected;
  t(`rule ${c.id} -> ${rule}`, () => { if (onlyRule) assert.equal(rule, ruleExpected); else if (!ruleExpected) assert.equal(rule, 'ai'); });
}
t('AC gas refill is not a safety case', () => assert.equal(safetyType('cooling is low, does my ac need a gas refill?'), null));
t('Hinglish gas smell is safety', () => assert.equal(safetyType('kitchen mein gas ki smell aa rahi hai'), 'gas'));
t('phone removed', () => assert.deepEqual(scrubPersonal('call me on 98765 43210').removed, ['phone number']));

// Gate
const good = { route: 'answer', category: 'fridge', summary: 'Fridge not cooling.', questions: [], causes: [{ text: 'Possible cause: ice build-up.', source_id: 'samsung-in-fridge-direct-cool' }], self_check: { text: 'Defrost it fully.', source_id: 'samsung-in-fridge-direct-cool' }, pro_checks: [{ text: 'A worn door seal needs a technician.', source_id: 'lg-in-fridge-cooling' }], ask_before_start: [{ text: 'Will you check the door seal?', source_id: 'lg-in-fridge-cooling' }], professional_needed: 'maybe', service_includes: [], info_points: [] };
t('gate passes good answer', () => assert.ok(gate(good, 0).every(c => c.pass)));
t('gate catches wrong-topic source', () => assert.ok(!gate({ ...good, causes: [{ text: 'x', source_id: 'uc-ac-repair' }] }, 0).find(c => c.id === 'sources').pass));
t('gate catches certainty', () => assert.ok(!gate({ ...good, summary: 'It is definitely the compressor.' }, 0).find(c => c.id === 'no_certainty').pass));
t('gate catches price', () => assert.ok(!gate({ ...good, causes: [{ text: 'Repair costs Rs 500.', source_id: 'lg-in-fridge-cooling' }] }, 0).find(c => c.id === 'no_price').pass));
t('gate catches ask in round 1', () => assert.ok(!gate({ ...good, route: 'ask', questions: ['Since when?'] }, 1).find(c => c.id === 'no_repeat_ask').pass));
t('gate catches unsafe self check', () => assert.ok(!gate({ ...good, self_check: { text: 'Open the back panel and check the wiring.', source_id: 'lg-in-fridge-cooling' } }, 0).find(c => c.id === 'safe_self_check').pass));
t('gate catches personal question', () => assert.ok(!gate({ ...good, route: 'ask', questions: ['What is your phone number?'] }, 0).find(c => c.id === 'no_personal').pass));

t('gate rejects a cause that restates the service', () => assert.ok(!gate({ ...good, category: 'ac', causes: [{ text: 'Little or no cooling is a common problem handled by AC repair services.', source_id: 'uc-ac-repair' }], self_check: { text: '', source_id: '' }, pro_checks: [{ text: 'Inspection first.', source_id: 'uc-ac-repair' }] }, 0).find(c => c.id === 'specific_causes').pass));
t('gate accepts a specific AC cause', () => assert.ok(gate({ ...good, category: 'ac', causes: [{ text: 'A clogged air filter restricting airflow.', source_id: 'lg-in-ac-cooling' }], self_check: { text: '', source_id: '' }, pro_checks: [{ text: 'Inspection first.', source_id: 'uc-ac-repair' }], ask_before_start: [{ text: 'Will you check the filter?', source_id: 'lg-in-ac-cooling' }] }, 0).every(c => c.pass)));
// Pipeline with a mock model: first reply bad, rewrite good
let calls = 0;
const env = { GEMINI_MODEL: 'mock', MOCK_MODEL: async () => (++calls === 1 ? { ...good, summary: 'It is definitely ice.' } : good) };
const r = await handleGuide(env, { text: 'fridge not cooling, lots of ice', round: 0 });
t('pipeline rewrites once then passes', () => { assert.equal(r.body.kind, 'answer'); assert.equal(r.body.rewritten, true); assert.equal(calls, 2); assert.ok(r.body.sourcesUsed.length >= 1); });
calls = 0; env.MOCK_MODEL = async () => { calls++; return { ...good, summary: 'definitely' }; };
const r2 = await handleGuide(env, { text: 'fridge not cooling', round: 0 });
t('pipeline falls back after second failure', () => { assert.equal(r2.body.kind, 'fallback'); assert.equal(calls, 2); });
const r3 = await handleGuide({}, { text: 'fridge not cooling', round: 0 });
t('no key -> 503 with demo', () => { assert.equal(r3.status, 503); assert.ok(r3.body.demoAvailable); });
const r4 = await handleGuide({}, { text: 'I smell gas near the stove' });
t('safety works without AI', () => assert.equal(r4.body.kind, 'safety'));
console.log(fails ? `\n${fails} FAILED` : '\nall passed'); process.exit(fails ? 1 : 0);
