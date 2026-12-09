/* ==========================================================
   App glue — intro, nav, cart, toast, reservation, reveal
   ========================================================== */
(function () {
  'use strict';
  const SV = window.SV;
  const $ = (s) => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- toast ---- */
  let toastT;
  SV.toast = function (msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
  };

  /* ---- intro ---- */
  const intro = $('#intro');
  let introDone = false;
  function closeIntro() {
    if (introDone) return; introDone = true;
    intro.classList.add('hide'); document.body.classList.remove('intro-lock');
    setTimeout(() => intro.remove(), 1000);
  }
  $('#introSkip').addEventListener('click', closeIntro);
  setTimeout(closeIntro, reduce ? 300 : 2600);

  /* ---- nav ---- */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('solid', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const burger = $('#burger');
  burger.addEventListener('click', () => {
    const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o);
  });
  $('#links').addEventListener('click', () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); });

  /* ---- craft icons + reveal ---- */
  document.querySelectorAll('.craft-art').forEach((e) => {
    const k = e.dataset.art;
    e.innerHTML = SV.floater(k === 'rice' ? 'rice' : k === 'slice' ? 'slice:salmon' : 'gold');
  });
  const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((e) => io.observe(e));

  /* ---- cart ---- */
  const KEY = 'sushiverse.cart.v1';
  let items = [];
  try { items = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (_) { items = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (_) {} };
  const count = () => items.reduce((s, i) => s + i.qty, 0);
  const total = () => items.reduce((s, i) => s + SV.price(i.cfg) * i.qty, 0);
  const sig = (c) => JSON.stringify(c);

  function nameOf(c) {
    const n = c.neta.slice(0, 2).map((k) => SV.NETA[k].name).join(' & ');
    return `${SV.STYLE[c.style].name} · ${n}${c.neta.length > 2 ? ' +' + (c.neta.length - 2) : ''}`;
  }

  function render() {
    $('#cartCount').textContent = count();
    $('#cartCount').classList.toggle('on', count() > 0);
    $('#cartTotal').textContent = SV.money(total());
    $('#checkout').disabled = !items.length;
    $('#cartBody').innerHTML = items.length ? items.map((it, idx) => `
      <div class="ci">
        <div class="ci-th">${SV.plate(it.cfg, { label: '' })}</div>
        <div class="ci-tx"><b>${nameOf(it.cfg)}</b><span>${SV.SIZES[it.cfg.size].name} · ${SV.SIZES[it.cfg.size].n} pcs${it.cfg.finishes.length ? ' · ' + it.cfg.finishes.map((k) => SV.FINISH[k].name).join(', ') : ''}</span>
          <div class="ci-q"><button data-d="${idx}:-1" aria-label="Less">−</button><output>${it.qty}</output><button data-d="${idx}:1" aria-label="More">+</button></div></div>
        <div class="ci-p">${SV.money(SV.price(it.cfg) * it.qty)}</div>
      </div>`).join('') : '<p class="empty">Your order is empty.<br>Build a plate and add it here 🍣</p>';
  }

  function open(o) {
    if (o && step === 'form') setStep('cart');
    $('#cart').classList.toggle('open', o); $('#scrim').classList.toggle('open', o);
    $('#cart').setAttribute('aria-hidden', !o);
  }

  SV.cart = {
    add(cfg) {
      const s = sig(cfg), ex = items.find((i) => sig(i.cfg) === s);
      if (ex) ex.qty++; else items.push({ cfg, qty: 1 });
      save(); render(); SV.toast('Added to your order ✓');
      const b = $('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
    },
  };

  $('#cartBtn').addEventListener('click', () => open(true));
  $('#cartClose').addEventListener('click', () => open(false));
  $('#scrim').addEventListener('click', () => open(false));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') open(false); });
  $('#cartBody').addEventListener('click', (e) => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    const [i, d] = b.dataset.d.split(':').map(Number);
    items[i].qty += d; if (items[i].qty <= 0) items.splice(i, 1);
    save(); render();
  });
  /* ---- checkout → WhatsApp ---- */
  const CFG = window.SV_CONFIG || {};
  const TYPES = { dine: 'Dine-in', take: 'Takeaway', deliver: 'Delivery' };
  const CKEY = 'sushiverse.customer.v1';
  let step = 'cart', type = 'dine', orderId = '', lastUrl = '', lastMsg = '';

  const tally = () => {
    let plates = 0, pieces = 0; const fish = {};
    items.forEach((it) => {
      const n = SV.SIZES[it.cfg.size].n, L = it.cfg.neta.length || 1;
      plates += it.qty; pieces += n * it.qty;
      for (let i = 0; i < n; i++) { const k = it.cfg.neta[i % L]; if (k) fish[k] = (fish[k] || 0) + it.qty; }
    });
    return { plates, pieces, fish };
  };

  function buildMessage() {
    const v = (id) => ($(id).value || '').trim();
    const t = tally(), L = [];
    const when = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    L.push(`🍣 *NEW ORDER — ${CFG.restaurant || 'Sushi Verse'}*`, `Order: *${orderId}*`, `🕒 ${when}`, '');
    L.push(`👤 *Name:* ${v('#coName') || '—'}`, `📞 *Phone:* ${v('#coPhone') || '—'}`, `🧾 *Order type:* ${TYPES[type]}`);
    if (type === 'dine') { L.push(`🪑 *Table No:* ${v('#coTable') || '—'}`, `👥 *Guests:* ${v('#coGuests') || '—'}`); }
    if (type === 'deliver') L.push(`📍 *Address:* ${v('#coAddr') || '—'}`);
    L.push('', `*ITEMS — ${t.plates} plate${t.plates > 1 ? 's' : ''} · ${t.pieces} pieces*`);
    items.forEach((it, i) => {
      const c = it.cfg, sz = SV.SIZES[c.size], unit = SV.price(c);
      L.push(`${i + 1}) *${nameOf(c)}* × ${it.qty}`);
      L.push(`   • Plate: ${sz.name} (${sz.n} pcs)`);
      L.push(`   • Style: ${SV.STYLE[c.style].name}${c.style === 'sashimi' ? '' : ' · ' + SV.RICE[c.rice].name}`);
      L.push(`   • Fish: ${c.neta.map((k) => SV.NETA[k].name).join(', ')}`);
      if (c.sauces.length) L.push(`   • Sauce (${c.sauceAmt}): ${c.sauces.map((k) => SV.SAUCE[k].name).join(', ')}`);
      if (c.finishes.length) L.push(`   • Finish: ${c.finishes.map((k) => SV.FINISH[k].name).join(', ')}`);
      if (c.sides.length) L.push(`   • Sides: ${c.sides.map((k) => SV.SIDES[k].name).join(', ')}`);
      L.push(`   • ${SV.money(unit)} × ${it.qty} = *${SV.money(unit * it.qty)}*`);
    });
    L.push('', '*COUNT*', `• Plates: ${t.plates}`, `• Pieces: ${t.pieces}`);
    const fl = Object.keys(t.fish).map((k) => `${SV.NETA[k].name} ×${t.fish[k]}`).join(', ');
    if (fl) L.push(`• Pieces by fish: ${fl}`);
    L.push('', `💰 *TOTAL: ${SV.money(total())}*`, `💳 *Payment:* ${$('#coPay').value}`);
    if (v('#coNote')) L.push(`📝 *Notes:* ${v('#coNote')}`);
    return L.join('\n');
  }

  function preview() { lastMsg = buildMessage(); $('#coPreview').textContent = lastMsg; }

  function setType(tp) {
    type = tp;
    document.querySelectorAll('#typeSeg button').forEach((b) => b.classList.toggle('on', b.dataset.type === tp));
    $('#fDine').hidden = tp !== 'dine'; $('#fAddr').hidden = tp !== 'deliver';
    preview();
  }

  function setStep(s) {
    step = s;
    $('#cartBody').hidden = s === 'form'; $('#coForm').hidden = s !== 'form';
    $('#coBack').hidden = s !== 'form';
    $('#drawerFoot').hidden = s === 'done';
    $('#drawerTitle').textContent = s === 'form' ? 'Order details' : s === 'done' ? 'Almost done' : 'Your order';
    $('#totLabel').textContent = 'Total';
    $('#checkoutLabel').textContent = s === 'form' ? 'Send order on WhatsApp' : 'Checkout';
    $('#checkout').classList.toggle('wa', s === 'form');
    if (s === 'cart') render();
  }

  function showDone() {
    setStep('done');
    $('#cartBody').hidden = false;
    $('#cartBody').innerHTML = `<div class="done">
      <div class="done-ic">✓</div>
      <h4>WhatsApp is open — just press Send</h4>
      <p>Your order <b>${orderId}</b> is filled in. Tap <b>Send</b> in WhatsApp and the kitchen gets it instantly.</p>
      <button class="add" id="reopenWa" type="button"><span>Open WhatsApp again</span><b>↗</b></button>
      <button class="btn-s" id="newOrder" type="button">Start a new order</button></div>`;
  }

  function openWhatsApp() {
    const phone = String(CFG.ownerPhone || '').replace(/\D/g, '');
    lastUrl = `https://wa.me/${phone}?text=${encodeURIComponent(lastMsg)}`;
    const w = window.open(lastUrl, '_blank', 'noopener');
    if (!w) location.href = lastUrl;
  }

  function validate() {
    const bad = [];
    const need = (id, ok) => { const e = $(id); const good = ok(e.value.trim()); e.classList.toggle('err', !good); if (!good) bad.push(e); };
    need('#coName', (x) => x.length > 1);
    need('#coPhone', (x) => x.replace(/\D/g, '').length >= 8);
    if (type === 'dine') need('#coTable', (x) => x.length > 0);
    if (type === 'deliver') need('#coAddr', (x) => x.length > 5);
    if (bad.length) {
      bad[0].focus();
      SV.toast(bad[0].id === 'coTable' ? 'Please enter your table number' : 'Please fill the highlighted details');
      return false;
    }
    return true;
  }

  $('#checkout').addEventListener('click', () => {
    if (!items.length) return;
    if (step === 'cart') {
      orderId = 'SV-' + Math.floor(1000 + Math.random() * 9000);
      try { const c = JSON.parse(localStorage.getItem(CKEY) || '{}'); if (c.name) $('#coName').value = c.name; if (c.phone) $('#coPhone').value = c.phone; } catch (_) {}
      document.querySelectorAll('#typeSeg button').forEach((b) => { b.hidden = CFG.types && CFG.types[b.dataset.type] === false; });
      $('#coSum').innerHTML = (() => { const t = tally(); return `<b>${t.plates}</b> plate${t.plates > 1 ? 's' : ''} · <b>${t.pieces}</b> pieces · <b>${SV.money(total())}</b>`; })();
      setType(type); setStep('form'); return;
    }
    if (step === 'form') {
      if (!validate()) return;
      try { localStorage.setItem(CKEY, JSON.stringify({ name: $('#coName').value.trim(), phone: $('#coPhone').value.trim() })); } catch (_) {}
      preview(); openWhatsApp(); showDone();
    }
  });
  $('#coBack').addEventListener('click', () => setStep('cart'));
  $('#typeSeg').addEventListener('click', (e) => { const b = e.target.closest('[data-type]'); if (b) setType(b.dataset.type); });
  $('#coForm').addEventListener('input', (e) => { e.target.classList.remove('err'); preview(); });
  $('#coCopy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(lastMsg); SV.toast('Message copied'); } catch (_) { SV.toast('Select the text and copy it'); }
  });
  $('#cartBody').addEventListener('click', (e) => {
    if (e.target.closest('#reopenWa')) openWhatsApp();
    if (e.target.closest('#newOrder')) { items = []; save(); setStep('cart'); open(false); SV.toast('Thanks! Itadakimasu 🍣'); }
  });
  render();

  /* ---- reservation ---- */
  let guests = 2;
  const g = () => { $('#gCount').textContent = guests; };
  $('#gMinus').addEventListener('click', () => { guests = Math.max(1, guests - 1); g(); });
  $('#gPlus').addEventListener('click', () => { guests = Math.min(8, guests + 1); g(); });
  const d = $('#resDate'); const today = new Date(); d.min = today.toISOString().slice(0, 10);
  d.value = new Date(today.getTime() + 86400000 * 2).toISOString().slice(0, 10);
  $('#resForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#resName').value.trim();
    if (!name) { $('#resName').focus(); SV.toast('Please tell us your name'); return; }
    SV.toast(`Seat held for ${name} · ${guests} guest${guests > 1 ? 's' : ''} · ${$('#resTime').value} (demo)`);
    e.target.reset(); guests = 2; g(); d.value = new Date(today.getTime() + 86400000 * 2).toISOString().slice(0, 10);
  });
})();
