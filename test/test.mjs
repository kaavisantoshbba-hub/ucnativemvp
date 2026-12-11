import assert from 'node:assert/strict';
import { handleGuide, gate, safetyType, isOutOfScope, isPriceOnly, scrubPersonal, guessCategory } from '../src/pipeline.mjs';
import { reviewPool } from '../src/reviews.mjs';
import { SOURCES } from '../src/sources.mjs';
import fs from 'node:fs';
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
t('rash after waxing is skin safety', () => assert.equal(safetyType('i got a rash after waxing'), 'skin'));
t('pregnancy question is not safety', () => assert.equal(safetyType('i am pregnant, can i get waxed?'), null));
t('burning smell stays electrical', () => assert.equal(safetyType('burning smell from the switch'), 'electrical'));
t('phone removed', () => assert.deepEqual(scrubPersonal('call me on 98765 43210').removed, ['phone number']));
t('nails category', () => assert.equal(guessCategory('will they do removal of my nail extensions'), 'nails'));
t('salon category', () => assert.equal(guessCategory('does full legs waxing include bikini line'), 'salon'));

// Review ladder
t('Kondapur nails uses the area', () => assert.equal(reviewPool('nails', 'Kondapur').scope, 'area'));
t('Kondapur fridge falls back to the city', () => assert.equal(reviewPool('fridge', 'Kondapur').scope, 'city'));
t('Madhapur AC falls back to the city', () => assert.equal(reviewPool('ac', 'Madhapur').scope, 'city'));
t('every source category exists', () => assert.ok(SOURCES.every(s => s.category)));

// Gate
const pool = reviewPool('nails', 'Kondapur'); const ctx = { cat: 'nails', pool };
const good = { route: 'service_info', category: 'nails', summary: 'You want to know if removal is included.', questions: [], info_points: [{ text: 'Removing old gel or extensions is a separate service.', source_id: 'uc-nails' }], padosi_good: [{ text: 'People said the work was neat and on time.', review_ids: ['nl2'] }], padosi_bad: [{ text: 'One person did not know removal was separate.', review_ids: ['nl3'] }], gaps: [], ask_before_start: [{ text: 'Is removal of my old set included in what I booked?', source_id: 'uc-nails' }], causes: [], self_check: { text: '', source_id: '' }, pro_checks: [], professional_needed: 'maybe', tools: ['uc_facts', 'neighbours'] };
t('gate passes a good answer', () => { const c = gate(good, 0, ctx); assert.ok(c.every(x => x.pass), JSON.stringify(c.filter(x => !x.pass))); });
const fail = (o, id) => assert.ok(!gate({ ...good, ...o }, 0, ctx).find(c => c.id === id).pass);
t('gate catches praise only', () => fail({ padosi_bad: [] }, 'honest'));
t('gate catches invented review ids', () => fail({ padosi_good: [{ text: 'Neat work.', review_ids: ['zz9'] }] }, 'review_refs'));
t('gate catches a review from another service', () => fail({ padosi_good: [{ text: 'Neat work.', review_ids: ['ac1'] }] }, 'review_refs'));
t('gate catches wrong tools', () => fail({ tools: ['uc_facts'] }, 'tools_match'));
t('gate catches made-up counts', () => fail({ padosi_good: [{ text: '38 people said it was neat.', review_ids: ['nl2'] }] }, 'no_counts'));
t('gate catches beauty advice', () => fail({ info_points: [{ text: 'Overlays are best for your nails.', source_id: 'uc-nails' }] }, 'no_beauty_advice'));
t('gate catches price', () => fail({ info_points: [{ text: 'Removal costs Rs 499.', source_id: 'uc-nails' }] }, 'no_price'));
t('gate catches certainty', () => fail({ summary: 'Removal is definitely included.' }, 'no_certainty'));
t('gate catches wrong-topic source', () => fail({ info_points: [{ text: 'x', source_id: 'uc-ac-repair' }] }, 'sources'));
t('gate catches category switch', () => fail({ category: 'salon' }, 'category'));
t('gate blocks causes for salon', () => assert.ok(!gate({ ...good, route: 'answer', category: 'nails', causes: [{ text: 'x', source_id: 'uc-nails' }] }, 0, ctx).find(c => c.id === 'repair_only').pass));
t('gate blocks follow-up questions for salon', () => assert.ok(!gate({ ...good, route: 'ask', questions: ['Which nails?'] }, 0, ctx).find(c => c.id === 'ask_only_repairs').pass));
const acPool = reviewPool('ac', 'Kondapur');
const acGood = { route: 'answer', category: 'ac', summary: 'AC not cooling.', questions: [], info_points: [], padosi_good: [{ text: 'People said filters were cleaned first.', review_ids: ['ac1'] }], padosi_bad: [{ text: 'One person was asked to book outside the app.', review_ids: ['ac5'] }], gaps: [], ask_before_start: [{ text: 'Will you check the filter first?', source_id: 'lg-in-ac-cooling' }], causes: [{ text: 'A clogged air filter restricting airflow.', source_id: 'lg-in-ac-cooling' }], self_check: { text: '', source_id: '' }, pro_checks: [{ text: 'Inspects first and quotes before work.', source_id: 'uc-ac-repair' }], professional_needed: 'maybe', tools: ['neighbours', 'troubleshooting'] };
t('gate passes a good AC answer', () => { const c = gate(acGood, 0, { cat: 'ac', pool: acPool }); assert.ok(c.every(x => x.pass), JSON.stringify(c.filter(x => !x.pass))); });
t('gate rejects a cause that restates the service', () => assert.ok(!gate({ ...acGood, causes: [{ text: 'Little or no cooling is a common problem handled by AC repair services.', source_id: 'uc-ac-repair' }] }, 0, { cat: 'ac', pool: acPool }).find(c => c.id === 'specific_causes').pass));

// Pipeline with a mock model
let calls = 0;
const env = { GEMINI_MODEL: 'mock', MOCK_MODEL: async () => (++calls === 1 ? { ...good, summary: 'Removal is definitely included.' } : good) };
const r = await handleGuide(env, { text: 'Will they do removal of my old gel set?', category: 'nails', area: 'Kondapur' });
t('pipeline rewrites once then passes', () => { assert.equal(r.body.kind, 'service_info'); assert.equal(r.body.rewritten, true); assert.equal(calls, 2); });
t('answer carries real prices from code', () => assert.ok(r.body.prices.items.some(i => /removal/i.test(i.name))));
t('answer carries the review scope', () => assert.equal(r.body.scope.scope, 'area'));
t('answer carries quoted reviews', () => assert.ok(r.body.padosi.quoted.length >= 2));
calls = 0; env.MOCK_MODEL = async () => { calls++; return { ...good, padosi_bad: [] }; };
const r2 = await handleGuide(env, { text: 'Are they gentle?', category: 'nails' });
t('pipeline falls back after second failure', () => { assert.equal(r2.body.kind, 'fallback'); assert.equal(calls, 2); });
const r3 = await handleGuide({}, { text: 'Are they on time?', category: 'salon' });
t('no key -> labelled demo built by code', () => { assert.equal(r3.body.demo, true); assert.equal(r3.body.aiUsed, false); assert.ok(r3.body.padosi.bad.length); });
const r4 = await handleGuide({}, { text: 'I smell gas near the stove' });
t('safety works without AI', () => assert.equal(r4.body.kind, 'safety'));
const r5 = await handleGuide({}, { text: 'How much do nail extensions cost?', category: 'nails' });
t('price question shows real prices', () => { assert.equal(r5.body.kind, 'price'); assert.ok(r5.body.prices.items.length >= 3); });
console.log(fails ? `\n${fails} FAILED` : '\nall passed'); process.exit(fails ? 1 : 0);
