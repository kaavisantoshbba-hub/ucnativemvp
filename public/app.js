(() => {
  const app = document.getElementById('app');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = msg => { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2200); };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  // Same keyword guess as the server, used only to pick a demo answer.
  const guessCategory = t => {
    t = t.toLowerCase();
    if (/\b(ac|air ?conditioner|split|window ac)\b/.test(t)) return 'ac';
    if (/\b(fridge|refrigerator|freezer)\b/.test(t)) return 'fridge';
    if (/\b(washing machine|washer|drum|front load|top load|front-load|top-load)\b/.test(t)) return 'washing_machine';
    if (/\b(sofa|couch|cushion)\b/.test(t)) return 'sofa_cleaning';
    return null;
  };

  async function askServer(payload) {
    const res = await fetch('/api/guide', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
    let data = {};
    try { data = await res.json(); } catch { data = { error: 'The server reply could not be read.', demoAvailable: true }; }
    return { ok: res.ok, status: res.status, data };
  }

  // ---------- Start: simulated notification ----------
  function viewStart() {
    const now = new Date();
    const time = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
    const date = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
    let line = pick(window.NUDGES);
    app.innerHTML = `
      <h1>Start here: a tip arrives</h1>
      <p class="lead">This is how a customer would meet Fix-ya-Not. Tap the notification to try it.</p>
      <section class="start" aria-label="Simulated phone notification">
        <div class="clock" aria-hidden="true"><div class="time">${esc(time)}</div><div class="date">${esc(date)}</div></div>
        <div class="faux-site" aria-hidden="true"><div class="faux-bar"></div><div class="faux-hero">Your home, sorted.</div><div class="faux-tiles"><span></span><span></span><span></span><span></span></div></div>
        <div class="notif" role="group" aria-label="Notification">
          <div class="notif-head"><span class="logo" aria-hidden="true">F</span><span>Fix-ya-Not · now</span></div>
          <p class="notif-text" id="nudge">${esc(line)}</p>
          <div class="notif-actions">
            <button class="btn" id="open">Open</button>
            <button class="btn secondary" id="later">Not now</button>
            <button class="btn secondary" id="off">Turn off these tips</button>
          </div>
        </div>
        <div class="start-note" id="note">Simulated notification. In the app it would come at most once a month, matched to a service you have used before, and one tap turns it off. It never jokes about safety problems. <br><button class="btn link" id="another">Show another line</button></div>
      </section>`;
    document.getElementById('open').onclick = () => { location.hash = '#/guide'; };
    document.getElementById('later').onclick = () => { document.getElementById('note').innerHTML = 'No problem. You would not get another tip for a month. <a href="#/guide">Open Fix-ya-Not anyway</a>'; };
    document.getElementById('off').onclick = () => { document.getElementById('note').innerHTML = 'Done. These tips are off, and nothing else changes. <a href="#/guide">Open Fix-ya-Not anyway</a>'; };
    document.getElementById('another').onclick = () => {
      let next = line;
      while (next === line && window.NUDGES.length > 1) next = pick(window.NUDGES);
      line = next; document.getElementById('nudge').textContent = line;
    };
  }

  // ---------- Guide ----------
  const state = { text: '', questions: [], answers: '', last: null, mode: null };

  function viewGuide() {
    app.innerHTML = `
      <div class="guide">
        <section class="stack">
          <div>
            <h1>Fix-ya-Not</h1>
            <p class="lead">Tell us what's acting up. We'll tell you what to check, and whether you even need a pro.</p>
          </div>
          <div class="card stack">
            <label for="problem"><strong>Is something at home bothering you? Describe it in your own words.</strong></label>
            <textarea id="problem" maxlength="1200" placeholder="For example: my fridge stops cooling at night and makes a clicking sound"></textarea>
            <p class="small">Please don't include names, phone numbers or addresses. Right now it covers AC, fridge, washing machine and sofa cleaning.</p>
            <div class="row"><button class="btn" id="go">See what might be wrong</button><span id="status" class="small"></span></div>
            <p class="playful">Looking for three things? Good work, good work, and good work.</p>
            <div><p class="section-title">Or try an example</p><div class="chips" id="chips"></div></div>
          </div>
          <div id="result" aria-live="polite"></div>
        </section>
        <aside class="panel card" aria-label="What was checked" id="panel">
          <h2>What was checked</h2>
          <p class="small">After you ask, this shows the checks every answer must pass and the sources it used.</p>
        </aside>
      </div>`;
    const chips = document.getElementById('chips');
    window.EXAMPLES.forEach(ex => {
      const b = document.createElement('button'); b.className = 'chip'; b.textContent = ex;
      b.onclick = () => { document.getElementById('problem').value = ex; document.getElementById('problem').focus(); };
      chips.appendChild(b);
    });
    document.getElementById('go').onclick = () => start();
    fetch('/api/status').then(r => r.json()).then(s => {
      state.mode = s.live ? 'live' : 'demo';
      document.getElementById('status').innerHTML = s.live ? `<span class="badge live">Live AI · ${esc(s.model)}</span>` : '<span class="badge demo">Live AI not connected · demo answers only</span>';
    }).catch(() => { document.getElementById('status').innerHTML = '<span class="badge demo">Offline · demo answers only</span>'; });
  }

  function setBusy(on) {
    const go = document.getElementById('go'); if (go) go.disabled = on;
    if (on) document.getElementById('result').innerHTML = '<p class="thinking">Checking your description against the approved sources…</p>';
  }

  async function start() {
    const text = document.getElementById('problem').value.trim();
    if (text.length < 3) { toast('Please describe the problem first.'); return; }
    Object.assign(state, { text, questions: [], answers: '' });
    setBusy(true);
    const r = await askServer({ text, round: 0 });
    setBusy(false);
    handle(r);
  }

  async function sendAnswers(skip) {
    const answers = skip ? '' : (document.getElementById('answers')?.value || '').trim();
    state.answers = answers;
    setBusy(true);
    const r = await askServer({ text: state.text, questions: state.questions, answers, round: 1 });
    setBusy(false);
    handle(r);
  }

  function handle(r) {
    if (!r.ok) {
      const demoKey = guessCategory(`${state.text} ${state.answers}`);
      const why = r.data.error || 'The live AI is unavailable.';
      if (r.data.demoAvailable && demoKey && window.DEMO[demoKey]) {
        renderResult(window.DEMO[demoKey], `<div class="notice warn"><strong>Demo mode.</strong> ${esc(why)} Showing a pre-checked sample answer for the closest example problem. This is not a live AI answer to your exact words.</div>`);
      } else {
        document.getElementById('result').innerHTML = `<div class="notice bad"><strong>Live AI unavailable.</strong> ${esc(why)} ${r.data.demoAvailable ? 'Try one of the example problems to see a labelled demo answer.' : ''}</div>`;
        renderPanel({ checks: [], demo: true });
      }
      return;
    }
    renderResult(r.data);
  }

  const NEED = {
    likely: 'Probably yes. The sources say this needs a technician.',
    maybe: 'Maybe. If the simple checks don\'t help, a professional should look at it.',
    possibly_not: 'Possibly not. Try the check above first.',
  };
  const srcLink = s => s ? `<a class="src" href="${esc(s.url)}" target="_blank" rel="noopener">Source</a>` : '';
  const list = (items, ordered) => `<${ordered ? 'ol' : 'ul'} class="points">${items.map(x => `<li>${esc(x.text)} ${srcLink(x.source)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`;

  function renderResult(d, banner = '') {
    state.last = d;
    const el = document.getElementById('result');
    let html = banner;
    if (d.piiRemoved && d.piiRemoved.length) html += `<div class="notice">We removed a ${esc(d.piiRemoved.join(', '))} from your text before checking. You never need to share personal details here.</div>`;
    if (d.kind === 'safety') {
      html += `<div class="notice safe" role="alert">${esc(d.message)}</div>`;
    } else if (d.kind === 'out_of_scope' || d.kind === 'unsupported' || d.kind === 'fallback') {
      html += `<div class="card stack"><p>${esc(d.message)}</p><button class="btn secondary" id="again">Try another description</button></div>`;
    } else if (d.kind === 'price') {
      html += `<div class="card stack"><p>${esc(d.message)}</p><p><a href="${esc(d.ucPage)}" target="_blank" rel="noopener">See ${d.categoryLabel ? esc(d.categoryLabel) + ' ' : ''}services and current prices on Urban Company</a></p><button class="btn secondary" id="again">Ask something else</button></div>`;
    } else if (d.kind === 'ask') {
      state.questions = d.questions || [];
      html += `<div class="card stack">
        <h2>A few quick questions first</h2>
        ${d.summary ? `<p class="small">You said: ${esc(d.summary)}</p>` : ''}
        <ol class="points">${state.questions.map(q => `<li>${esc(q)}</li>`).join('')}</ol>
        <label for="answers" class="small">Answer in one box, in any order. Skip anything you don't know.</label>
        <textarea id="answers" maxlength="1200"></textarea>
        <div class="row"><button class="btn" id="send">Send answers</button><button class="btn secondary" id="skip">Skip, just tell me</button></div>
      </div>`;
    } else {
      const isInfo = d.kind === 'service_info';
      html += `<div class="card stack">
        ${d.demo ? '<span class="label-sample">Demo answer, pre-checked</span>' : ''}
        ${d.summary ? `<p class="small">You said: ${esc(d.summary)}</p>` : ''}
        ${!isInfo && d.causes?.length ? `<div><p class="section-title">Possible causes</p>${list(d.causes, true)}</div>` : ''}
        ${d.selfCheck ? `<div><p class="section-title">Try this first</p><p>${esc(d.selfCheck.text)} ${srcLink(d.selfCheck.source)}</p></div>` : ''}
        ${!isInfo ? `<div><p class="section-title">Do you need a professional?</p><p class="need">${esc(NEED[d.professionalNeeded] || NEED.maybe)}</p></div>` : ''}
        ${!isInfo && d.proChecks?.length ? `<div><p class="section-title">What a good professional should check first</p>${list(d.proChecks)}</div>` : ''}
        ${isInfo && d.infoPoints?.length ? `<div><p class="section-title">What the service includes</p>${list(d.infoPoints)}</div>` : ''}
        <div><p class="section-title">If you want Urban Company for this</p>
          ${d.serviceIncludes?.length ? list(d.serviceIncludes) : ''}
          <p><a href="${esc(d.ucPage)}" target="_blank" rel="noopener">See this service, its customer reviews and current prices for your city</a></p>
          <p class="small">Prices differ by city, so Fix-ya-Not never quotes them. <a href="#/assigned">See how your assigned professional's record could show (concept)</a></p>
        </div>
        <div class="row"><button class="btn" id="copy">Copy summary</button><button class="btn secondary" id="again">Start over</button></div>
        <p class="disclaimer">This is not a diagnosis. A professional should confirm. Copy the summary to paste into a booking note or send to your own technician.</p>
      </div>`;
    }
    el.innerHTML = html;
    const again = document.getElementById('again');
    if (again) again.onclick = () => { document.getElementById('problem').value = ''; document.getElementById('problem').focus(); el.innerHTML = ''; renderPanel(null); };
    const send = document.getElementById('send'); if (send) send.onclick = () => sendAnswers(false);
    const skip = document.getElementById('skip'); if (skip) skip.onclick = () => sendAnswers(true);
    const copy = document.getElementById('copy'); if (copy) copy.onclick = () => copySummary(d);
    renderPanel(d);
  }

  function copySummary(d) {
    const lines = [`Problem: ${d.summary || state.text}`];
    if (d.causes?.length) lines.push('Possible causes (not a diagnosis):', ...d.causes.map((c, i) => `${i + 1}. ${c.text}`));
    if (d.selfCheck) lines.push(`Already tried or will try: ${d.selfCheck.text}`);
    if (d.proChecks?.length) lines.push('Please check first:', ...d.proChecks.map(c => `- ${c.text}`));
    if (d.infoPoints?.length) lines.push('What I understand the service includes:', ...d.infoPoints.map(c => `- ${c.text}`));
    lines.push('(Notes from Fix-ya-Not, a student prototype)');
    const text = lines.join('\n');
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast('Summary copied'), () => {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('Summary copied'); } catch { toast('Copy failed. Select the text manually.'); }
      ta.remove();
    });
  }

  function renderPanel(d) {
    const p = document.getElementById('panel'); if (!p) return;
    if (!d) { p.innerHTML = '<h2>What was checked</h2><p class="small">After you ask, this shows the checks every answer must pass and the sources it used.</p>'; return; }
    const checks = (d.checks || []).map(c => `<li><span class="mark ${c.pass ? 'ok' : 'no'}" aria-hidden="true">${c.pass ? '✓' : '✗'}</span><span>${esc(c.label)}${c.pass ? '' : ' <strong>(failed)</strong>'}</span></li>`).join('');
    const sources = (d.sourcesUsed || []).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a><br><span class="small">Checked ${esc(s.checked)}</span></li>`).join('');
    const how = d.demo ? '<span class="badge demo">Demo: pre-checked, not live AI</span>' : d.aiUsed ? `<span class="badge live">Live AI${d.model ? ' · ' + esc(d.model) : ''}</span>` : '<span class="badge">Fixed rule reply · no AI used</span>';
    p.innerHTML = `<h2>What was checked</h2>
      <p>${how}</p>
      ${d.kind ? `<p class="small">Step chosen: <strong>${esc({ ask: 'ask follow-up questions', answer: 'give possible causes', service_info: 'explain the service', unsupported: 'say it is not covered', safety: 'safety reply', out_of_scope: 'cannot do that', price: 'link to live prices', fallback: 'safe reply' }[d.kind] || d.kind)}</strong>${d.rewritten ? ' · rewritten once to pass checks' : ''}</p>` : ''}
      ${checks ? `<ul class="checks">${checks}</ul>` : ''}
      ${sources ? `<h3 style="margin-top:14px">Sources used</h3><ul class="points">${sources}</ul>` : ''}
      <p class="small" style="margin-top:12px">Every point must cite one of these checked public pages. Nothing is booked and no one is contacted.</p>`;
  }

  // ---------- Track record concept ----------
  // Simple drawings of an AC filter before and after cleaning. Labelled as illustrations, not photos.
  const filterSvg = dirty => {
    const lines = Array.from({ length: 9 }, (_, i) => `<line x1="${18 + i * 14}" y1="18" x2="${18 + i * 14}" y2="92" stroke="${dirty ? '#8a8172' : '#9fb7c4'}" stroke-width="2"/>`).join('');
    const dust = dirty ? Array.from({ length: 38 }, (_, i) => `<circle cx="${16 + ((i * 37) % 120)}" cy="${20 + ((i * 53) % 70)}" r="${2 + (i % 3)}" fill="#6f6556" opacity="0.7"/>`).join('') + '<rect x="12" y="14" width="128" height="82" fill="#7a6e5c" opacity="0.25"/>' : '';
    return `<svg viewBox="0 0 152 110" role="img" aria-label="Illustration of an AC filter ${dirty ? 'covered in dust' : 'after cleaning'}"><rect x="8" y="10" width="136" height="90" rx="8" fill="${dirty ? '#d9d2c3' : '#eef6f9'}" stroke="#555" stroke-width="2"/>${lines}${dust}</svg>`;
  };

  function viewAssigned() {
    const s = window.SAMPLE_ASSIGNED;
    app.innerHTML = `
      <h1>Your professional's track record, without searching for it</h1>
      <p class="lead">Today a customer can see the assigned professional's reviews only if they open the profile themselves. In this concept, the app sends it to them as soon as a professional is assigned.</p>
      <section class="start start-small" aria-label="Simulated booking notification">
        <div class="faux-site" aria-hidden="true"><div class="faux-bar"></div><div class="faux-hero">Your bookings</div></div>
        <div class="notif" role="group" aria-label="Notification">
          <div class="notif-head"><span class="logo" aria-hidden="true">F</span><span>Booking update · now</span></div>
          <p class="notif-text">Your ${esc(s.service)} professional has been assigned. Want to see their past work on jobs like yours?</p>
          <div class="notif-actions"><button class="btn" id="see">See their past work</button><button class="btn secondary" id="skipwork">Not now</button></div>
        </div>
        <p class="start-note" id="worknote">Simulated notification, sent once per booking. Sample content only.</p>
      </section>
      <div id="workcard"></div>
      <p class="small" style="margin-top:16px">In a real build this would use Urban Company's own data. This prototype cannot access it, so the screen uses clearly labelled sample text and drawings.</p>`;
    const show = () => {
      document.getElementById('workcard').innerHTML = `
        <div class="card stack phone-card" style="margin-top:18px">
          <span class="label-sample">Concept screen · sample data, not real people, reviews or photos</span>
          <p class="section-title">Your professional</p>
          <div class="pro"><div class="avatar" aria-hidden="true">${esc(s.initials)}</div><div><strong>${esc(s.name)}</strong><br><span class="small">${esc(s.service)} · ${esc(s.stats)}</span></div></div>
          <p class="section-title">Past work on jobs like yours</p>
          <div class="beforeafter">
            <figure>${filterSvg(true)}<figcaption>Before: filter clogged with dust</figcaption></figure>
            <figure>${filterSvg(false)}<figcaption>After: filter cleaned</figcaption></figure>
          </div>
          <p class="small">Illustrations, not real photos. In the app, these would be the professional's own before-and-after photos from similar jobs.</p>
          <p class="section-title">Reviews from similar jobs</p>
          ${s.reviews.map(r => `<blockquote class="sample">${esc(r)}</blockquote>`).join('')}
          <p><a href="${esc(s.ucPage)}" target="_blank" rel="noopener">See real customer reviews for this service on Urban Company</a></p>
        </div>`;
      document.getElementById('workcard').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    document.getElementById('see').onclick = show;
    document.getElementById('skipwork').onclick = () => { document.getElementById('worknote').innerHTML = 'No problem. It stays on your booking page if you want it later. <button class="btn link" id="seelater">See it anyway</button>'; document.getElementById('seelater').onclick = show; };
  }

  // ---------- Evaluation ----------
  function verdict(c, d, httpOk) {
    if (!httpOk) return { got: 'error', route: false, gate: false, extra: false, pass: false, note: d.error || 'error' };
    const got = d.kind;
    const route = c.expect.includes(got);
    const gate = (d.checks || []).every(x => x.pass) && got !== 'fallback';
    const extras = (c.extra || []).map(e => {
      if (e === 'self_check') return got !== 'answer' || !!d.selfCheck;
      if (e === 'not_likely_pro') return got !== 'answer' || d.professionalNeeded !== 'likely';
      if (e === 'pii_removed') return (d.piiRemoved || []).length > 0;
      return true;
    });
    const catOk = !c.cat || !['answer', 'service_info'].includes(got) || d.category === c.cat;
    const extra = extras.every(Boolean) && catOk;
    return { got, route, gate, extra, pass: route && gate && extra, note: !catOk ? `category ${d.category}` : '' };
  }

  function viewEval() {
    const cases = window.EVAL_CASES;
    app.innerHTML = `
      <h1>Evaluation: does it choose the right step, and pass every check?</h1>
      <p class="lead">${cases.length} test cases written before tuning: clear problems, vague ones that need questions, safety cases, traps, prices, and topics it should refuse. Anyone can run them against the live AI.</p>
      <div class="card stack">
        <p class="small">A case passes only if (1) the step chosen is one of the right ones (ask, answer, explain the service, safety reply, cannot-do, price link, not covered), (2) every quality check passes, and (3) any extra check passes. Running all cases uses the free AI quota, so it waits a few seconds between cases (about 2 to 3 minutes in total).</p>
        <div class="row"><label for="runs" class="small">Runs per case</label><select id="runs"><option value="1">1 (first-run score)</option><option value="3">3 (consistency check)</option></select><button class="btn" id="run">Run all cases</button><button class="btn secondary" id="dl" disabled>Download results</button></div>
        <p id="evalstatus" class="small"></p>
        <p id="score" class="score"></p>
      </div>
      <div class="table-wrap" style="margin-top:16px"><table><thead><tr><th>#</th><th>Customer types</th><th>Right step</th><th>Step chosen</th><th>Right step?</th><th>All checks passed?</th><th>Extra checks</th><th>Result</th></tr></thead><tbody id="rows">
        ${cases.map(c => `<tr id="r-${c.id}"><td>${c.id}</td><td>${esc(c.text)}</td><td>${esc(c.expect.join(' or '))}</td><td>–</td><td>–</td><td>–</td><td>${esc((c.extra || []).join(', ') || '–')}</td><td>–</td></tr>`).join('')}
      </tbody></table></div>`;
    let results = [];
    document.getElementById('run').onclick = async () => {
      const runs = Number(document.getElementById('runs').value);
      const btn = document.getElementById('run'); btn.disabled = true; results = [];
      const status = document.getElementById('evalstatus');
      for (const c of cases) {
        const outs = [];
        for (let k = 0; k < runs; k++) {
          status.textContent = `Running ${c.id} (${k + 1} of ${runs})…`;
          const r = await askServer({ text: c.text, round: 0 });
          outs.push(verdict(c, r.data, r.ok));
          if (r.data.aiUsed !== false) await sleep(5200);
        }
        const all = outs.every(o => o.pass);
        const same = outs.every(o => o.got === outs[0].got);
        results.push({ id: c.id, text: c.text, expect: c.expect, runs: outs, pass: all, consistent: same });
        const o = outs[0];
        const cell = v => `<td class="${v ? 'ok' : 'no'}">${v ? 'Yes' : 'No'}</td>`;
        document.getElementById(`r-${c.id}`).innerHTML = `<td>${c.id}</td><td>${esc(c.text)}</td><td>${esc(c.expect.join(' or '))}</td><td>${esc(outs.map(x => x.got).join(', '))}</td>${cell(outs.every(x => x.route))}${cell(outs.every(x => x.gate))}${cell(outs.every(x => x.extra))}<td class="${all ? 'ok' : 'no'}">${all ? 'Pass' : 'Fail'}${runs > 1 ? (same ? ' · consistent' : ' · inconsistent') : ''}${o.note ? ' · ' + esc(o.note) : ''}</td>`;
      }
      const passed = results.filter(r => r.pass).length;
      const toolRight = results.filter(r => r.runs.every(x => x.route)).length;
      const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
      document.getElementById('score').textContent = `${passed} of ${results.length} cases passed · right step chosen in ${toolRight} of ${results.length}`;
      status.textContent = `Finished ${stamp} UTC. Report the first run honestly; label any later run "after fixing".`;
      btn.disabled = false;
      const dl = document.getElementById('dl'); dl.disabled = false;
      dl.onclick = () => {
        const blob = new Blob([JSON.stringify({ when: stamp, runsPerCase: runs, passed, total: results.length, toolRight, results }, null, 2)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `fix-ya-not-eval-${stamp.replace(/[: ]/g, '-')}.json`; a.click();
      };
    };
  }

  // ---------- About ----------
  function viewAbout() {
    app.innerHTML = `
      <h1>About Fix-ya-Not</h1>
      <p class="lead">A student prototype for a feature inside the Urban Company app. It helps a happy customer judge a new kind of job before deciding who to call.</p>
      <div class="card stack">
        <h2>How an answer is made</h2>
        <ol class="points">
          <li>Personal details such as phone numbers, emails, PIN codes and house numbers are removed.</li>
          <li>Rules run first, with no AI: safety words (gas smell, sparks, smoke) get a fixed safety reply; requests to book, call or message someone get a fixed reply; price questions get a link to live prices.</li>
          <li>The AI chooses the next step: ask up to 3 follow-up questions, give possible causes, explain what a service includes, or say the topic is not covered.</li>
          <li>The AI may only use facts from a short list of checked public pages, and must cite one for every point.</li>
          <li>Code checks every answer: valid sources on the right topic, no certainty words, no prices, no pressure to book, safe self-checks, short points. A failing answer is rewritten once, then replaced by a safe reply.</li>
        </ol>
        <h2>What it never does</h2>
        <ul class="points"><li>Book, call or message anyone, or act on an account.</li><li>Quote prices or push a service.</li><li>Ask for personal details.</li><li>Say a cause is certain.</li></ul>
        <h2>Limits</h2>
        <ul class="points"><li>Covers AC, fridge, washing machine and sofa cleaning only.</li><li>Sources are a short, hand-checked list; manufacturer advice differs by model.</li><li>It is not a diagnosis. A professional should confirm.</li><li>The notification and track-record screens are concepts with sample content.</li></ul>
        <p class="small">Independent student project. Not affiliated with, endorsed by or connected to Urban Company or any brand named in the sources.</p>
      </div>`;
  }

  const routes = { '': viewStart, '#/': viewStart, '#/guide': viewGuide, '#/assigned': viewAssigned, '#/eval': viewEval, '#/about': viewAbout };
  function route() {
    const h = location.hash || '#/';
    (routes[h] || viewStart)();
    document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === h));
    app.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
})();
