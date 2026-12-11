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
    const pool = window.NUDGES_LIVE && window.NUDGES_LIVE.length ? window.NUDGES_LIVE : window.NUDGES;
    let line = pick(pool);
    app.innerHTML = `
      <h1>Start here: a tip arrives</h1>
      <p class="lead">This is how a customer would meet Fix-ya-Not. Tap the notification to try it.</p>
      <section class="start" aria-label="Simulated phone notification">
        <div class="clock" aria-hidden="true"><div class="time">${esc(time)}</div><div class="date">${esc(date)}</div></div>
        <div class="faux-site" aria-hidden="true"><div class="faux-bar"></div><div class="faux-hero">Your home, sorted.</div><div class="faux-tiles"><span></span><span></span><span></span><span></span></div></div>
        <div class="notif slide-in" role="group" aria-label="Notification">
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
    app.insertAdjacentHTML('beforeend', `
      <h2 style="margin-top:28px">Another doorway: right after a good booking</h2>
      <p class="small">Concept screen. Your segment is happiest just after a job goes well, so that is when the app mentions Fix-ya-Not once.</p>
      <div class="card stack done-card">
        <span class="label-sample">Concept screen · sample booking</span>
        <p class="done-title">✓ Your AC service is done</p>
        <p>Thanks for booking. Next time something at home acts up, like a fridge that won't cool, a washing machine that won't drain or a stained sofa, ask Fix-ya-Not first. It tells you what might be wrong and whether you even need a pro.</p>
        <div class="row"><a class="btn" href="#/guide">Open Fix-ya-Not &rarr;</a><button class="btn secondary" id="donelater">Maybe later</button></div>
        <p class="small" id="donenote">Shown once after a completed booking, never as a repeated reminder.</p>
      </div>`);
    document.getElementById('donelater').onclick = () => { document.getElementById('donenote').textContent = 'Okay. It stays in the app menu whenever you need it.'; };
    document.getElementById('open').onclick = () => { location.hash = '#/guide'; };
    document.getElementById('later').onclick = () => { document.getElementById('note').innerHTML = 'No problem. You would not get another tip for a month. <a href="#/guide">Open Fix-ya-Not anyway</a>'; };
    document.getElementById('off').onclick = () => { document.getElementById('note').innerHTML = 'Done. These tips are off, and nothing else changes. <a href="#/guide">Open Fix-ya-Not anyway</a>'; };
    document.getElementById('another').onclick = () => {
      let next = line;
      while (next === line && pool.length > 1) next = pick(pool);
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
        ${d.selfCheck ? `<div id="selfcheck"><p class="section-title">Try this first</p><p>${esc(d.selfCheck.text)} ${srcLink(d.selfCheck.source)}</p></div>` : ''}
        ${!isInfo ? `<div><p class="section-title">Do you need a professional?</p><p class="need">${esc(NEED[d.professionalNeeded] || NEED.maybe)}</p></div>` : ''}
        ${!isInfo && d.proChecks?.length ? `<div><p class="section-title">What a good professional should check first</p>${list(d.proChecks)}</div>` : ''}
        ${!isInfo && d.askBeforeStart?.length ? `<div><p class="section-title">Questions to ask before they start</p>${list(d.askBeforeStart)}<p class="small">These work with any professional, Urban Company or your usual person. They are added to your notes.</p></div>` : ''}
        ${isInfo && d.infoPoints?.length ? `<div><p class="section-title">What the service includes</p>${list(d.infoPoints)}</div>` : ''}
        <div class="uc-card"><p class="section-title">What you'd get from Urban Company for this job</p>
          ${d.ucPromises?.length ? list(d.ucPromises) : (d.serviceIncludes?.length ? list(d.serviceIncludes) : '')}
          <p class="small"><strong>Ask your usual person the same things.</strong> Whoever you choose, you should get this.</p>
          ${!isInfo || d.category === 'sofa_cleaning' ? `<details class="workbox"><summary>See work done by Urban Company professionals on this kind of job (sample)</summary><span class="label-sample">Sample content · illustrations, not real photos or people</span>${workGallery(d.category)}</details>` : ''}
          <p><a href="${esc(d.ucPage)}" target="_blank" rel="noopener">See this service, its customer reviews and current prices for your city</a></p>
          <p class="small">Prices differ by city, so Fix-ya-Not never quotes them. <a href="#/assigned">See how your assigned professional's record could show (concept)</a></p>
        </div>
        <div><p class="section-title">What would you like to do?</p>
          <div class="choices">
            ${d.selfCheck ? `<button class="choice" id="c-diy"><strong>Try it yourself</strong><span>See the safe check above first.</span></button>` : ''}
            <a class="choice" href="#/book"><strong>Book a UC professional (demo)</strong><span>Your notes go with the booking.</span></a>
            <button class="choice" id="copy"><strong>Notes for any technician</strong><span>Copy a summary for your own person or a booking.</span></button>
            ${!isInfo || d.category === 'sofa_cleaning' ? `<button class="choice" id="c-work"><strong>See how UC professionals did this job</strong><span>Before and after, from similar jobs (sample).</span></button>` : ''}
          </div>
        </div>
        <div class="row"><button class="btn secondary" id="again">Start over</button></div>
        <p class="disclaimer">This is not a diagnosis. A professional should confirm. Copy the summary to paste into a booking note or send to your own technician.</p>
      </div>`;
    }
    el.innerHTML = html;
    el.classList.remove('reveal'); void el.offsetWidth; el.classList.add('reveal');
    if (html) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const again = document.getElementById('again');
    if (again) again.onclick = () => { document.getElementById('problem').value = ''; document.getElementById('problem').focus(); el.innerHTML = ''; renderPanel(null); };
    const send = document.getElementById('send'); if (send) send.onclick = () => sendAnswers(false);
    const skip = document.getElementById('skip'); if (skip) skip.onclick = () => sendAnswers(true);
    const copy = document.getElementById('copy'); if (copy) copy.onclick = () => copySummary(d);
    const diy = document.getElementById('c-diy'); if (diy) diy.onclick = () => { const s = document.getElementById('selfcheck'); s.scrollIntoView({ behavior: 'smooth', block: 'center' }); s.classList.remove('flash'); void s.offsetWidth; s.classList.add('flash'); };
    const work = document.getElementById('c-work'); if (work) work.onclick = () => { const b = document.querySelector('details.workbox'); if (b) { b.open = true; b.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
    renderPanel(d);
  }

  function summaryText(d) {
    const lines = [`Problem: ${d.summary || state.text}`];
    if (d.causes?.length) lines.push('Possible causes (not a diagnosis):', ...d.causes.map((c, i) => `${i + 1}. ${c.text}`));
    if (d.selfCheck) lines.push(`Already tried or will try: ${d.selfCheck.text}`);
    if (d.proChecks?.length) lines.push('Please check first:', ...d.proChecks.map(c => `- ${c.text}`));
    if (d.askBeforeStart?.length) lines.push('My questions before you start:', ...d.askBeforeStart.map(c => `- ${c.text}`));
    if (d.infoPoints?.length) lines.push('What I understand the service includes:', ...d.infoPoints.map(c => `- ${c.text}`));
    lines.push('(Notes from Fix-ya-Not, a student prototype)');
    return lines.join('\n');
  }
  function copySummary(d) {
    const text = summaryText(d);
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

  // ---------- Demo booking (nothing is booked) ----------
  const SVC = { ac: 'AC repair', fridge: 'Fridge repair', washing_machine: 'Washing machine check-up', sofa_cleaning: 'Sofa cleaning' };
  function viewBook() {
    const d = state.last && SVC[state.last.category] ? state.last : window.DEMO.ac;
    const cat = d.category;
    const includes = (d.ucPromises && d.ucPromises.length ? d.ucPromises : d.serviceIncludes && d.serviceIncludes.length ? d.serviceIncludes : d.infoPoints || []).slice(0, 4);
    const day = n => { const x = new Date(); x.setDate(x.getDate() + n); return x.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }); };
    app.innerHTML = `
      <h1>Book ${esc(SVC[cat])}</h1>
      <p class="lead">This is how booking would continue inside the app, with your Fix-ya-Not notes passed on.</p>
      <div class="notice warn"><strong>Demo booking:</strong> nothing is booked, paid for, saved or sent to anyone.</div>
      <div class="book-grid">
        <div class="card stack">
          <p class="section-title">Service</p>
          <p><strong>${esc(SVC[cat])}</strong></p>
          ${includes.length ? `<ul class="points">${includes.map(x => `<li>${esc(x.text)}</li>`).join('')}</ul>` : ''}
          <p class="small">See current prices for your city on <a href="${esc(d.ucPage || window.UC_PAGES[cat])}" target="_blank" rel="noopener">Urban Company's page</a>.</p>
          <p class="section-title">Pick a slot (demo)</p>
          <div class="slots" role="radiogroup" aria-label="Demo slots">
            ${[[1, '10:00 AM'], [1, '4:00 PM'], [2, '11:30 AM']].map(([n, h], i) => `<button class="slot${i === 0 ? ' on' : ''}" role="radio" aria-checked="${i === 0}">${esc(day(n))}<br><strong>${esc(h)}</strong></button>`).join('')}
          </div>
        </div>
        <div class="card stack">
          <label for="note"><strong>Note for your professional</strong> <span class="small">(optional)</span></label>
          <textarea id="note" maxlength="1500">${esc(state.last ? summaryText(state.last) : '')}</textarea>
          <label for="dirs"><strong>Directions or anything else</strong> <span class="small">(optional)</span></label>
          <textarea id="dirs" maxlength="500" placeholder="For example: second gate, ring the bell twice, dog at home"></textarea>
          <p class="small">Skip this if you'd rather explain when they arrive. In the demo nothing is stored.</p>
          <button class="btn" id="confirm">Confirm demo booking &rarr;</button>
        </div>
      </div>
      <div id="bookstatus" aria-live="polite"></div>`;
    document.querySelectorAll('.slot').forEach(b => b.onclick = () => { document.querySelectorAll('.slot').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-checked', 'false'); }); b.classList.add('on'); b.setAttribute('aria-checked', 'true'); });
    document.getElementById('confirm').onclick = async () => {
      state.note = document.getElementById('note').value.trim();
      state.dirs = document.getElementById('dirs').value.trim();
      state.bookedCat = cat;
      const st = document.getElementById('bookstatus');
      document.getElementById('confirm').disabled = true;
      st.innerHTML = '<div class="card slide-in"><p class="thinking">Finding a professional near you (demo)…</p></div>';
      await sleep(1400);
      st.innerHTML = `<div class="card slide-in"><p><strong>Booked (demo).</strong> A professional will be assigned shortly.</p></div>
        <div class="notif floating slide-in" role="group" aria-label="Notification">
          <div class="notif-head"><span class="logo" aria-hidden="true">F</span><span>Booking update · now</span></div>
          <p class="notif-text">Your ${esc(SVC[cat].toLowerCase())} professional has been assigned. Want to see their past work on jobs like yours?</p>
          <div class="notif-actions"><a class="btn" href="#/assigned">See their past work &rarr;</a></div>
        </div>`;
      state.booked = true;
      st.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  }

  // ---------- Sample work drawings (illustrations, never photos) ----------
  const dots = (n, x0, y0, w, h, fill, rmax = 3) => Array.from({ length: n }, (_, i) => `<circle cx="${x0 + ((i * 37) % w)}" cy="${y0 + ((i * 53) % h)}" r="${2 + (i % rmax)}" fill="${fill}" opacity="0.75"/>`).join('');
  function drawing(kind, dirty) {
    const frame = (inner, bg) => `<svg viewBox="0 0 152 110" role="img" aria-label="Illustration, ${dirty ? 'before' : 'after'}"><rect x="8" y="10" width="136" height="90" rx="8" fill="${bg}" stroke="#555" stroke-width="2"/>${inner}</svg>`;
    if (kind === 'filter') return frame(Array.from({ length: 9 }, (_, i) => `<line x1="${18 + i * 14}" y1="18" x2="${18 + i * 14}" y2="92" stroke="${dirty ? '#8a8172' : '#9fb7c4'}" stroke-width="2"/>`).join('') + (dirty ? dots(38, 16, 20, 120, 70, '#6f6556') : ''), dirty ? '#d9d2c3' : '#eef6f9');
    if (kind === 'fins') return frame(Array.from({ length: 10 }, (_, i) => `<line x1="16" y1="${20 + i * 8}" x2="136" y2="${20 + i * 8}" stroke="${dirty ? '#3f3a33' : '#a9c2cf'}" stroke-width="${dirty ? 3 : 2}"/>`).join('') + (dirty ? dots(26, 16, 18, 120, 74, '#2d2a25', 2) : ''), dirty ? '#bdb3a3' : '#f1f7fa');
    if (kind === 'ice') return frame(`<rect x="22" y="22" width="108" height="66" rx="4" fill="${dirty ? '#ffffff' : '#e8f2f8'}" stroke="#8fb2c6"/>` + (dirty ? '<path d="M22 40 Q60 28 96 40 T130 36 V22 H22z" fill="#dfeef7" stroke="#9cc0d4"/><path d="M22 88 Q70 70 130 86 V88z" fill="#dfeef7" stroke="#9cc0d4"/>' + dots(18, 30, 26, 96, 56, '#c9e1ef', 3) : '<line x1="40" y1="55" x2="112" y2="55" stroke="#bcd5e3" stroke-dasharray="4 4"/>'), '#f4f8fb');
    if (kind === 'seal') return frame(`<rect x="22" y="18" width="60" height="74" rx="4" fill="#eef1f4" stroke="#777"/><rect x="${dirty ? 90 : 84}" y="18" width="46" height="74" rx="4" fill="#e3e7eb" stroke="#777"/>` + (dirty ? '<line x1="84" y1="20" x2="88" y2="90" stroke="#b3261e" stroke-width="2" stroke-dasharray="3 3"/>' : ''), '#fafbfc');
    if (kind === 'drainfilter') return frame(`<circle cx="76" cy="55" r="34" fill="#e9ecef" stroke="#666" stroke-width="2"/><circle cx="76" cy="55" r="18" fill="#fff" stroke="#888"/>` + (dirty ? dots(22, 50, 34, 52, 42, '#9a9283', 3) + '<circle cx="84" cy="60" r="6" fill="#c9a227" stroke="#8a6d10"/>' : ''), '#f6f7f8');
    if (kind === 'drum') return frame(`<circle cx="76" cy="55" r="38" fill="${dirty ? '#d6d1c6' : '#eef1f4'}" stroke="#666" stroke-width="2"/>` + Array.from({ length: 12 }, (_, i) => `<circle cx="${76 + 24 * Math.cos(i * Math.PI / 6)}" cy="${55 + 24 * Math.sin(i * Math.PI / 6)}" r="2.5" fill="#999"/>`).join('') + (dirty ? dots(20, 48, 28, 56, 54, '#7d7466', 2) : ''), '#f6f7f8');
    if (kind === 'stain') return frame(`<rect x="18" y="40" width="116" height="40" rx="10" fill="#c9d6e3" stroke="#6b7c8d"/><rect x="18" y="24" width="116" height="20" rx="8" fill="#b8c8d8" stroke="#6b7c8d"/>` + (dirty ? '<ellipse cx="70" cy="58" rx="18" ry="9" fill="#8a5a2b" opacity="0.6"/><ellipse cx="80" cy="62" rx="8" ry="5" fill="#6e4420" opacity="0.5"/>' : ''), '#f7f9fb');
    if (kind === 'cushion') return frame(`<rect x="26" y="26" width="46" height="58" rx="12" fill="#e4d8c4" stroke="#8b7b62"/><rect x="80" y="26" width="46" height="58" rx="12" fill="#e4d8c4" stroke="#8b7b62"/>` + (dirty ? dots(30, 28, 28, 96, 54, '#8c8170', 2) : ''), '#faf8f4');
    return frame('', '#f5f6f8');
  }
  function workGallery(cat, ownJobs) {
    const items = (window.SAMPLE_WORK || {})[cat];
    if (!items) return '';
    return `<div class="gallery">${items.map((w, i) => `
      <div class="work"><p class="small"><strong>${ownJobs ? `Past job ${i + 1} (sample)` : esc(w.pro)}</strong></p>
        <div class="beforeafter"><figure>${drawing(w.kind, true)}<figcaption>Before: ${esc(w.before)}</figcaption></figure><figure>${drawing(w.kind, false)}<figcaption>After: ${esc(w.after)}</figcaption></figure></div>
      </div>`).join('')}</div>
      <p class="small">Illustrations, not real photos. In the app these would be real before-and-after photos uploaded by Urban Company professionals for this kind of job.</p>`;
  }

  // ---------- Track record concept ----------
  function viewAssigned() {
    const s = window.SAMPLE_ASSIGNED;
    const cat = state.bookedCat || ((state.last && window.SAMPLE_WORK[state.last.category]) ? state.last.category : s.category);
    const svcName = { ac: 'AC repair', fridge: 'fridge repair', washing_machine: 'washing machine repair', sofa_cleaning: 'sofa cleaning' }[cat];
    app.innerHTML = `
      <h1>Your professional's track record, without searching for it</h1>
      <p class="lead">Today a customer can see the assigned professional's reviews only if they open the profile themselves. In this concept, the app sends it to them as soon as a professional is assigned.</p>
      <section class="start start-small" aria-label="Simulated booking notification">
        <div class="faux-site" aria-hidden="true"><div class="faux-bar"></div><div class="faux-hero">Your bookings</div></div>
        <div class="notif" role="group" aria-label="Notification">
          <div class="notif-head"><span class="logo" aria-hidden="true">F</span><span>Booking update · now</span></div>
          <p class="notif-text">Your ${esc(svcName)} professional has been assigned. Want to see their past work on jobs like yours?</p>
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
          <div class="pro"><div class="avatar" aria-hidden="true">${esc(s.initials)}</div><div><strong>${esc(s.name)}</strong><br><span class="small">${esc(svcName)} · Sample: 4.8 rating from similar jobs</span></div></div>
          <p class="section-title">Past work on jobs like yours</p>
          ${workGallery(cat, true)}
          <p class="section-title">Reviews from similar jobs</p>
          ${(window.SAMPLE_REVIEWS[cat] || s.reviews).map(r => `<blockquote class="sample">${esc(r)}</blockquote>`).join('')}
          ${state.booked && (state.note || state.dirs) ? `<p class="section-title">Your note to the professional</p><pre class="note">${esc([state.note, state.dirs].filter(Boolean).join('\n\n'))}</pre>` : ''}
          <p><a href="${esc((window.UC_PAGES || {})[cat] || s.ucPage)}" target="_blank" rel="noopener">See real customer reviews for this service on Urban Company</a></p>
        </div>`;
      document.getElementById('workcard').insertAdjacentHTML('beforeend', '<div class="next-step"><p><strong>That is the full journey.</strong> See how the AI is tested, or start again.</p><div class="row"><a class="btn" href="#/eval">See the evaluation &rarr;</a><a class="btn secondary" href="#/">Back to start</a></div></div>');
      document.getElementById('workcard').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    document.getElementById('see').onclick = show;
    if (state.booked) { document.querySelector('.start-small').style.display = 'none'; show(); }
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

  const routes = { '': viewStart, '#/': viewStart, '#/guide': viewGuide, '#/assigned': viewAssigned, '#/book': viewBook, '#/eval': viewEval, '#/about': viewAbout };
  function route() {
    const h = location.hash || '#/';
    app.classList.remove('enter'); void app.offsetWidth;
    (routes[h] || viewStart)();
    app.classList.add('enter');
    document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === h));
    app.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
})();
