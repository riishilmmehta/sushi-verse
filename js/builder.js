/* ==========================================================
   Builder — "Build your sushi" (the Carte-style configurator)
   ========================================================== */
(function () {
  'use strict';
  const SV = window.SV;
  const $ = (s) => document.querySelector(s);
  const clone = (o) => JSON.parse(JSON.stringify(o));

  const TABS = [
    { id: 'style', label: 'Style', key: 'style', single: true },
    { id: 'rice', label: 'Rice', key: 'rice', single: true },
    { id: 'neta', label: 'Neta', key: 'neta', min: 1 },
    { id: 'sauces', label: 'Sauce', key: 'sauces' },
    { id: 'finishes', label: 'Finish', key: 'finishes' },
    { id: 'sides', label: 'Sides', key: 'sides' },
  ];

  let state = clone(SV.DEFAULT);
  let tab = 'style';
  let shownPrice = 0, priceRaf = 0;

  const plateBox = $('#plateBox'), tabsEl = $('#tabs'), optsEl = $('#opts'), amtEl = $('#amt');

  function setTab(id) { tab = id; renderTabs(); renderOpts(); }

  function renderTabs() {
    tabsEl.innerHTML = TABS.map((t) => {
      const n = t.single ? 0 : state[t.key].length;
      return `<button type="button" role="tab" class="tab" data-tab="${t.id}" aria-selected="${t.id === tab}">${t.label}${n ? `<b>${n}</b>` : ''}</button>`;
    }).join('');
    amtEl.hidden = tab !== 'sauces';
    document.querySelectorAll('#amtSeg button').forEach((b) => b.classList.toggle('on', b.dataset.amt === state.sauceAmt));
  }

  function renderOpts() {
    const t = TABS.find((x) => x.id === tab);
    const data = SV.GROUPS[t.id];
    optsEl.innerHTML = Object.keys(data).map((id) => {
      const on = t.single ? state[t.key] === id : state[t.key].includes(id);
      const p = data[id].price;
      const dis = t.id === 'rice' && state.style === 'sashimi';
      return `<button type="button" class="opt" data-id="${id}" aria-pressed="${on}" ${dis ? 'disabled title="Sashimi is served without rice"' : ''}>
        <span class="ic">${SV.icon(t.id, id)}${on ? '<i class="chk">✓</i>' : ''}</span>
        <span class="nm">${data[id].name}</span><span class="pr">${p ? '+' + SV.money(p) : 'Included'}</span></button>`;
    }).join('');
  }

  function renderPlate() {
    const prev = new Set([...plateBox.querySelectorAll('[data-k]')].map((e) => e.dataset.k));
    plateBox.innerHTML = SV.plate(state, { id: 'plate', label: 'Your custom sushi plate' });
    if (prev.size) plateBox.querySelectorAll('[data-k]').forEach((e) => { if (!prev.has(e.dataset.k)) e.classList.add('new'); });
    const sz = SV.SIZES[state.size];
    $('#pieceCount').textContent = `${sz.n} pieces`;
    $('#plateName').textContent = SV.STYLE[state.style].name + (state.style === 'sashimi' ? '' : ' · ' + SV.RICE[state.rice].name);
    document.querySelectorAll('#sizeSeg button').forEach((b) => { b.classList.toggle('on', b.dataset.size === state.size); b.setAttribute('aria-pressed', b.dataset.size === state.size); });
  }

  function renderPrice() {
    const target = SV.price(state), from = shownPrice, t0 = performance.now();
    cancelAnimationFrame(priceRaf);
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 350), v = from + (target - from) * (1 - Math.pow(1 - k, 3));
      $('#addPrice').textContent = SV.money(v);
      if (k < 1) priceRaf = requestAnimationFrame(step); else shownPrice = target;
    };
    priceRaf = requestAnimationFrame(step);
    $('#sumList').innerHTML = SV.breakdown(state).map(([n, p]) => `<li><span>${n}</span><b>${SV.money(p)}</b></li>`).join('');
  }

  function renderAll() { renderTabs(); renderOpts(); renderPlate(); renderPrice(); }
  function changed() { renderTabs(); renderOpts(); renderPlate(); renderPrice(); }

  function toggle(id) {
    const t = TABS.find((x) => x.id === tab);
    if (t.single) { state[t.key] = id; }
    else {
      const a = state[t.key], i = a.indexOf(id);
      if (i >= 0) {
        if (t.min && a.length <= t.min) { SV.toast('Keep at least one ' + t.label.toLowerCase()); return; }
        a.splice(i, 1);
      } else a.push(id);
    }
    changed();
  }

  /* events */
  tabsEl.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) setTab(b.dataset.tab); });
  optsEl.addEventListener('click', (e) => { const b = e.target.closest('.opt'); if (b && !b.disabled) toggle(b.dataset.id); });
  $('#sizeSeg').addEventListener('click', (e) => { const b = e.target.closest('[data-size]'); if (b) { state.size = b.dataset.size; changed(); } });
  $('#amtSeg').addEventListener('click', (e) => { const b = e.target.closest('[data-amt]'); if (b) { state.sauceAmt = b.dataset.amt; changed(); } });
  $('#resetBuild').addEventListener('click', () => { state = clone(SV.DEFAULT); shownPrice = 0; setTab('style'); renderPlate(); renderPrice(); SV.toast('Plate reset'); });
  $('#surprise').addEventListener('click', () => {
    const pick = (o, n) => Object.keys(o).sort(() => Math.random() - 0.5).slice(0, n);
    state = {
      size: state.size, style: pick(SV.STYLE, 1)[0], rice: pick(SV.RICE, 1)[0],
      neta: pick(SV.NETA, 1 + Math.floor(Math.random() * 3)),
      sauces: pick(SV.SAUCE, Math.floor(Math.random() * 3)),
      finishes: pick(SV.FINISH, 1 + Math.floor(Math.random() * 3)),
      sides: pick(SV.SIDES, Math.floor(Math.random() * 3)), sauceAmt: 'regular',
    };
    renderAll(); SV.toast('Chef’s surprise 🎲');
  });
  $('#addBtn').addEventListener('click', () => { SV.cart.add(clone(state)); });

  /* public API */
  SV.builder = {
    get state() { return clone(state); },
    load(cfg, scroll) {
      state = clone(Object.assign({}, SV.DEFAULT, cfg));
      shownPrice = 0; tab = 'neta'; renderAll();
      if (scroll) document.getElementById('build').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      SV.toast('Loaded into the builder — make it yours');
    },
  };

  SV.injectDefs();
  renderAll();
})();
