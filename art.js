/* ==========================================================
   SUSHI VERSE — procedural food art (pure SVG, no images)
   Everything you see on a plate is drawn here, so the repo
   needs no photo assets and plates can be re-rendered live.
   ========================================================== */
(function () {
  'use strict';
  const SV = (window.SV = window.SV || {});

  SV.CURRENCY = '$';

  /* ---------- Menu data ---------- */
  SV.SIZES = {
    S: { name: 'Small', n: 6, price: 10 },
    M: { name: 'Medium', n: 10, price: 18 },
    L: { name: 'Large', n: 14, price: 26 },
  };
  SV.STYLE = {
    nigiri: { name: 'Nigiri', price: 0 },
    maki: { name: 'Maki', price: 0 },
    uramaki: { name: 'Uramaki', price: 2 },
    gunkan: { name: 'Gunkan', price: 3 },
    sashimi: { name: 'Sashimi', price: 4 },
  };
  SV.RICE = {
    classic: { name: 'Classic shari', price: 0, c1: '#fffdf6', c2: '#efe6d2' },
    brown: { name: 'Brown rice', price: 1, c1: '#ead3a8', c2: '#c49a62' },
    black: { name: 'Forbidden black', price: 1.5, c1: '#6a5c80', c2: '#2b2338' },
    sakura: { name: 'Sakura pink', price: 1.5, c1: '#ffe6ec', c2: '#f6b6c8' },
  };
  SV.NETA = {
    salmon: { name: 'Salmon', price: 2, c1: '#ff9a6b', c2: '#ff5a36' },
    tuna: { name: 'Bluefin tuna', price: 2.5, c1: '#e63a5a', c2: '#9a1236' },
    yellowtail: { name: 'Yellowtail', price: 3, c1: '#fbe3c9', c2: '#eeb283' },
    eel: { name: 'Unagi eel', price: 3, c1: '#8a4a22', c2: '#3b1d0d' },
    shrimp: { name: 'Ebi shrimp', price: 2, c1: '#ffc09a', c2: '#f27d4f' },
    scallop: { name: 'Scallop', price: 3.5, c1: '#fff6e8', c2: '#ead3b1' },
    tamago: { name: 'Tamago', price: 1, c1: '#ffe066', c2: '#f2a916' },
    avocado: { name: 'Avocado', price: 1, c1: '#b8e266', c2: '#4d8a1c' },
  };
  SV.SAUCE = {
    soy: { name: 'Soy glaze', price: 0, color: '#8a4210', w: 2 },
    mayo: { name: 'Spicy mayo', price: 0.5, color: '#fff0d4', w: 2.2 },
    unagi: { name: 'Unagi tare', price: 0.5, color: '#2a1208', w: 2 },
    sriracha: { name: 'Sriracha', price: 0.5, color: '#e2311d', w: 1.7 },
    yuzu: { name: 'Yuzu kosho', price: 0.75, color: '#b6d96a', w: 2 },
  };
  SV.FINISH = {
    sesame: { name: 'Sesame', price: 0.5 },
    scallion: { name: 'Scallion', price: 0.5 },
    tobiko: { name: 'Tobiko', price: 1.5 },
    furikake: { name: 'Furikake', price: 0.75 },
    gold: { name: 'Gold leaf', price: 2.5 },
    greens: { name: 'Micro greens', price: 1 },
  };
  SV.SIDES = {
    wasabi: { name: 'Wasabi', price: 0 },
    ginger: { name: 'Pickled ginger', price: 0 },
    edamame: { name: 'Edamame', price: 3 },
    chopsticks: { name: 'Chopsticks', price: 0 },
  };
  SV.GROUPS = { style: SV.STYLE, rice: SV.RICE, neta: SV.NETA, sauces: SV.SAUCE, finishes: SV.FINISH, sides: SV.SIDES };

  SV.DEFAULT = {
    size: 'M', style: 'nigiri', rice: 'classic',
    neta: ['salmon', 'tuna'], sauces: ['soy'], finishes: ['sesame', 'scallion'],
    sides: ['wasabi', 'ginger'], sauceAmt: 'regular',
  };

  /* ---------- Pricing ---------- */
  SV.breakdown = function (c) {
    const L = [];
    const sz = SV.SIZES[c.size];
    L.push([`${sz.name} plate · ${sz.n} pcs`, sz.price]);
    if (SV.STYLE[c.style].price) L.push([SV.STYLE[c.style].name + ' style', SV.STYLE[c.style].price]);
    if (c.style !== 'sashimi' && SV.RICE[c.rice].price) L.push([SV.RICE[c.rice].name, SV.RICE[c.rice].price]);
    c.neta.forEach((k) => L.push([SV.NETA[k].name, SV.NETA[k].price]));
    c.sauces.forEach((k) => SV.SAUCE[k].price && L.push([SV.SAUCE[k].name, SV.SAUCE[k].price]));
    c.finishes.forEach((k) => L.push([SV.FINISH[k].name, SV.FINISH[k].price]));
    c.sides.forEach((k) => SV.SIDES[k].price && L.push([SV.SIDES[k].name, SV.SIDES[k].price]));
    return L;
  };
  SV.price = (c) => SV.breakdown(c).reduce((s, l) => s + l[1], 0);
  SV.money = (n) => SV.CURRENCY + n.toFixed(2);

  /* ---------- helpers ---------- */
  const mulberry = (a) => () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const f = (n) => Math.round(n * 10) / 10;
  SV.rng = mulberry; SV.hash = hash;

  /* ---------- Shared gradients (inject once) ---------- */
  SV.injectDefs = function () {
    if (document.getElementById('sv-defs')) return;
    let g = '';
    for (const id in SV.NETA) {
      const n = SV.NETA[id];
      g += `<linearGradient id="n-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${n.c1}"/><stop offset="1" stop-color="${n.c2}"/></linearGradient>`;
    }
    for (const id in SV.RICE) {
      const r = SV.RICE[id];
      g += `<radialGradient id="r-${id}" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="${r.c1}"/><stop offset="1" stop-color="${r.c2}"/></radialGradient>`;
    }
    g += `<linearGradient id="nori" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b4d3b"/><stop offset="1" stop-color="#0b0f0b"/></linearGradient>
      <pattern id="grain" width="9" height="9" patternUnits="userSpaceOnUse">
        <ellipse cx="2" cy="2" rx="1.7" ry=".8" fill="#fff" opacity=".75" transform="rotate(30 2 2)"/>
        <ellipse cx="6.5" cy="5.5" rx="1.5" ry=".8" fill="#b9a67c" opacity=".4" transform="rotate(-40 6.5 5.5)"/>
        <ellipse cx="3" cy="7.5" rx="1.3" ry=".7" fill="#fff" opacity=".5"/>
      </pattern>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#e0a21b"/><stop offset="1" stop-color="#fff0a0"/></linearGradient>
      <radialGradient id="wasabi" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#c5ec7a"/><stop offset="1" stop-color="#6fa83a"/></radialGradient>
      <radialGradient id="plate-rim" cx=".35" cy=".3" r=".95"><stop offset="0" stop-color="#4c4c55"/><stop offset=".55" stop-color="#1a1a1e"/><stop offset="1" stop-color="#09090b"/></radialGradient>
      <radialGradient id="plate-well" cx=".4" cy=".33" r=".85"><stop offset="0" stop-color="#2b2b31"/><stop offset="1" stop-color="#0d0d10"/></radialGradient>`;
    document.body.insertAdjacentHTML('afterbegin', `<svg id="sv-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${g}</defs></svg>`);
  };

  /* ---------- Fish slab (top-down) ---------- */
  function slab(id, w, h) {
    const hw = w / 2, hh = h / 2;
    const lines = (n, fn) => { let s = ''; for (let i = 0; i < n; i++) s += fn(-hw + ((i + 1) * w) / (n + 1), i); return s; };
    let d = '';
    if (id === 'salmon' || id === 'tuna' || id === 'yellowtail') {
      const col = id === 'tuna' ? '#ffb0c0' : '#fff2e8';
      d = lines(3, (x) => `<path d="M${f(x - 3)} ${f(-hh + 2.5)}Q${f(x + 3)} 0 ${f(x - 3)} ${f(hh - 2.5)}" stroke="${col}" stroke-opacity=".55" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
    } else if (id === 'eel') {
      d = lines(4, (x) => `<path d="M${f(x - 4)} ${f(-hh + 2)}L${f(x + 4)} ${f(hh - 2)}" stroke="#1a0b04" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>`) +
        `<rect x="${f(-hw + 5)}" y="${f(-hh + 3)}" width="${f(w - 10)}" height="3" rx="1.5" fill="#fff" opacity=".22"/>`;
    } else if (id === 'shrimp') {
      d = lines(4, (x) => `<path d="M${f(x - 2)} ${f(-hh + 1.5)}Q${f(x + 3)} 0 ${f(x - 2)} ${f(hh - 1.5)}" stroke="#d8532a" stroke-opacity=".6" stroke-width="1.8" fill="none"/>`);
    } else if (id === 'scallop') {
      d = `<ellipse cx="0" cy="0" rx="${f(hw * 0.55)}" ry="${f(hh * 0.55)}" fill="none" stroke="#c9a672" stroke-opacity=".5" stroke-width="1.6"/>`;
    } else if (id === 'tamago') {
      d = `<line x1="${f(-hw + 4)}" x2="${f(hw - 4)}" y1="${f(-hh * 0.3)}" y2="${f(-hh * 0.3)}" stroke="#c98a0a" stroke-opacity=".5" stroke-width="1.4"/><line x1="${f(-hw + 4)}" x2="${f(hw - 4)}" y1="${f(hh * 0.3)}" y2="${f(hh * 0.3)}" stroke="#c98a0a" stroke-opacity=".5" stroke-width="1.4"/>`;
    } else if (id === 'avocado') {
      d = lines(5, (x) => `<path d="M${f(x - 2)} ${f(-hh + 2)}L${f(x + 2)} ${f(hh - 2)}" stroke="#2f5d10" stroke-opacity=".35" stroke-width="1.4"/>`);
    }
    return `<rect x="${-hw}" y="${-hh}" width="${w}" height="${h}" rx="${f(h * 0.42)}" fill="url(#n-${id})"/>${d}<rect x="${f(-hw + 4)}" y="${f(-hh + 2)}" width="${f(w - 8)}" height="${f(h * 0.3)}" rx="${f(h * 0.15)}" fill="#fff" opacity=".16"/>`;
  }
  SV.slab = slab;

  const shadow = (rx, ry) => `<ellipse cx="2" cy="6" rx="${rx}" ry="${ry}" fill="#000" opacity=".38"/>`;
  const riceFill = (rice) => `fill="url(#r-${rice})"`;

  function nigiri(neta, rice) {
    const band = neta === 'tamago' || neta === 'eel'
      ? `<rect x="-4" y="-16" width="8" height="32" rx="1.5" fill="url(#nori)"/>` : '';
    return shadow(30, 16) +
      `<rect x="-26" y="-12" width="52" height="25" rx="12.5" ${riceFill(rice)}/><rect x="-26" y="-12" width="52" height="25" rx="12.5" fill="url(#grain)" opacity=".45"/>` +
      `<g transform="translate(-1 -3)">${slab(neta, 58, 25)}</g>` + band;
  }
  function fills(netas, i, cx, cy, s) {
    const list = netas.length >= 2 ? [netas[i % netas.length], netas[(i + 1) % netas.length]] : [netas[0]];
    const spots = list.length === 1 ? [[0, 0, 8]] : [[-5, 0, 6.2], [5, 0, 6.2]];
    return spots.map(([x, y, r], k) => `<circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(r * s)}" fill="url(#n-${list[k]})"/><circle cx="${f((x - 1.5) * s)}" cy="${f((y - 1.8) * s)}" r="${f(r * 0.28 * s)}" fill="#fff" opacity=".4"/>`).join('');
  }
  function maki(netas, rice, i) {
    return shadow(22, 21) +
      `<circle r="21" fill="url(#nori)"/><circle r="17.5" ${riceFill(rice)}/><circle r="17.5" fill="url(#grain)" opacity=".45"/>` + fills(netas, i, 0, 0, 1);
  }
  function uramaki(netas, rice, i) {
    const dots = (() => { const r = mulberry(9 + i); let s = ''; for (let k = 0; k < 16; k++) { const a = r() * 6.28, d = 21 + r() * 2; s += `<ellipse cx="${f(Math.cos(a) * d * 0.92)}" cy="${f(Math.sin(a) * d * 0.92)}" rx="1.7" ry=".9" transform="rotate(${f(a * 57)} ${f(Math.cos(a) * d * 0.92)} ${f(Math.sin(a) * d * 0.92)})" fill="${r() < 0.3 ? '#2a241d' : '#f7efdc'}"/>`; } return s; })();
    return shadow(25, 24) +
      `<circle r="24" ${riceFill(rice)}/><circle r="24" fill="url(#grain)" opacity=".45"/>${dots}` +
      `<circle r="15" fill="url(#nori)"/><circle r="12.8" ${riceFill(rice)}/>` + fills(netas, i, 0, 0, 0.85);
  }
  const GUN = [[-11, -3], [-5, -5], [2, -5], [9, -3], [-13, 2], [-6, 0], [1, 0], [8, 1], [13, 3], [-9, 5], [-2, 5], [5, 5], [-4, -1], [10, -1]];
  function gunkan(neta, rice) {
    return shadow(25, 17) +
      `<rect x="-22" y="-14" width="44" height="28" rx="14" ${riceFill(rice)}/>` +
      `<rect x="-22" y="-14" width="44" height="28" rx="14" fill="none" stroke="#10150f" stroke-width="5.5"/><rect x="-22" y="-14" width="44" height="28" rx="14" fill="none" stroke="url(#nori)" stroke-width="5.5" opacity=".6"/>` +
      GUN.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.3" fill="url(#n-${neta})"/><circle cx="${x - 0.9}" cy="${y - 1}" r="1" fill="#fff" opacity=".55"/>`).join('');
  }
  function sashimi(neta) {
    const dai = `<ellipse cx="0" cy="17" rx="17" ry="5.5" fill="#f4f1e6" opacity=".95"/>` + [-10, -5, 0, 5, 10].map((x) => `<path d="M${x} 14Q${x + 1.5} 17 ${x - 1} 20.5" stroke="#cfc9b6" stroke-width=".9" fill="none" stroke-linecap="round"/>`).join('');
    const sl = [[-15, -9], [0, 0], [15, 9]].map(([x, r]) => `<g transform="translate(${x} 0) rotate(${r})">${slab(neta, 22, 38)}</g>`).join('');
    return shadow(30, 22) + `<g transform="translate(0 -4)">${dai}${sl}</g>`;
  }

  const FOOT = { nigiri: [24, 9], gunkan: [17, 9], maki: [13, 13], uramaki: [15, 15], sashimi: [20, 15] };

  function pieceBody(kind, cfg, i) {
    const netas = cfg.neta.length ? cfg.neta : ['salmon'];
    const n = netas[i % netas.length];
    switch (kind) {
      case 'nigiri': return [nigiri(n, cfg.rice), n];
      case 'gunkan': return [gunkan(n, cfg.rice), n];
      case 'sashimi': return [sashimi(n), n];
      case 'maki': return [maki(netas, cfg.rice, i), netas.slice(i % netas.length).join('')];
      default: return [uramaki(netas, cfg.rice, i), netas.slice(i % netas.length).join('')];
    }
  }

  /* sauce + finish decorations drawn on top of one piece (local coords) */
  function decorFor(kind, i, cfg) {
    const out = [];
    const [rx, ry] = FOOT[kind];
    const pt = (r) => { const a = r() * 6.283, q = Math.sqrt(r()); return [Math.cos(a) * rx * q, Math.sin(a) * ry * q]; };
    const amt = { light: 1, regular: 2, extra: 3 }[cfg.sauceAmt || 'regular'];
    cfg.sauces.forEach((sid, si) => {
      const s = SV.SAUCE[sid]; let d = '';
      for (let k = 0; k < amt; k++) {
        const yo = (k - (amt - 1) / 2) * 4.2 + (si - (cfg.sauces.length - 1) / 2) * 2.2;
        const r = mulberry(hash(sid) + i * 31 + k);
        let p = ''; const n = 6;
        for (let j = 0; j <= n; j++) {
          const x = -rx * 0.85 + (2 * rx * 0.85 * j) / n;
          const y = yo + (j % 2 ? 1 : -1) * (2.2 + r() * 1.4) * (ry / 10);
          p += (j ? 'L' : 'M') + f(x) + ' ' + f(y);
        }
        d += `<path d="${p}" fill="none" stroke="${s.color}" stroke-width="${s.w}" stroke-linecap="round" stroke-linejoin="round" opacity=".93"/>`;
      }
      out.push({ k: `s-${sid}-${i}-${cfg.sauceAmt}`, svg: d });
    });
    cfg.finishes.forEach((fid) => {
      const r = mulberry(hash(fid) + i * 131); let d = '';
      if (fid === 'sesame') for (let k = 0; k < 7; k++) { const [x, y] = pt(r); d += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="2.1" ry="1.15" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="${r() < 0.28 ? '#2a241d' : '#f7efdc'}"/>`; }
      if (fid === 'scallion') for (let k = 0; k < 3; k++) { const [x, y] = pt(r); d += `<circle cx="${f(x)}" cy="${f(y)}" r="2.7" fill="none" stroke="#5fcf3d" stroke-width="1.6"/><circle cx="${f(x)}" cy="${f(y)}" r="1.1" fill="#d4f59a"/>`; }
      if (fid === 'tobiko') for (let k = 0; k < 9; k++) { const [x, y] = pt(r); d += `<circle cx="${f(x)}" cy="${f(y)}" r="1.75" fill="#ff7d1f"/><circle cx="${f(x - 0.5)}" cy="${f(y - 0.5)}" r=".55" fill="#fff" opacity=".7"/>`; }
      if (fid === 'furikake') for (let k = 0; k < 11; k++) { const [x, y] = pt(r); const c = ['#1d1d1d', '#c8362b', '#6aa84f', '#e8dcc2'][Math.floor(r() * 4)]; d += `<rect x="${f(x)}" y="${f(y)}" width="2.4" height="1.1" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="${c}"/>`; }
      if (fid === 'gold') for (let k = 0; k < 3; k++) { const [x, y] = pt(r); const s = 3 + r() * 3; d += `<polygon points="${f(x)},${f(y - s)} ${f(x + s)},${f(y - s * 0.2)} ${f(x + s * 0.5)},${f(y + s)} ${f(x - s * 0.8)},${f(y + s * 0.4)}" fill="url(#gold)"/>`; }
      if (fid === 'greens') { const [x, y] = pt(r); d += `<path d="M${f(x)} ${f(y + 3)}Q${f(x + 1)} ${f(y)} ${f(x + 2)} ${f(y - 4)}" stroke="#3fa34d" stroke-width="1" fill="none"/>` + [[-3, -3, -30], [3, -5, 25], [0, -7, -5]].map(([dx, dy, rot]) => `<ellipse cx="${f(x + dx)}" cy="${f(y + dy)}" rx="3" ry="1.6" transform="rotate(${rot} ${f(x + dx)} ${f(y + dy)})" fill="#58c26a"/>`).join(''); }
      out.push({ k: `f-${fid}-${i}`, svg: d });
    });
    return out;
  }

  /* ---------- Sides (local coords, ~40 units wide) ---------- */
  function side(id) {
    if (id === 'wasabi') return `<ellipse cx="2" cy="5" rx="19" ry="11" fill="#000" opacity=".3"/><path d="M-16 2C-16 -8 -4 -13 4 -10 14 -12 20 -2 15 5 12 12 -2 13 -9 11 -14 10 -16 7 -16 2Z" fill="url(#wasabi)"/><circle cx="-5" cy="-3" r="2.2" fill="#e6f7b0" opacity=".7"/><circle cx="6" cy="1" r="1.6" fill="#e6f7b0" opacity=".6"/><circle cx="0" cy="6" r="1.3" fill="#5a8f2b" opacity=".6"/>`;
    if (id === 'ginger') return `<ellipse cx="2" cy="7" rx="24" ry="12" fill="#000" opacity=".3"/>` + [[-12, 2, -20], [-3, -3, 10], [7, 3, -8], [14, -2, 22]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-9 -2C-9 -9 9 -9 9 -2 9 5 -6 8 -9 2Z" fill="#f59ab4"/><path d="M-6 -2C-6 -6 6 -6 6 -2" stroke="#fcc3d3" stroke-width="1.4" fill="none"/></g>`).join('');
    if (id === 'edamame') return `<ellipse cx="2" cy="7" rx="22" ry="11" fill="#000" opacity=".3"/>` + [[-9, -5, -18], [8, -4, 14], [0, 5, 2]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-14 0C-14 -7 14 -7 14 0 14 7 -14 7 -14 0Z" fill="#5fae3d"/><path d="M-12 -2C-6 -5 6 -5 12 -2" stroke="#9be07a" stroke-width="1.3" fill="none"/><circle cx="-7" r="2.8" fill="#86cf5f"/><circle cx="0" r="2.8" fill="#86cf5f"/><circle cx="7" r="2.8" fill="#86cf5f"/></g>`).join('');
    return '';
  }
  SV.side = side;

  /* ---------- Layout of pieces on the plate ---------- */
  function layout(N) {
    const nOut = N <= 6 ? N : Math.round(N * 0.64), nIn = N - nOut;
    const rOut = N <= 6 ? 108 : N <= 10 ? 132 : 138, rIn = N <= 10 ? 56 : 76;
    const pts = [];
    for (let j = 0; j < nOut; j++) pts.push({ a: -90 + (360 * j) / nOut, r: rOut });
    for (let j = 0; j < nIn; j++) pts.push({ a: -90 + (360 * (j + 0.5)) / nIn, r: nIn === 1 ? 0 : rIn });
    return pts;
  }

  const el = (k, svg) => `<g class="el" data-k="${k}">${svg}</g>`;

  /* ---------- The plate ---------- */
  SV.plate = function (cfg, opt) {
    opt = opt || {};
    const N = SV.SIZES[cfg.size || 'M'].n;
    const kind = cfg.style;
    const pos = layout(N);
    let body = '';
    pos.forEach((p, i) => {
      const rad = (p.a * Math.PI) / 180;
      const x = 250 + Math.cos(rad) * p.r, y = 250 + Math.sin(rad) * p.r;
      const jr = (mulberry(i * 7 + 3)() - 0.5) * 10;
      const round = kind === 'maki' || kind === 'uramaki';
      const rot = round ? 0 : p.a + 90 + jr;
      const [pb, pk] = pieceBody(kind, cfg, i);
      let inner = el(`p-${i}-${kind}-${pk}-${cfg.rice}`, pb);
      decorFor(kind, i, cfg).forEach((d) => (inner += el(d.k, d.svg)));
      body += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${opt.scale || 1.32})">${inner}</g>`;
    });
    let sides = '';
    const SPOT = { wasabi: 125, ginger: 55, edamame: 215 };
    (cfg.sides || []).forEach((sid) => {
      if (sid === 'chopsticks') {
        sides += el('side-chop', `<g transform="rotate(9 250 250)"><line x1="436" y1="95" x2="436" y2="420" stroke="#000" stroke-opacity=".35" stroke-width="8" stroke-linecap="round" transform="translate(3 4)"/><line x1="436" y1="95" x2="436" y2="420" stroke="#2c1b10" stroke-width="7" stroke-linecap="round"/><line x1="435" y1="95" x2="435" y2="420" stroke="#8a5a35" stroke-width="1.8" stroke-linecap="round"/><line x1="452" y1="105" x2="452" y2="410" stroke="#000" stroke-opacity=".35" stroke-width="8" stroke-linecap="round" transform="translate(3 4)"/><line x1="452" y1="105" x2="452" y2="410" stroke="#2c1b10" stroke-width="7" stroke-linecap="round"/><line x1="451" y1="105" x2="451" y2="410" stroke="#8a5a35" stroke-width="1.8" stroke-linecap="round"/></g>`);
        return;
      }
      const a = (SPOT[sid] * Math.PI) / 180;
      sides += `<g transform="translate(${f(250 + Math.cos(a) * 190)} ${f(250 + Math.sin(a) * 190)}) scale(.85)">${el('side-' + sid, side(sid))}</g>`;
    });
    const thick = opt.thick ? `<circle cx="250" cy="266" r="226" fill="#050506"/>` : '';
    return `<svg class="plate-svg" viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg" ${opt.id ? `id="${opt.id}"` : ''} role="img" aria-label="${opt.label || 'Sushi plate'}" style="overflow:visible">
      <ellipse cx="256" cy="268" rx="236" ry="230" fill="#000" opacity=".28"/>${thick}
      <circle cx="250" cy="250" r="226" fill="url(#plate-rim)"/>
      <circle cx="250" cy="250" r="200" fill="url(#plate-well)" stroke="#000" stroke-opacity=".5" stroke-width="2"/>
      <circle cx="250" cy="250" r="214" fill="none" stroke="#fff" stroke-opacity=".05" stroke-width="2"/>
      <path d="M72 170A190 190 0 0 1 220 62" stroke="#fff" stroke-opacity=".1" stroke-width="9" fill="none" stroke-linecap="round"/>
      <g class="plate-items">${body}${sides}</g></svg>`;
  };

  /* ---------- Floating ingredients for the hero ---------- */
  SV.floater = function (spec) {
    const [kind, v] = spec.split(':');
    switch (kind) {
      case 'nigiri': return `<svg viewBox="-36 -26 72 52">${nigiri(v || 'salmon', 'classic')}</svg>`;
      case 'slice': return `<svg viewBox="-34 -18 68 36"><g transform="rotate(-14)">${slab(v || 'salmon', 58, 28)}</g></svg>`;
      case 'ring': return `<svg viewBox="-20 -20 40 40"><circle r="13" fill="none" stroke="#2d8a1e" stroke-width="7" opacity=".5" transform="translate(1.5 2)"/><circle r="13" fill="none" stroke="#7ed957" stroke-width="6.5"/><circle r="13" fill="none" stroke="#c9f7a0" stroke-width="1.6" opacity=".7" transform="translate(-1 -1)"/></svg>`;
      case 'rice': return `<svg viewBox="-20 -20 40 40">${[[-9, -6, 20], [2, -9, -30], [10, -2, 60], [-5, 3, -10], [5, 8, 35], [-12, 9, 70]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="6.5" ry="3.1" transform="rotate(${r} ${x} ${y})" fill="url(#r-classic)"/>`).join('')}</svg>`;
      case 'wasabi': return `<svg viewBox="-22 -16 44 32">${side('wasabi')}</svg>`;
      case 'gold': return `<svg viewBox="-12 -12 24 24"><polygon points="-2,-10 9,-3 5,9 -9,4" fill="url(#gold)"/></svg>`;
      case 'sesame': return `<svg viewBox="-10 -6 20 12"><ellipse rx="7" ry="3.6" fill="#f7efdc" transform="rotate(25)"/></svg>`;
      case 'maki': return `<svg viewBox="-26 -26 52 52">${maki([v || 'salmon'], 'classic', 0)}</svg>`;
      case 'urama': return `<svg viewBox="-28 -28 56 56">${uramaki([v || 'salmon', 'avocado'], v === 'eel' ? 'black' : 'classic', 0)}</svg>`;
      case 'ginger': return `<svg viewBox="-26 -14 52 28">${side('ginger')}</svg>`;
      default: return '';
    }
  };

  /* ---------- Menu-card icons for the builder ---------- */
  SV.icon = function (group, id) {
    let s = '';
    if (group === 'style') {
      const c = { ...SV.DEFAULT, neta: ['salmon', 'avocado'], rice: 'classic' };
      const b = id === 'nigiri' ? nigiri('salmon', 'classic') : id === 'gunkan' ? gunkan('tuna', 'classic')
        : id === 'sashimi' ? sashimi('salmon') : id === 'maki' ? maki(['salmon'], 'classic', 0) : uramaki(['salmon', 'avocado'], 'classic', 0);
      s = `<g transform="scale(${id === 'nigiri' ? 1 : 1.05})">${b}</g>`;
    } else if (group === 'rice') {
      s = `<circle r="19" fill="url(#r-${id})"/><circle r="19" fill="url(#grain)" opacity=".5"/>`;
    } else if (group === 'neta') {
      s = `<g transform="rotate(-12)">${slab(id, 52, 28)}</g>`;
    } else if (group === 'sauces') {
      const sc = SV.SAUCE[id];
      s = `<path d="M-19 5Q-10 -16 0 4T19 3" stroke="#000" stroke-opacity=".3" stroke-width="${sc.w + 3}" fill="none" stroke-linecap="round" transform="translate(1 2)"/><path d="M-19 5Q-10 -16 0 4T19 3" stroke="${sc.color}" stroke-width="${sc.w + 2.6}" fill="none" stroke-linecap="round"/>`;
    } else if (group === 'finishes') {
      const r = mulberry(hash(id) + 5); let d = '';
      const p = () => { const a = r() * 6.28, q = Math.sqrt(r()); return [Math.cos(a) * 18 * q, Math.sin(a) * 18 * q]; };
      if (id === 'sesame') for (let k = 0; k < 11; k++) { const [x, y] = p(); d += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="4" ry="2.2" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="${r() < .25 ? '#2a241d' : '#f7efdc'}"/>`; }
      if (id === 'scallion') for (let k = 0; k < 4; k++) { const [x, y] = p(); d += `<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="none" stroke="#5fcf3d" stroke-width="2.6"/><circle cx="${f(x)}" cy="${f(y)}" r="2" fill="#d4f59a"/>`; }
      if (id === 'tobiko') for (let k = 0; k < 12; k++) { const [x, y] = p(); d += `<circle cx="${f(x)}" cy="${f(y)}" r="3.4" fill="#ff7d1f"/><circle cx="${f(x - 1)}" cy="${f(y - 1)}" r="1" fill="#fff" opacity=".7"/>`; }
      if (id === 'furikake') for (let k = 0; k < 16; k++) { const [x, y] = p(); const c = ['#1d1d1d', '#c8362b', '#6aa84f', '#e8dcc2'][Math.floor(r() * 4)]; d += `<rect x="${f(x)}" y="${f(y)}" width="5" height="2.2" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="${c}"/>`; }
      if (id === 'gold') for (let k = 0; k < 4; k++) { const [x, y] = p(); const q = 5 + r() * 4; d += `<polygon points="${f(x)},${f(y - q)} ${f(x + q)},${f(y - q * .2)} ${f(x + q * .5)},${f(y + q)} ${f(x - q * .8)},${f(y + q * .4)}" fill="url(#gold)"/>`; }
      if (id === 'greens') d = [[-8, 6, -25], [6, 4, 20], [0, -6, 0]].map(([x, y, rot]) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 8L0 -4" stroke="#3fa34d" stroke-width="1.6"/><ellipse cx="-4" cy="-6" rx="5" ry="2.8" fill="#58c26a" transform="rotate(-30 -4 -6)"/><ellipse cx="4" cy="-8" rx="5" ry="2.8" fill="#6fd47f" transform="rotate(30 4 -8)"/></g>`).join('');
      s = d;
    } else if (group === 'sides') {
      s = id === 'chopsticks'
        ? `<g transform="rotate(-35)"><rect x="-22" y="-6" width="44" height="3.6" rx="1.8" fill="#2c1b10"/><rect x="-22" y="2" width="44" height="3.6" rx="1.8" fill="#2c1b10"/><rect x="-22" y="-5.2" width="44" height="1" fill="#8a5a35"/><rect x="-22" y="2.8" width="44" height="1" fill="#8a5a35"/></g>`
        : `<g transform="scale(.95)">${side(id)}</g>`;
    }
    return `<svg viewBox="-30 -30 60 60" aria-hidden="true">${s}</svg>`;
  };
})();
