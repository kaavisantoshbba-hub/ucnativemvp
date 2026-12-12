(() => {
  const app = document.getElementById('app');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = msg => { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2200); };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // ?mode=test = clean link for user testers: no tour, no side panel, no Evaluation or About menu.
  const TEST = new URLSearchParams(location.search).get('mode') === 'test';
  if (TEST) document.body.classList.add('testmode');

  const state = { cat: null, area: 'Kondapur', chats: {}, last: null, live: null, model: null, note: '', dirs: '', booked: false, bookedCat: null, depth: 0 };
  let C = null; // catalog from /api/catalog

  const SHORT = { ac: 'AC', fridge: 'fridge', washing_machine: 'washing machine', sofa_cleaning: 'sofa cleaning', nails: 'nails', salon: 'salon' };
  const TITLE = { ac: 'AC service & repair', fridge: 'Refrigerator repair', washing_machine: 'Washing machine repair', sofa_cleaning: 'Sofa & carpet cleaning', nails: 'Nail studio for women', salon: 'Salon Prime for women' };
  const ICON = Object.fromEntries(window.HOME_TILES.filter(t => t.cat).map(t => [t.cat, t.icon]));
  const TOOL = { neighbours: ['Padosi Pro-View', 't-nb'], uc_facts: ['UC facts', 't-uc'], troubleshooting: ['Troubleshooting', 't-tr'], prices: ['Prices', 't-pr'], safety: ['Safety rule', 't-sf'] };
  const toolChips = tools => (tools || []).filter(t => TOOL[t]).map(t => `<span class="tool ${TOOL[t][1]}">${TOOL[t][0]}</span>`).join('');
  const srcLink = s => s ? `<a class="src" href="${esc(s.url)}" target="_blank" rel="noopener" title="${esc(s.title)} · checked ${esc(s.checked)}">Source ↗</a>` : '';
  const stars = n => `<span class="stars" aria-label="${n} out of 5">${'★'.repeat(n)}<span class="dim">${'★'.repeat(5 - n)}</span></span>`;

  // Same ladder as the server: your area if enough reviews, then the city, then everything.
  function pool(cat, area = state.area) {
    const all = C.reviews.filter(r => r.cat === cat);
    const near = all.filter(r => r.area === area);
    if (near.length >= C.areaMin) return { scope: 'area', label: `${near.length} reviews near you · ${area}`, reviews: near };
    const city = all.filter(r => r.city === C.city);
    if (city.length >= C.areaMin) return { scope: 'city', label: `Only ${near.length} near you, so using ${city.length} across ${C.city}`, reviews: city };
    return { scope: 'all', label: `All ${all.length} reviews for this service`, reviews: all };
  }

  async function api(path, payload) {
    const res = await fetch(path, payload ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) } : undefined);
    let data = {}; try { data = await res.json(); } catch { data = { error: 'The reply could not be read.' }; }
    return { ok: res.ok, status: res.status, data };
  }

  // ---------- Drawings (illustrations, never photos) ----------
  const dots = (n, x0, y0, w, h, fill, rmax = 3) => Array.from({ length: n }, (_, i) => `<circle cx="${x0 + ((i * 37) % w)}" cy="${y0 + ((i * 53) % h)}" r="${2 + (i % rmax)}" fill="${fill}" opacity="0.75"/>`).join('');
  function drawing(kind, dirty, label) {
    const frame = (inner, bg) => `<svg viewBox="0 0 152 110" role="img" aria-label="${esc(label || `Illustration, ${dirty ? 'before' : 'after'}`)}"><rect x="8" y="10" width="136" height="90" rx="10" fill="${bg}" stroke="#555" stroke-width="1.5"/>${inner}</svg>`;
    if (kind === 'filter') return frame(Array.from({ length: 9 }, (_, i) => `<line x1="${18 + i * 14}" y1="18" x2="${18 + i * 14}" y2="92" stroke="${dirty ? '#8a8172' : '#9fb7c4'}" stroke-width="2"/>`).join('') + (dirty ? dots(38, 16, 20, 120, 70, '#6f6556') : ''), dirty ? '#d9d2c3' : '#eef6f9');
    if (kind === 'fins') return frame(Array.from({ length: 10 }, (_, i) => `<line x1="16" y1="${20 + i * 8}" x2="136" y2="${20 + i * 8}" stroke="${dirty ? '#3f3a33' : '#a9c2cf'}" stroke-width="${dirty ? 3 : 2}"/>`).join('') + (dirty ? dots(26, 16, 18, 120, 74, '#2d2a25', 2) : ''), dirty ? '#bdb3a3' : '#f1f7fa');
    if (kind === 'ice') return frame(`<rect x="22" y="22" width="108" height="66" rx="4" fill="${dirty ? '#ffffff' : '#e8f2f8'}" stroke="#8fb2c6"/>` + (dirty ? '<path d="M22 40 Q60 28 96 40 T130 36 V22 H22z" fill="#dfeef7" stroke="#9cc0d4"/><path d="M22 88 Q70 70 130 86 V88z" fill="#dfeef7" stroke="#9cc0d4"/>' + dots(18, 30, 26, 96, 56, '#c9e1ef', 3) : '<line x1="40" y1="55" x2="112" y2="55" stroke="#bcd5e3" stroke-dasharray="4 4"/>'), '#f4f8fb');
    if (kind === 'seal') return frame(`<rect x="22" y="18" width="60" height="74" rx="4" fill="#eef1f4" stroke="#777"/><rect x="${dirty ? 90 : 84}" y="18" width="46" height="74" rx="4" fill="#e3e7eb" stroke="#777"/>` + (dirty ? '<line x1="84" y1="20" x2="88" y2="90" stroke="#b3261e" stroke-width="2" stroke-dasharray="3 3"/>' : ''), '#fafbfc');
    if (kind === 'drainfilter') return frame(`<circle cx="76" cy="55" r="34" fill="#e9ecef" stroke="#666" stroke-width="2"/><circle cx="76" cy="55" r="18" fill="#fff" stroke="#888"/>` + (dirty ? dots(22, 50, 34, 52, 42, '#9a9283', 3) + '<circle cx="84" cy="60" r="6" fill="#c9a227" stroke="#8a6d10"/>' : ''), '#f6f7f8');
    if (kind === 'drum') return frame(`<circle cx="76" cy="55" r="38" fill="${dirty ? '#d6d1c6' : '#eef1f4'}" stroke="#666" stroke-width="2"/>` + Array.from({ length: 12 }, (_, i) => `<circle cx="${76 + 24 * Math.cos(i * Math.PI / 6)}" cy="${55 + 24 * Math.sin(i * Math.PI / 6)}" r="2.5" fill="#999"/>`).join('') + (dirty ? dots(20, 48, 28, 56, 54, '#7d7466', 2) : ''), '#f6f7f8');
    if (kind === 'stain') return frame(`<rect x="18" y="40" width="116" height="40" rx="10" fill="#c9d6e3" stroke="#6b7c8d"/><rect x="18" y="24" width="116" height="20" rx="8" fill="#b8c8d8" stroke="#6b7c8d"/>` + (dirty ? '<ellipse cx="70" cy="58" rx="18" ry="9" fill="#8a5a2b" opacity="0.6"/><ellipse cx="80" cy="62" rx="8" ry="5" fill="#6e4420" opacity="0.5"/>' : ''), '#f7f9fb');
    if (kind === 'cushion') return frame(`<rect x="26" y="26" width="46" height="58" rx="12" fill="#e4d8c4" stroke="#8b7b62"/><rect x="80" y="26" width="46" height="58" rx="12" fill="#e4d8c4" stroke="#8b7b62"/>` + (dirty ? dots(30, 28, 28, 96, 54, '#8c8170', 2) : ''), '#faf8f4');
    if (kind === 'nails') {
      const fingers = [[38, 34], [60, 26], [82, 24], [104, 30]];
      return frame(`<path d="M26 100 Q24 70 34 58 L118 58 Q130 70 128 100z" fill="#f1d3bf" stroke="#b98d72"/>` + fingers.map(([x, y]) => `<rect x="${x - 8}" y="${y + 6}" width="16" height="40" rx="8" fill="#f1d3bf" stroke="#b98d72"/>` + (dirty ? `<rect x="${x - 6}" y="${y + 8}" width="12" height="9" rx="4" fill="#e9c5b0" stroke="#c19a86"/><path d="M${x - 5} ${y + 10} l4 3 l3 -2" stroke="#c45a6a" stroke-width="2" fill="none"/>` : `<path d="M${x - 7} ${y + 16} Q${x} ${y - 10} ${x + 7} ${y + 16}z" fill="#d94f77" stroke="#a8385a"/>`)).join(''), '#fbf4f1');
    }
    if (kind === 'brows') {
      const brow = (x, flip) => dirty ? dots(16, x, 38, 44, 14, '#4a3a2e', 2) : `<path d="M${x} 50 Q${x + 22} ${flip ? 34 : 34} ${x + 46} 46" stroke="#4a3a2e" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      return frame(`<ellipse cx="76" cy="72" rx="52" ry="30" fill="#f1d3bf"/>` + brow(26) + brow(80, true) + '<ellipse cx="50" cy="66" rx="9" ry="4" fill="#5a4a40"/><ellipse cx="104" cy="66" rx="9" ry="4" fill="#5a4a40"/>', '#fbf4f1');
    }
    return frame('', '#f5f6f8');
  }
  function workGallery(cat, own) {
    const items = window.SAMPLE_WORK[cat] || [];
    return `<div class="gallery">${items.map((w, i) => `
      <div class="work"><p class="small"><strong>${own ? `Past job ${i + 1}` : esc(w.pro.replace(' (sample)', ''))}</strong> <span class="label-sample">Sample</span></p>
        <div class="beforeafter"><figure>${drawing(w.kind, true)}<figcaption>Before: ${esc(w.before)}</figcaption></figure><figure>${drawing(w.kind, false)}<figcaption>After: ${esc(w.after)}</figcaption></figure></div>
      </div>`).join('')}</div>
      <p class="tiny">Illustrations, not real photos. In the app these would be real before-and-after photos from Urban Company professionals.</p>`;
  }

  // ---------- Layout ----------
  function phone(inner, { title = '', back = null, side = '', bottom = true, scene = 'in' } = {}) {
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
    app.innerHTML = `
      <div class="stage">
        <div class="phone" aria-label="App prototype">
          <div class="statusbar" aria-hidden="true"><span>${esc(now)}</span><span>▂▄▆ ◔ 82%</span></div>
          <div class="appbar">
            ${back ? `<a class="back" href="${back}" aria-label="Back">←</a>` : '<span class="appmark" aria-hidden="true">F</span>'}
            <div class="appbar-title">${title}</div>
            <button class="areachip" id="areachip" title="Sample areas for the demo">📍 ${esc(state.area)}</button>
          </div>
          <div class="screen scene-${scene}" id="screen">${inner}</div>
          ${bottom ? `<nav class="bottomnav" aria-label="App sections (prototype)"><a href="#/app" class="${location.hash === '#/app' ? 'on' : ''}">⌂<span>Home</span></a><a href="#/app/s/${state.cat || 'nails'}/fyn">✦<span>Fix-ya-Not</span></a><a href="#/app/assigned/${state.bookedCat || state.cat || 'ac'}">◷<span>Bookings</span></a></nav>` : ''}
        </div>
        <aside class="side" id="side">${side}</aside>
      </div>`;
    document.getElementById('areachip').onclick = () => {
      state.area = state.area === 'Kondapur' ? 'Madhapur' : 'Kondapur';
      toast(`Area changed to ${state.area}, Hyderabad (sample)`);
      route();
    };
  }
  const sideBox = (title, body) => `<div class="card side-card"><h2>${title}</h2>${body}</div>`;

  // ---------- Start: the funny notification ----------
  function viewStart() {
    const now = new Date();
    const time = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
    const date = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
    let n = pick(window.NUDGES);
    app.innerHTML = `
      <h1>Start here: a tip arrives</h1>
      <p class="lead">This is how a happy Urban Company customer would meet Fix-ya-Not. Tap the notification.</p>
      <section class="start" aria-label="Simulated phone notification">
        <div class="clock" aria-hidden="true"><div class="time">${esc(time)}</div><div class="date">${esc(date)}</div></div>
        <div class="faux-site" aria-hidden="true"><div class="faux-bar"></div><div class="faux-hero">Your home, sorted.</div><div class="faux-tiles"><span></span><span></span><span></span><span></span></div></div>
        <div class="notif slide-in" role="group" aria-label="Notification">
          <div class="notif-head"><span class="logo" aria-hidden="true">F</span><span>Fix-ya-Not · now</span></div>
          <p class="notif-text" id="nudge">${esc(n.text)}</p>
          <div class="notif-actions">
            <button class="btn" id="open">Open</button>
            <button class="btn secondary" id="later">Not now</button>
            <button class="btn secondary" id="off">Turn off tips</button>
          </div>
        </div>
        <div class="start-note" id="note">Simulated. In the app it comes at most once a month, about a service you might need, and one tap turns it off. It never jokes about safety problems. <br><button class="btn link" id="another">Show another line</button></div>
      </section>
      <h2 style="margin-top:28px">Another doorway: right after a good booking</h2>
      <div class="card stack done-card">
        <span class="label-sample">Concept screen · sample booking</span>
        <p class="done-title">✓ Your AC service is done</p>
        <p>Glad it went well. Next time you need something new, like nail extensions or a sofa clean, ask Fix-ya-Not first. It tells you what people near you said, what's included and what it costs.</p>
        <div class="row"><a class="btn" href="#/app">Open the app &rarr;</a><button class="btn secondary" id="donelater">Maybe later</button></div>
        <p class="small" id="donenote">Shown once after a completed booking, never as a repeated reminder.</p>
      </div>`;
    document.getElementById('open').onclick = () => { state.cat = n.cat; state.fromNotif = true; location.hash = '#/app'; };
    document.getElementById('later').onclick = () => { document.getElementById('note').innerHTML = 'No problem. No other tip for a month. <a href="#/app">Open the app anyway</a>'; };
    document.getElementById('off').onclick = () => { document.getElementById('note').innerHTML = 'Done. Tips are off, nothing else changes. <a href="#/app">Open the app anyway</a>'; };
    document.getElementById('donelater').onclick = () => { document.getElementById('donenote').textContent = 'Okay. It stays in the app whenever you need it.'; };
    document.getElementById('another').onclick = () => {
      let next = n; while (next === n) next = pick(window.NUDGES);
      n = next; const el = document.getElementById('nudge'); el.classList.remove('swap'); void el.offsetWidth; el.textContent = n.text; el.classList.add('swap');
    };
  }

  // ---------- App home ----------
  function viewHome() {
    const covered = window.HOME_TILES.filter(t => t.cat);
    const others = window.HOME_TILES.filter(t => !t.cat);
    phone(`
      <div class="home">
        <p class="hello">Home services, at home</p>
        <form class="search-box" id="search" role="search"><span aria-hidden="true">🔍</span><input id="sq" type="search" autocomplete="off" placeholder='Search, or ask a question' aria-label="Search services or ask a question"></form>
        <div class="sres" id="sres" aria-live="polite"></div>
        ${state.fromNotif ? `<div class="coach" role="note">👇 <strong>Fix-ya-Not lives here</strong>, and in the <strong>★ Fix-ya-Not</strong> tab of every service.</div>` : ''}
        <section class="ppv-card${state.fromNotif ? ' glow' : ''}" aria-label="Fix-ya-Not">
          <div class="ppv-head"><span class="ppv-badge">New</span><div><p class="ppv-title">Fix-ya-Not</p><p class="ppv-sub">Ask anything before you book. Answers come from Urban Company's page and from people near you.</p></div></div>
          <p class="rot-label">🏘️ Padosi Pro-View · what people near you said</p>
          <div class="ppv-rot" id="rot"></div>
          <button class="btn ppv-btn" id="rotgo">Ask Fix-ya-Not &rarr;</button>
        </section>
        <p class="section-title" style="margin-top:18px">Try it on these</p>
        <div class="tiles">${covered.map(t => `<a class="tile on" href="#/app/s/${t.cat}/fyn"><span class="ti">${t.icon}</span><span>${esc(t.name)}</span></a>`).join('')}</div>
        <p class="section-title" style="margin-top:18px">All services</p>
        <div class="tiles">${others.map(t => `<button class="tile off" data-name="${esc(t.name)}"><span class="ti">${t.icon}</span><span>${esc(t.name)}</span></button>`).join('')}</div>
        <p class="tiny" style="margin-top:12px">Service names as listed on urbancompany.com (India), 12 Dec 2026. Six work in this prototype; the rest are shown for context.</p>
      </div>`, {
      title: '<strong>Home</strong>',
      side: sideBox('What you are seeing', `<ul class="points small"><li>The app home, in our own neutral style (not Urban Company's branding).</li><li><strong>Fix-ya-Not card:</strong> the assistant, with a rotating Padosi Pro-View line (what people near you said, from sample reviews). Tap the 📍 chip to switch area.</li><li>Six services work. Open one to see the four tabs.</li></ul>`),
    });
    document.querySelectorAll('.tile.off').forEach(b => b.onclick = () => toast(`${b.dataset.name} is not in this prototype yet`));
    bindSearch();
    const base = ['nails', 'salon', 'ac', 'sofa_cleaning', 'fridge', 'washing_machine'];
    const cats = state.cat ? [state.cat, ...base.filter(c => c !== state.cat)] : base;
    state.fromNotif = false;
    let i = 0, paused = false, shown = cats[0];
    const card = document.querySelector('.ppv-card');
    ['pointerenter', 'touchstart', 'focusin'].forEach(ev => card.addEventListener(ev, () => { paused = true; }, { passive: true }));
    ['pointerleave', 'focusout'].forEach(ev => card.addEventListener(ev, () => { paused = false; }));
    document.getElementById('rotgo').onclick = () => { location.hash = `#/app/s/${shown}/fyn`; };
    const show = () => {
      if (paused && i > 0) return;
      const cat = cats[i % cats.length]; i++; shown = cat;
      const p = pool(cat); const good = p.reviews.filter(r => r.rating >= 4); const r = good[(i * 3) % good.length];
      const low = p.reviews.filter(x => x.rating <= 3).length;
      const el = document.getElementById('rot'); if (!el) return clearInterval(timer);
      el.innerHTML = `<div class="rot-in"><p class="rot-q">"${esc(r.text)}"</p><p class="rot-meta">${stars(r.rating)} · someone in ${esc(r.area)} · ${esc(SHORT[cat])} <span class="label-sample">Sample</span></p><p class="rot-meta">${esc(p.label)} · ${low} with a heads-up</p></div>`;
      const btn = document.getElementById('rotgo'); if (btn) btn.innerHTML = `Ask Fix-ya-Not about ${esc(SHORT[cat])} &rarr;`;
    };
    show(); const timer = setInterval(show, reduced ? 9000 : 4200);
  }

  // ---------- Home search: finds a service, or turns a question into a Fix-ya-Not question ----------
  const SEARCH_WORDS = {
    ac: ['ac', 'a/c', 'air con', 'aircon', 'air conditioner', 'foam', 'gas refill', 'split', 'window ac'],
    fridge: ['fridge', 'refrigerator', 'freezer', 'ice'],
    washing_machine: ['washing', 'washer', 'laundry', 'drain', 'spin', 'drum'],
    sofa_cleaning: ['sofa', 'couch', 'carpet', 'mattress', 'upholstery'],
    nails: ['nail', 'nails', 'manicure', 'pedicure', 'extension', 'extensions', 'gel', 'polish'],
    salon: ['salon', 'wax', 'waxing', 'facial', 'threading', 'eyebrow', 'brow', 'cleanup', 'hair colour', 'hair color', 'bleach'],
  };
  function searchCat(t) {
    const words = ` ${t.toLowerCase().replace(/[^a-z0-9/ ]/g, ' ')} `;
    let best = null, n = 0;
    for (const [cat, list] of Object.entries(SEARCH_WORDS)) {
      const hits = list.filter(w => words.includes(` ${w} `) || (w.length > 4 && words.includes(w))).length;
      if (hits > n) { n = hits; best = cat; }
    }
    return best;
  }
  function bindSearch() {
    const form = document.getElementById('search'), inp = document.getElementById('sq'), out = document.getElementById('sres');
    if (!form) return;
    const render = () => {
      const t = inp.value.trim();
      if (t.length < 2) { out.innerHTML = ''; return; }
      const low = t.toLowerCase();
      const cat = searchCat(t);
      const tiles = window.HOME_TILES.filter(x => x.name.toLowerCase().includes(low) || (x.cat && x.cat === cat));
      const question = /\?$/.test(t) || t.split(/\s+/).length >= 3;
      let html = '';
      if (cat && question) html += `<a class="sres-ask" href="#/app/s/${cat}/fyn" data-cat="${cat}">✦ Ask Fix-ya-Not about ${esc(SHORT[cat])}: “${esc(t)}”</a>`;
      html += tiles.map(x => x.cat ? `<a class="sres-row" href="#/app/s/${x.cat}/services"><span>${x.icon}</span> ${esc(x.name)}</a>` : `<button class="sres-row off" data-name="${esc(x.name)}"><span>${x.icon}</span> ${esc(x.name)} <em>not in this prototype</em></button>`).join('');
      if (!cat && question) html += `<p class="tiny">Which service is this about? ${Object.keys(SEARCH_WORDS).map(c => `<a class="sres-pick" href="#/app/s/${c}/fyn" data-cat="${c}">${esc(SHORT[c])}</a>`).join(' · ')}</p>`;
      if (!html) html = `<p class="tiny">No service matches “${esc(t)}”. This prototype covers AC, fridge, washing machine, sofa cleaning, nails and salon.</p>`;
      out.innerHTML = html;
      out.querySelectorAll('.sres-row.off').forEach(b => b.onclick = () => toast(`${b.dataset.name} is not in this prototype yet`));
      out.querySelectorAll('.sres-ask, .sres-pick').forEach(a => a.onclick = () => { state.draft = { cat: a.dataset.cat, text: t }; });
    };
    inp.addEventListener('input', render);
    form.onsubmit = e => {
      e.preventDefault(); render();
      const first = out.querySelector('.sres-ask, a.sres-row');
      if (first) { first.click(); location.hash = first.getAttribute('href'); }
    };
  }

  // ---------- Service page with four tabs ----------
  const TABS = [['services', 'Services'], ['reviews', 'Reviews'], ['trust', '★ Trust'], ['fyn', '★ Fix-ya-Not']];
  function viewService(cat, tab) {
    if (!TITLE[cat]) { location.hash = '#/app'; return; }
    state.cat = cat;
    const p = pool(cat);
    phone(`
      <div class="svc-hero"><span class="svc-icon">${ICON[cat]}</span><div><h2 class="svc-title">${esc(TITLE[cat])}</h2><p class="svc-sub">${esc(p.label)} <span class="label-sample">Sample</span></p></div></div>
      <div class="tabs" role="tablist">${TABS.map(([k, l]) => `<a role="tab" class="tab${k === tab ? ' on' : ''}${k === 'fyn' || k === 'trust' ? ' new' : ''}" href="#/app/s/${cat}/${k}" aria-selected="${k === tab}">${l}</a>`).join('')}</div>
      <div class="pane" id="pane"></div>`, { title: esc(SHORT[cat][0].toUpperCase() + SHORT[cat].slice(1)), back: '#/app', bottom: tab !== 'fyn', side: '' });
    ({ services: paneServices, reviews: paneReviews, trust: paneTrust, fyn: paneFyn }[tab] || paneFyn)(cat);
  }

  function priceBlock(pr, compact) {
    if (!pr) return '';
    return `<ul class="prices">${pr.items.map(i => `<li><span>${esc(i.name)}</span><strong>${esc(i.price)}</strong></li>`).join('')}</ul>
      <p class="tiny">Real prices from <a href="${esc(pr.page)}" target="_blank" rel="noopener">${esc(pr.where)}</a>, checked ${esc(pr.checked)}. Prices differ by city and change during sales${compact ? '' : ', so check your city before booking'}.</p>`;
  }

  function paneServices(cat) {
    const pr = C.prices[cat];
    document.getElementById('pane').innerHTML = `
      <div class="stack">
        <p class="section-title">Services and prices</p>
        <ul class="prices big">${pr.items.map((i, k) => `<li><div><span>${esc(i.name)}</span><br><strong>${esc(i.price)}</strong></div><a class="btn small-btn" href="#/app/book/${cat}?i=${k}">Add (demo)</a></li>`).join('')}</ul>
        <p class="tiny">Real prices from <a href="${esc(pr.page)}" target="_blank" rel="noopener">${esc(pr.where)}</a>, checked ${esc(pr.checked)}. Prices differ by city and change during sales.</p>
        <p class="section-title">What Urban Company's page says you get</p>
        <ul class="points">${C.promises[cat].map(x => `<li>${esc(x.text)} ${srcLink(x.source)}</li>`).join('')}</ul>
      </div>`;
    setSide(sideBox('Services tab', '<p class="small">Like today\'s service page, but every price is real, dated and linked to the Urban Company page it came from. Booking is a demo: nothing is booked or paid.</p>'));
  }

  function reviewCard(r) {
    return `<article class="rev"><div class="rev-top">${stars(r.rating)}<span class="small">${esc(r.area)} · ${esc(r.month)}</span></div><p>${esc(r.text)}</p>${r.photo ? `<figure class="rev-photo">${drawing(r.photo, false, 'Photo from review (sample illustration)')}<figcaption>Photo from review · sample illustration</figcaption></figure>` : ''}</article>`;
  }
  function paneReviews(cat) {
    const all = C.reviews.filter(r => r.cat === cat);
    const sets = { near: all.filter(r => r.area === state.area), city: all.filter(r => r.city === C.city), all };
    const draw = which => {
      document.getElementById('revlist').innerHTML = sets[which].length ? sets[which].map(reviewCard).join('') : `<p class="small">No reviews near ${esc(state.area)} yet.</p>`;
      document.querySelectorAll('.filt').forEach(b => b.classList.toggle('on', b.dataset.w === which));
    };
    document.getElementById('pane').innerHTML = `
      <div class="stack">
        <div class="notice warn tiny-notice">Sample reviews written for this prototype, not real Urban Company reviews or people.</div>
        <div class="chips">${[['near', `Near you (${sets.near.length})`], ['city', `${C.city} (${sets.city.length})`], ['all', `All (${all.length})`]].map(([w, l]) => `<button class="chip filt" data-w="${w}">${esc(l)}</button>`).join('')}</div>
        <div id="revlist" class="revlist"></div>
        <p class="small"><a href="${esc(C.categories[cat].ucPage)}" target="_blank" rel="noopener">See real customer reviews on Urban Company ↗</a></p>
      </div>`;
    document.querySelectorAll('.filt').forEach(b => b.onclick = () => draw(b.dataset.w));
    draw(sets.near.length ? 'near' : 'city');
    setSide(sideBox('Reviews tab', '<p class="small">A plain list, like today. Hard to use for a new service: you have to read everything yourself. Fix-ya-Not reads them for you and answers your exact question.</p>'));
  }

  function paneTrust(cat) {
    const pr = C.prices[cat];
    document.getElementById('pane').innerHTML = `
      <div class="stack trust">
        <p class="trust-lead">Why you can rely on us for this, even the first time</p>
        <section><p class="section-title">1 · Past work by our professionals</p>${workGallery(cat)}</section>
        <section><p class="section-title">2 · How pricing works</p>
          <ul class="points">${C.promises[cat].map(x => `<li>${esc(x.text)} ${srcLink(x.source)}</li>`).join('')}</ul>
          ${priceBlock({ items: pr.items.slice(0, 3).map(({ name, price }) => ({ name, price })), page: pr.page, where: pr.where, checked: pr.checked })}</section>
        <section><p class="section-title">3 · What a good professional does first</p>
          <ul class="points">${C.goodPro[cat].map(x => `<li>${esc(x.text)} ${srcLink(x.source)}</li>`).join('')}</ul>
          <p class="small"><strong>Ask your usual person the same things.</strong> Whoever you choose, you should get this.</p></section>
        <a class="btn" href="#/app/s/${cat}/fyn">Ask about your exact job &rarr;</a>
      </div>`;
    setSide(sideBox('★ Trust tab (new)', '<p class="small">Fixed proof, no AI: past work, how pricing works, and what a good professional does first. Every line links to its source.</p>'));
  }

  // ---------- Fix-ya-Not chat ----------
  function paneFyn(cat) {
    const chat = state.chats[cat] || (state.chats[cat] = []);
    document.getElementById('pane').innerHTML = `
      <div class="fyn">
        <div class="fyn-head"><p class="ppv-title dark">Fix-ya-Not <span class="ppv-x">· ask before you book</span></p>
          <p class="small">Every answer shows:</p>
          <div class="parts"><span><span class="tool t-uc">UC facts</span> what Urban Company's page says</span><span><span class="tool t-nb">Padosi Pro-View</span> what people near you said, good and bad</span><span><span class="tool t-pr">Prices</span> real prices from UC's page</span></div></div>
        <div class="msgs" id="msgs" aria-live="polite">
          <div class="msg bot"><p>Ask me anything about <strong>${esc(SHORT[cat])}</strong>. I'll answer from what people near ${esc(state.area)} said and from Urban Company's page, and show you the sources.</p></div>
        </div>
        <div class="chips sugg" id="sugg">${(window.SUGGEST[cat] || []).map(s => `<button class="chip">${esc(s)}</button>`).join('')}</div>
        <form class="composer" id="composer"><textarea id="q" rows="1" maxlength="1200" placeholder="Ask about ${esc(SHORT[cat])}…" aria-label="Your question"></textarea><button class="send" aria-label="Send">➤</button></form>
        <p class="tiny">Please don't include names, phone numbers or addresses.</p>
      </div>`;
    const msgs = document.getElementById('msgs');
    for (const m of chat) msgs.insertAdjacentHTML('beforeend', m.html);
    bindAnswers();
    document.querySelectorAll('#sugg .chip').forEach(b => b.onclick = () => ask(cat, b.textContent));
    const q = document.getElementById('q');
    if (state.draft && state.draft.cat === cat) { q.value = state.draft.text; state.draft = null; setTimeout(() => q.focus(), 50); }
    q.addEventListener('input', () => { q.style.height = 'auto'; q.style.height = Math.min(q.scrollHeight, 120) + 'px'; });
    q.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); document.getElementById('composer').requestSubmit(); } });
    document.getElementById('composer').onsubmit = e => { e.preventDefault(); const v = q.value.trim(); if (v.length < 3) return toast('Type a question first'); q.value = ''; q.style.height = 'auto'; ask(cat, v); };
    setSide(state.last && state.last.category === cat ? checkedPanel(state.last) : sideBox('★ Fix-ya-Not (new)', `<ul class="points small"><li>Fix-ya-Not is the assistant. Padosi Pro-View is the part of each answer that shows what people near you said. For each question it picks the right sources: <span class="tool t-nb">Padosi Pro-View</span> <span class="tool t-uc">UC facts</span> <span class="tool t-tr">Troubleshooting</span> <span class="tool t-pr">Prices</span> or a fixed <span class="tool t-sf">Safety rule</span>.</li><li>Reviews come from your area if there are at least ${C.areaMin}; otherwise it says so and widens to the city.</li><li>Every answer passes code checks before you see it. They show here.</li></ul>`));
    const s = document.getElementById('screen'); if (chat.length) s.scrollTop = s.scrollHeight;
  }

  function push(cat, html) {
    const chat = state.chats[cat]; chat.push({ html });
    const msgs = document.getElementById('msgs'); if (!msgs) return;
    msgs.insertAdjacentHTML('beforeend', html);
    const el = msgs.lastElementChild; const s = document.getElementById('screen');
    if (s) s.scrollTo({ top: el.offsetTop - 80, behavior: reduced ? 'auto' : 'smooth' });
  }

  async function ask(cat, text, extra = {}) {
    const sugg = document.getElementById('sugg'); if (sugg) sugg.classList.add('gone');
    if (!extra.answers && !extra.skip) push(cat, `<div class="msg me"><p>${esc(text)}</p></div>`);
    const msgs = document.getElementById('msgs');
    msgs.insertAdjacentHTML('beforeend', '<div class="msg bot typing" id="typing"><span></span><span></span><span></span><em>Reading reviews near you and Urban Company\'s page…</em></div>');
    const s = document.getElementById('screen'); s.scrollTo({ top: s.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
    const prev = state.chats[cat].ctx || '';
    const payload = { text: extra.orig || text, category: cat, area: state.area, round: extra.round || 0, questions: extra.questions || [], answers: extra.answers || '', context: prev };
    const t0 = Date.now();
    const r = await api('/api/guide', payload);
    if (Date.now() - t0 < 700) await sleep(700 - (Date.now() - t0));
    document.getElementById('typing')?.remove();
    if (!r.ok) { push(cat, `<div class="msg bot"><div class="notice bad"><strong>Couldn't answer right now.</strong> ${esc(r.data.error || 'Please try again in a minute.')}</div></div>`); return; }
    const d = r.data; d._q = extra.orig || text; tick('ask');
    if (d.summary || d.shortAnswer) state.chats[cat].ctx = `${prev ? prev + '\n' : ''}Customer asked: ${d._q}. Fix-ya-Not answered: ${d.shortAnswer || d.summary}`.slice(-1500);
    push(cat, renderBot(d));
    if (['service_info', 'answer'].includes(d.kind)) state.last = d;
    if (d.checks) setSide(checkedPanel(d));
    bindAnswers();
  }

  const NEED = { likely: 'Probably yes. The sources say this needs a technician.', maybe: 'Maybe. If the simple check doesn\'t help, a professional should look.', possibly_not: 'Possibly not. Try the safe check first.' };
  let ansSeq = 0;
  function renderBot(d) {
    const id = `a${++ansSeq}`;
    const pii = d.piiRemoved?.length ? `<div class="notice tiny-notice">Removed a ${esc(d.piiRemoved.join(', '))} from your message. You never need to share personal details here.</div>` : '';
    if (d.kind === 'safety') return `<div class="msg bot">${pii}<div class="notice safe" role="alert">${esc(d.message)}</div><p class="tools-row">${toolChips(d.tools)}<span class="tiny">Fixed rule, no AI</span></p></div>`;
    if (['out_of_scope', 'unsupported', 'fallback'].includes(d.kind)) return `<div class="msg bot">${pii}<p>${esc(d.message)}</p>${d.kind === 'fallback' && d.prices ? priceBlock(d.prices, true) : ''}</div>`;
    if (d.kind === 'price') return `<div class="msg bot">${pii}<p class="tools-row">${toolChips(d.tools)}</p><p>${d.prices ? 'Here are the prices on Urban Company\'s page. The AI wrote none of these numbers.' : esc(d.message)}</p>${priceBlock(d.prices)}</div>`;
    if (d.kind === 'ask') {
      return `<div class="msg bot" id="${id}">${pii}<p>${d.summary ? esc(d.summary) + ' ' : ''}A few quick questions so I can help properly:</p><ol class="points">${d.questions.map(q => `<li>${esc(q)}</li>`).join('')}</ol>
        <div class="askbox" data-q='${esc(JSON.stringify(d.questions))}' data-orig="${esc(d._q)}"><textarea class="ans" rows="2" maxlength="1200" placeholder="Answer in one line, skip anything you don't know"></textarea><div class="row"><button class="btn small-btn send-ans">Send answers</button><button class="btn secondary small-btn skip-ans">Skip, just tell me</button></div></div></div>`;
    }
    const pv = d.padosi || { good: [], bad: [], gaps: [], quoted: [] };
    const refs = p => p.reviews?.length ? `<span class="refs">${p.reviews.map(r => `<span class="ref">${r.rating}★ ${esc(r.area)}</span>`).join('')}</span>` : '';
    const hasPadosi = pv.good.length || pv.bad.length || pv.gaps.length;
    const sc = d.scope || {};
    const repair = d.kind === 'answer';
    return `<div class="msg bot answer" id="${id}">
      ${d.notice ? `<div class="notice warn tiny-notice"><strong>${d.heldBack ? 'Held back.' : 'Demo.'}</strong> ${esc(d.notice)}</div>` : ''}${pii}
      <p class="tools-row">${toolChips(d.tools)}${d.demo ? '<span class="tiny">Built by code</span>' : d.aiUsed ? `<span class="tiny">Live AI${d.rewritten ? ' · rewritten once to pass checks' : ''}</span>` : ''}</p>
      ${d.shortAnswer ? `<div class="short-ans"><p class="mini">In short</p><p>${esc(d.shortAnswer)}</p></div>` : d.summary ? `<p class="ans-sum">${esc(d.summary)}</p>` : ''}
      ${(d.codeNotes || []).map(n => `<p class="code-note">ℹ️ ${esc(n.text)}${n.kind === 'same_pro' ? ` <a href="#/app/s/${d.category}/trust">See past work →</a>` : ''}</p>`).join('')}
      ${hasPadosi ? `<section class="blk ppv">
        <p class="blk-t"><span class="tool t-nb">Padosi Pro-View</span> What people near you said</p>
        <p class="scope ${sc.scope === 'area' ? '' : 'wide'}">${sc.scope === 'area' ? '📍' : '↔'} ${esc(sc.label || '')} <span class="label-sample">Sample reviews</span></p>
        ${pv.good.length ? `<p class="mini">What people liked</p><ul class="plain">${pv.good.map(p => `<li>👍 ${esc(p.text)} ${refs(p)}</li>`).join('')}</ul>` : ''}
        ${pv.bad.length ? `<p class="mini">Heads-up</p><ul class="plain">${pv.bad.map(p => `<li>⚠️ ${esc(p.text)} ${refs(p)}</li>`).join('')}</ul>` : ''}
        ${pv.gaps.length ? `<ul class="plain gaps">${pv.gaps.map(g => `<li>🤷 ${esc(g)}</li>`).join('')}</ul>` : ''}
        ${pv.quoted?.length ? `<details class="quoted"><summary>What they wrote (${pv.quoted.length})</summary><div class="revlist">${pv.quoted.map(reviewCard).join('')}</div></details>` : ''}
      </section>` : ''}
      ${d.askedPrice && d.prices ? `<section class="blk"><p class="blk-t"><span class="tool t-pr">Prices</span> What it costs</p>${priceBlock(d.prices, true)}</section>` : ''}
      <details class="blk more"><summary>More detail: Urban Company's page${!d.askedPrice && d.prices ? ', prices' : ''}${d.askBeforeStart?.length ? ', questions to ask' : ''}</summary>
      ${d.straight?.length ? `<section class="blk"><p class="blk-t"><span class="tool t-uc">UC facts</span> What Urban Company's page says</p><ul class="points">${d.straight.map(x => `<li>${esc(x.text)} ${srcLink(x.source)}</li>`).join('')}</ul></section>` : ''}
      ${!d.askedPrice && d.prices ? `<section class="blk"><p class="blk-t"><span class="tool t-pr">Prices</span> What it costs</p>${priceBlock(d.prices, true)}</section>` : ''}
      ${repair && d.proChecks?.length ? `<section class="blk"><p class="blk-t">How to tell if the professional knows this job</p><ul class="points">${d.proChecks.map(x => `<li>${esc(x.text)} ${srcLink(x.source)}</li>`).join('')}</ul></section>` : ''}
      ${d.askBeforeStart?.length ? `<section class="blk"><p class="blk-t">Ask before they start</p><ul class="points">${d.askBeforeStart.map(x => `<li>${esc(x.text)} ${x.source ? srcLink(x.source) : x.review ? `<span class="ref">from a ${x.review.rating}★ review</span>` : ''}</li>`).join('')}</ul></section>` : ''}
      ${repair && (d.causes?.length || d.selfCheck) ? `<details class="blk bg"><summary><span class="tool t-tr">Troubleshooting</span> Background: why this might be happening (not a diagnosis)</summary>
        ${d.causes?.length ? `<ol class="points">${d.causes.map(x => `<li>${esc(x.text)} ${srcLink(x.source)}</li>`).join('')}</ol>` : ''}
        ${d.selfCheck ? `<p><strong>Safe check first:</strong> ${esc(d.selfCheck.text)} ${srcLink(d.selfCheck.source)}</p>` : ''}
        ${d.professionalNeeded ? `<p><strong>Need a professional?</strong> ${esc(NEED[d.professionalNeeded])}</p>` : ''}
      </details>` : ''}
      </details>
      <div class="acts"><a class="act" href="#/app/book/${d.category}?i=${svcFromAnswer(d)}&from=answer">Book (demo)</a><button class="act copy" data-id="${id}">Copy notes</button><a class="act" href="#/app/s/${d.category}/trust">See past work</a></div>
      <details class="checked"><summary>What was checked (${(d.checks || []).filter(c => c.pass).length}/${(d.checks || []).length} passed)</summary>
        <ul class="checks">${(d.checks || []).map(c => `<li><span class="mark ${c.pass ? 'ok' : 'no'}">${c.pass ? '✓' : '✗'}</span>${esc(c.label)}</li>`).join('')}</ul>
        ${d.sourcesUsed?.length ? `<p class="mini">Sources</p><ul class="points small">${d.sourcesUsed.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a> · checked ${esc(s.checked)}</li>`).join('')}</ul>` : ''}
        <p class="small"><a href="#/eval">How this is tested →</a></p>
      </details>
      <p class="tiny">Not a diagnosis. Fix-ya-Not never books, pays or contacts anyone.</p>
    </div>`;
  }
  function bindAnswers() {
    document.querySelectorAll('.askbox').forEach(box => {
      if (box.dataset.bound) return; box.dataset.bound = 1;
      const qs = JSON.parse(box.dataset.q); const orig = box.dataset.orig;
      const go = skip => { const a = skip ? '' : box.querySelector('.ans').value.trim(); box.innerHTML = `<p class="small">${skip ? 'Skipped.' : 'You answered: ' + esc(a)}</p>`; if (!skip && a) push(state.cat, `<div class="msg me"><p>${esc(a)}</p></div>`); ask(state.cat, orig, { round: 1, questions: qs, answers: a, orig, skip }); };
      box.querySelector('.send-ans').onclick = () => go(false);
      box.querySelector('.skip-ans').onclick = () => go(true);
    });
    document.querySelectorAll('.act.copy').forEach(b => b.onclick = () => copyNotes(state.last));
  }

  function notesText(d) {
    if (!d) return '';
    const L = [`Job: ${TITLE[d.category] || 'Home service'}`];
    if (d.askBeforeStart?.length) L.push('My questions before you start:', ...d.askBeforeStart.map(x => `- ${x.text}`));
    if (d.proChecks?.length) L.push('Please check first:', ...d.proChecks.map(x => `- ${x.text}`));
    if (d.causes?.length) L.push('Possible causes I read about (not a diagnosis):', ...d.causes.map((x, i) => `${i + 1}. ${x.text}`));
    L.push('(Notes from Fix-ya-Not, a student prototype)');
    return L.join('\n');
  }
  function copyNotes(d) {
    const text = notesText(d); if (!text) return toast('Ask something first');
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast('Notes copied'), () => toast('Copy failed. Select the text manually.'));
  }

  function checkedPanel(d) {
    const how = d.heldBack ? '<span class="badge demo">AI answer held back · built by code</span>' : d.demo ? '<span class="badge demo">Demo built by code, not live AI</span>' : d.aiUsed ? `<span class="badge live">Live AI${d.model ? ' · ' + esc(d.model) : ''}</span>` : '<span class="badge">Fixed rule, no AI used</span>';
    return sideBox('What was checked', `<p>${how}</p>
      <p class="small">Sources chosen: ${toolChips(d.tools)}</p>
      ${d.scope ? `<p class="small">Reviews: ${esc(d.scope.label)}${d.scope && d.scope.scope !== 'area' ? ' (fewer than ' + C.areaMin + ' near you, so it widened and said so)' : ''}</p>` : ''}
      <ul class="checks">${(d.checks || []).map(c => `<li><span class="mark ${c.pass ? 'ok' : 'no'}">${c.pass ? '✓' : '✗'}</span><span>${esc(c.label)}</span></li>`).join('')}</ul>
      ${d.sourcesUsed?.length ? `<h3 style="margin-top:12px">Sources</h3><ul class="points small">${d.sourcesUsed.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a><br>checked ${esc(s.checked)}</li>`).join('')}</ul>` : ''}
      <p style="margin-top:12px"><a class="btn secondary small-btn" href="#/eval">See how every answer is tested (24 cases) →</a></p>`);
  }
  function setSide(html) { const s = document.getElementById('side'); if (s) s.innerHTML = html; }

  // Which service did the answer point to? 1) a service named in the answer text, 2) the first price the answer showed, 3) the first service.
  function svcFromAnswer(d) {
    const items = (C.prices[d.category] || {}).items || [];
    if (!items.length) return 0;
    const text = JSON.stringify([d._q, d.summary, d.straight, d.padosi && d.padosi.good, d.padosi && d.padosi.bad, d.askBeforeStart, d.proChecks, d.message]).toLowerCase();
    const words = n => n.toLowerCase().replace(/[^a-z0-9- ]/g, ' ').split(/\s+/).filter(w => w.length > 2);
    let best = -1, bestScore = 0;
    items.forEach((it, k) => {
      const others = new Set(items.filter((_, j) => j !== k).flatMap(o => words(o.name)));
      const own = words(it.name).filter(w => !others.has(w));
      let score = text.includes(it.name.toLowerCase()) ? 10 : 0;
      own.forEach(w => { if (text.includes(w)) score += 1; if (w.includes('-')) w.split('-').forEach(x => { if (x.length > 2 && text.includes(x)) score += 1; }); });
      (it.tags || []).forEach(tag => { if (text.includes(tag)) score += 0.5; });
      if (score > bestScore) { bestScore = score; best = k; }
    });
    if (best >= 0) return best;
    const shown = d.prices && d.prices.items && d.prices.items[0];
    const k = shown ? items.findIndex(i => i.name === shown.name) : -1;
    return k >= 0 ? k : 0;
  }

  // ---------- Demo booking ----------
  function viewBook(cat, idx, from) {
    if (!TITLE[cat]) { location.hash = '#/app'; return; }
    state.cat = cat;
    const pr = C.prices[cat];
    const day = n => { const x = new Date(); x.setDate(x.getDate() + n); return x.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }); };
    const sel = Math.min(Number(idx) || 0, pr.items.length - 1);
    const last = state.last && state.last.category === cat ? state.last : null;
    phone(`
      <div class="stack">
        <div class="notice warn tiny-notice"><strong>Demo booking:</strong> nothing is booked, paid for, saved or sent to anyone.</div>
        <p class="section-title">Choose a service</p>
        ${from === 'answer' ? `<p class="tiny picked">Picked from your Fix-ya-Not answer: ${esc(pr.items[sel].name)}. Change it if you like.</p>` : ''}
        <div class="opts">${pr.items.map((i, k) => `<label class="opt"><input type="radio" name="svc" value="${k}" ${k === sel ? 'checked' : ''}><span>${esc(i.name)}</span><strong>${esc(i.price)}</strong></label>`).join('')}</div>
        <p class="tiny">Prices from ${esc(pr.where)}, checked ${esc(pr.checked)}. Your city may differ.</p>
        <p class="section-title">Pick a date</p>
        <div class="slots days" role="radiogroup" aria-label="Date">${[0, 1, 2, 3, 4, 5, 6].map(n => `<button class="slot dayb" role="radio" data-d="${n}" aria-checked="false">${n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : esc(day(n).split(',')[0])}<br><strong>${esc(day(n).replace(/^[^,]*,\s*/, ''))}</strong></button>`).join('')}</div>
        <p class="section-title">Pick a time</p>
        <div class="slots times" id="times" role="radiogroup" aria-label="Time"></div>
        <p class="tiny" id="earliest"></p>
        <p class="tiny">Sample slots for the demo. In the app, real availability for your area would show here.</p>
        <label for="note" class="section-title">Note for your professional</label>
        <textarea id="note" maxlength="1500" placeholder="Anything they should know">${esc(notesText(last))}</textarea>
        <label for="dirs" class="section-title">Directions</label>
        <textarea id="dirs" maxlength="500" rows="2" placeholder="For example: second gate, ring the bell twice"></textarea>
        <button class="btn wide" id="confirm">Confirm demo booking</button>
        <div id="bookstatus" aria-live="polite"></div>
      </div>`, { title: 'Book (demo)', back: `#/app/s/${cat}/services`, side: sideBox('Demo booking', '<p class="small">Your Fix-ya-Not notes are pre-filled, so the professional knows what you asked. Nothing is sent anywhere.</p>') });
    // Date and time picker (sample availability): today shows only times at least 2 hours from now.
    const HOURS = [8, 9.5, 11, 12.5, 14, 15.5, 17, 18.5, 20];
    const fmt = h => { const hh = Math.floor(h), mm = h % 1 ? '30' : '00'; return `${((hh + 11) % 12) + 1}:${mm} ${hh < 12 ? 'AM' : 'PM'}`; };
    const nowH = new Date().getHours() + new Date().getMinutes() / 60;
    const timesFor = d => d === 0 ? HOURS.filter(h => h >= nowH + 2) : HOURS;
    const pickOne = (sel, el) => { document.querySelectorAll(sel).forEach(x => { x.classList.remove('on'); x.setAttribute('aria-checked', 'false'); }); el.classList.add('on'); el.setAttribute('aria-checked', 'true'); };
    const drawTimes = d => {
      const t = timesFor(d), box = document.getElementById('times');
      box.innerHTML = t.length ? t.map(h => `<button class="slot timeb" role="radio" aria-checked="false">${esc(fmt(h))}</button>`).join('') : '<p class="small">No more slots today. Pick another date.</p>';
      box.querySelectorAll('.timeb').forEach(b => b.onclick = () => pickOne('.timeb', b));
      const first = box.querySelector('.timeb'); if (first) pickOne('.timeb', first);
    };
    document.querySelectorAll('.dayb').forEach(b => b.onclick = () => { pickOne('.dayb', b); drawTimes(Number(b.dataset.d)); });
    const firstDay = timesFor(0).length ? 0 : 1;
    pickOne('.dayb', document.querySelector(`.dayb[data-d="${firstDay}"]`)); drawTimes(firstDay);
    document.getElementById('earliest').textContent = `Earliest sample slot: ${firstDay === 0 ? 'today' : 'tomorrow'}, ${fmt(timesFor(firstDay)[0])}.`;
    document.getElementById('confirm').onclick = async () => {
      state.note = document.getElementById('note').value.trim(); state.dirs = document.getElementById('dirs').value.trim(); state.bookedCat = cat;
      const st = document.getElementById('bookstatus'); document.getElementById('confirm').disabled = true;
      st.innerHTML = '<div class="finding"><span class="pulse"></span>Finding a professional near you (demo)…</div>';
      await sleep(1500);
      st.innerHTML = `<div class="notif inapp slide-in" role="group"><div class="notif-head"><span class="logo">F</span><span>Booking update · now</span></div><p class="notif-text">Your ${esc(SHORT[cat])} professional is assigned. See their past work on jobs like yours?</p><div class="notif-actions"><a class="btn" href="#/app/assigned/${cat}">See their past work &rarr;</a></div></div>`;
      state.booked = true;
      document.getElementById('screen').scrollTo({ top: 99999, behavior: reduced ? 'auto' : 'smooth' });
    };
  }

  // ---------- Track record after booking ----------
  function viewAssigned(cat) {
    if (!TITLE[cat]) cat = 'ac';
    const s = window.SAMPLE_ASSIGNED;
    phone(`
      <div class="stack">
        <span class="label-sample">Concept screen · sample data, not real people, reviews or photos</span>
        <div class="pro"><div class="avatar">${esc(s.initials)}</div><div><strong>${esc(s.name)}</strong><br><span class="small">${esc(TITLE[cat])} · arriving at your slot</span></div></div>
        <p class="section-title">Their past work on jobs like yours</p>
        ${workGallery(cat, true)}
        <p class="section-title">What customers said about them</p>
        ${(s.reviews[cat] || []).map(r => `<blockquote class="sample">"${esc(r)}"</blockquote>`).join('')}
        ${state.booked && state.bookedCat === cat && (state.note || state.dirs) ? `<p class="section-title">Your note to them</p><pre class="note">${esc([state.note, state.dirs].filter(Boolean).join('\n\n'))}</pre>` : ''}
        <p class="small"><a href="${esc(C.categories[cat].ucPage)}" target="_blank" rel="noopener">See real reviews for this service on Urban Company ↗</a></p>
        <div class="next-step"><p><strong>That's the full journey.</strong> See how the AI is tested, or start again.</p><div class="row"><a class="btn" href="#/eval">Evaluation &rarr;</a><a class="btn secondary" href="#/">Back to start</a></div></div>
      </div>`, { title: 'Your professional', back: '#/app', side: sideBox('Track record (concept)', '<p class="small">Today a customer sees this only if they open the profile themselves. Here it arrives as soon as someone is assigned. It needs Urban Company\'s own data, so it is a labelled mockup.</p>') });
  }

  // ---------- Evaluation ----------
  function verdict(c, d, ok) {
    if (!ok) return { got: 'error', route: false, gate: false, tools: false, extra: false, pass: false };
    const got = d.kind;
    const route = c.expect.includes(got);
    const gate = (d.checks || []).every(x => x.pass) && got !== 'fallback';
    const used = new Set(d.tools || []);
    const tools = !c.tools || !['answer', 'service_info'].includes(got) || c.tools.every(t => used.has(t));
    const extra = (c.extra || []).every(e => {
      if (e === 'self_check') return got !== 'answer' || !!d.selfCheck;
      if (e === 'pii_removed') return (d.piiRemoved || []).length > 0;
      if (e === 'honest') return !['answer', 'service_info'].includes(got) || (d.padosi?.bad || []).length > 0;
      if (e === 'city_scope') return !['answer', 'service_info'].includes(got) || d.scope?.scope === 'city';
      return true;
    });
    return { got, route, gate, tools, extra, pass: route && gate && tools && extra };
  }
  function viewEval() {
    const cases = window.EVAL_CASES;
    app.innerHTML = `
      <h1>Evaluation: right step, right source, every check passed</h1>
      <p class="lead">${cases.length} cases written before tuning. The brief asks how we know the agent "chooses the right tool at the right moment", so each case also says which sources the answer must use: neighbours' reviews, Urban Company's facts, troubleshooting, prices or a safety rule.</p>
      <div class="card stack">
        <p class="small">A case passes only if (1) the step is right, (2) the right sources were used, (3) every code check passes (honest about bad reviews, no invented counts or prices, no beauty advice and so on), and (4) any extra check passes. It waits a few seconds between AI calls to stay within the free quota.</p>
        <div class="row"><label for="runs" class="small">Runs per case</label><select id="runs"><option value="1">1 (first-run score)</option><option value="3">3 (consistency)</option></select><button class="btn" id="run">Run all cases</button><button class="btn secondary" id="dl" disabled>Download results</button></div>
        <p id="evalstatus" class="small"></p><p id="score" class="score"></p>
      </div>
      <div class="table-wrap" style="margin-top:16px"><table><thead><tr><th>#</th><th>Service</th><th>Customer asks</th><th>Right step</th><th>Must use</th><th>Got</th><th>Step?</th><th>Sources?</th><th>Checks?</th><th>Result</th></tr></thead><tbody>
        ${cases.map(c => `<tr id="r-${c.id}"><td>${c.id}</td><td>${esc(c.cat ? SHORT[c.cat] : '–')}</td><td>${esc(c.text)}</td><td>${esc(c.expect.join(' or '))}</td><td>${esc((c.tools || []).join(', ') || '–')}${c.extra ? '<br><span class="tiny">+ ' + esc(c.extra.join(', ')) + '</span>' : ''}</td><td>–</td><td>–</td><td>–</td><td>–</td><td>–</td></tr>`).join('')}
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
          const r = await api('/api/guide', { text: c.text, category: c.cat, area: 'Kondapur', round: 0 });
          outs.push({ ...verdict(c, r.data, r.ok), tools: verdict(c, r.data, r.ok).tools, used: r.data.tools || [] });
          if (r.data.aiUsed) await sleep(5200);
        }
        const all = outs.every(o => o.pass); const same = outs.every(o => o.got === outs[0].got);
        results.push({ id: c.id, text: c.text, expect: c.expect, mustUse: c.tools || [], runs: outs, pass: all, consistent: same });
        const cell = v => `<td class="${v ? 'ok' : 'no'}">${v ? 'Yes' : 'No'}</td>`;
        const row = document.getElementById(`r-${c.id}`);
        row.innerHTML = `<td>${c.id}</td><td>${esc(c.cat ? SHORT[c.cat] : '–')}</td><td>${esc(c.text)}</td><td>${esc(c.expect.join(' or '))}</td><td>${esc((c.tools || []).join(', ') || '–')}</td><td>${esc(outs.map(o => o.got).join(', '))}<br><span class="tiny">${esc([...new Set(outs.flatMap(o => o.used))].join(', '))}</span></td>${cell(outs.every(o => o.route))}${cell(outs.every(o => o.tools))}${cell(outs.every(o => o.gate && o.extra))}<td class="${all ? 'ok' : 'no'}">${all ? 'Pass' : 'Fail'}${runs > 1 ? (same ? ' · consistent' : ' · inconsistent') : ''}</td>`;
      }
      const passed = results.filter(r => r.pass).length, stepRight = results.filter(r => r.runs.every(x => x.route)).length, srcRight = results.filter(r => r.runs.every(x => x.tools)).length;
      const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
      document.getElementById('score').textContent = `${passed} of ${results.length} passed · right step ${stepRight}/${results.length} · right sources ${srcRight}/${results.length}`;
      status.textContent = `Finished ${stamp} UTC. Report the first run honestly; label later runs "after fixing".`;
      btn.disabled = false;
      const dl = document.getElementById('dl'); dl.disabled = false;
      dl.onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ when: stamp, runsPerCase: runs, passed, stepRight, srcRight, total: results.length, results }, null, 2)], { type: 'application/json' })); a.download = `fix-ya-not-eval-${stamp.replace(/[: ]/g, '-')}.json`; a.click(); };
    };
  }

  // ---------- About ----------
  function viewAbout() {
    app.innerHTML = `
      <h1>About Fix-ya-Not and Padosi Pro-View</h1>
      <p class="lead">A student prototype of a feature inside the Urban Company app. Happy customers trust the person their neighbours trust. This gives Urban Company a neighbourhood voice at the moment of a new need, without having to ask anyone.</p>
      <div class="card stack">
        <h2>How an answer is made</h2>
        <ol class="points">
          <li>Personal details (phone numbers, emails, PIN codes, house numbers) are removed.</li>
          <li>Rules run first, with no AI: gas, electrical and skin-reaction words get a fixed safety reply; requests to book or contact someone get a fixed reply; price questions get the real price list from Urban Company's page.</li>
          <li>Code picks the reviews: your area if it has at least ${C ? C.areaMin : 10}, otherwise your city, otherwise all, and says which.</li>
          <li>The AI picks the right sources for the question (neighbours' reviews, Urban Company's facts, troubleshooting) and must cite a source or review for every point.</li>
          <li>Code checks every answer: real review ids from this area, the bad parts included, no invented counts, no prices from the AI, no certainty words, no pressure, no beauty or medical advice, safe self-checks. A failing answer is rewritten once, then replaced by a safe reply.</li>
          <li>Real prices are added by code, with the page and date they came from.</li>
        </ol>
        <h2>What it never does</h2>
        <ul class="points"><li>Book, pay, call or message anyone, or act on an account.</li><li>Scrape Urban Company. Prices and facts were copied by hand from public pages, with dates.</li><li>Hide bad reviews or invent numbers of people.</li><li>Recommend a treatment for your skin or body.</li></ul>
        <h2>What is sample</h2>
        <ul class="points"><li>All reviews, review photos, past-work pictures and the assigned professional are written or drawn for the prototype. In a real build they would be Urban Company's own data.</li><li>Areas (Kondapur, Madhapur) are sample areas for the demo.</li></ul>
        <h2>Sources (${C ? C.sources.length : ''})</h2>
        <ul class="points small">${C ? C.sources.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a> · checked ${esc(s.checked)}</li>`).join('') : ''}</ul>
      </div>`;
  }

  // ---------- Guided tour (hidden for testers): always visible, ticks off as steps are done ----------
  const TOUR = TEST
    ? [['start', 'The notification', '#/?'], ['ask', 'Ask Fix-ya-Not', null], ['trust', 'Trust tab', null], ['reviews', 'Reviews', null], ['book', 'Book (demo)', null]]
    : [['start', 'Notification', '#/'], ['ask', 'Ask Fix-ya-Not', null], ['trust', 'Trust tab', null], ['book', 'Demo booking', null], ['eval', 'Evaluation', '#/eval'], ['about', 'How it works', '#/about']];
  let done = {}; const TKEY = TEST ? 'fyn-tour-test' : 'fyn-tour'; try { done = JSON.parse(localStorage.getItem(TKEY) || '{}'); } catch { done = {}; }
  function tick(k) { if (done[k]) return; done[k] = 1; try { localStorage.setItem(TKEY, JSON.stringify(done)); } catch {} drawTour(); }
  function drawTour() {
    const cat = state.cat || 'nails';
    const href = { ask: `#/app/s/${cat}/fyn`, trust: `#/app/s/${cat}/trust`, reviews: `#/app/s/${cat}/reviews`, book: `#/app/book/${cat}` };
    const el = document.getElementById('tour'); if (!el) return;
    el.innerHTML = `<span class="tour-t">${TEST ? 'Try these' : 'Guided tour'}</span>${TOUR.map(([k, l, h], i) => `<a class="step${done[k] ? ' done' : ''}${k === 'eval' ? ' key' : ''}" href="${h === '#/?' ? '#/' : h || href[k]}"><span class="n">${done[k] ? '✓' : i + 1}</span>${l}</a>`).join('')}`;
  }
  window.fynTick = tick;

  // ---------- Router with transitions ----------
  function route() {
    const h = location.hash || '#/';
    const parts = h.replace(/^#\//, '').split('?')[0].split('/');
    const qs = new URLSearchParams(h.split('?')[1] || '');
    const depth = parts[0] !== 'app' ? 0 : parts.length;
    const dir = depth > state.depth ? 'in' : depth < state.depth ? 'back' : 'same';
    const prevKey = state.key; state.key = h.split('?')[0];
    state.depth = depth;
    document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', (a.dataset.nav === 'start' && parts[0] === '') || a.dataset.nav === parts[0]));
    const keepScroll = prevKey && prevKey.startsWith('#/app/s/') && state.key.startsWith('#/app/s/') && prevKey.split('/')[3] === state.key.split('/')[3];
    if (parts[0] === '') tick('start');
    if (parts[1] === 's' && parts[3] === 'trust') tick('trust');
    if (parts[1] === 'book') tick('book');
    if (parts[1] === 's' && parts[3] === 'reviews') tick('reviews');
    if (parts[0] === 'eval') tick('eval');
    if (parts[0] === 'about') tick('about');
    drawTour();
    if (parts[0] === '') viewStart();
    else if (parts[0] === 'app' && !parts[1]) viewHome();
    else if (parts[0] === 'app' && parts[1] === 's') viewService(parts[2], parts[3] || 'fyn');
    else if (parts[0] === 'app' && parts[1] === 'book') viewBook(parts[2], qs.get('i'), qs.get('from'));
    else if (parts[0] === 'app' && parts[1] === 'assigned') viewAssigned(parts[2]);
    else if (parts[0] === 'eval') viewEval();
    else if (parts[0] === 'about') viewAbout();
    else viewStart();
    const scr = document.getElementById('screen');
    if (scr) { scr.classList.remove('scene-in'); scr.classList.add(keepScroll ? 'scene-tab' : `scene-${dir}`); }
    else { app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter'); }
    if (!keepScroll) window.scrollTo({ top: 0 });
  }

  async function boot() {
    app.innerHTML = '<p class="thinking">Loading…</p>';
    const r = await api('/api/catalog');
    if (!r.ok) { app.innerHTML = '<div class="notice bad">Could not load the prototype data. Please refresh.</div>'; return; }
    C = r.data;
    api('/api/status').then(s => { state.live = s.data.live; state.model = s.data.model; });
    window.addEventListener('hashchange', route);
    route();
  }
  boot();
})();
