/* ==========================================================
   Showcase — the cinematic "drag to explore" hero
   ========================================================== */
(function () {
  'use strict';
  const SV = window.SV;

  const base = { sauceAmt: 'regular', size: 'M' };
  const C = (o) => Object.assign({}, SV.DEFAULT, base, o);

  SV.DISHES = [
    {
      id: 'salmon', word: 'SALMON', jp: 'サーモン', label: 'Signature world',
      title: 'Freshness in every bite.',
      copy: 'Cold-water salmon pressed onto warm shari, brushed with soy glaze, finished with scallion and toasted sesame.',
      meta: 'NIGIRI · 10 PIECES · FOR TWO',
      ingredients: [['Atlantic salmon', '#ff7a4d'], ['Shari rice', '#fff6e4'], ['Soy glaze', '#8a4210'], ['Scallion', '#6fd24a']],
      preset: C({ style: 'nigiri', rice: 'classic', neta: ['salmon', 'tuna'], sauces: ['soy'], finishes: ['sesame', 'scallion'], sides: ['wasabi', 'ginger', 'chopsticks'] }),
      left: C({ size: 'S', style: 'uramaki', neta: ['salmon', 'avocado'], sauces: ['mayo'], finishes: ['sesame'], sides: [] }),
      right: C({ size: 'S', style: 'gunkan', neta: ['tuna'], sauces: [], finishes: ['scallion'], sides: [] }),
      floats: ['slice:salmon', 'ring', 'nigiri:salmon', 'ring', 'rice', 'slice:salmon', 'sesame', 'wasabi', 'ring', 'rice'],
    },
    {
      id: 'golden', word: 'GOLDEN', jp: 'ゴールデン', label: 'Signature world',
      title: 'The golden crunch.',
      copy: 'Crisp tempura shrimp rolled inside-out, draped with unagi tare, spicy mayo, tobiko and a whisper of gold leaf.',
      meta: 'URAMAKI · 10 PIECES · SHARE PLATE',
      ingredients: [['Ebi shrimp', '#f27d4f'], ['Tamago', '#f2a916'], ['Tobiko', '#ff7d1f'], ['Gold leaf', '#e8b92e']],
      preset: C({ style: 'uramaki', rice: 'classic', neta: ['shrimp', 'tamago'], sauces: ['unagi', 'mayo'], finishes: ['tobiko', 'sesame', 'gold'], sides: ['wasabi', 'ginger'] }),
      left: C({ size: 'S', style: 'maki', neta: ['shrimp'], sauces: [], finishes: ['sesame'], sides: [] }),
      right: C({ size: 'S', style: 'gunkan', neta: ['yellowtail'], sauces: [], finishes: ['tobiko'], sides: [] }),
      floats: ['urama:shrimp', 'gold', 'slice:shrimp', 'gold', 'sesame', 'ring', 'gold', 'rice', 'sesame', 'gold'],
    },
    {
      id: 'midnight', word: 'MIDNIGHT', jp: 'ミッドナイト', label: 'Signature world',
      title: 'Darkness never tasted better.',
      copy: 'Forbidden black rice wrapped around smoked unagi and creamy avocado, lacquered in tare and dusted with gold.',
      meta: 'URAMAKI · 10 PIECES · AFTER DARK',
      ingredients: [['Unagi eel', '#8a4a22'], ['Black rice', '#6a5c80'], ['Avocado', '#a5d65a'], ['Gold leaf', '#e8b92e']],
      preset: C({ style: 'uramaki', rice: 'black', neta: ['eel', 'avocado'], sauces: ['unagi'], finishes: ['sesame', 'gold', 'greens'], sides: ['wasabi', 'ginger'] }),
      left: C({ size: 'S', style: 'nigiri', rice: 'black', neta: ['eel'], sauces: ['unagi'], finishes: ['sesame'], sides: [] }),
      right: C({ size: 'S', style: 'maki', rice: 'black', neta: ['avocado'], sauces: [], finishes: ['gold'], sides: [] }),
      floats: ['urama:eel', 'gold', 'ring', 'gold', 'sesame', 'slice:avocado', 'gold', 'wasabi', 'gold', 'sesame'],
    },
    {
      id: 'tokyo', word: 'TOKYO', jp: '東京', label: 'Signature world',
      title: 'The essence of Japan.',
      copy: 'A sashimi tide of bluefin, salmon and yellowtail with wasabi, pickled ginger and a sprig of micro greens.',
      meta: 'SASHIMI · 10 PIECES · CHEF’S CHOICE',
      ingredients: [['Bluefin tuna', '#e63a5a'], ['Salmon', '#ff7a4d'], ['Yellowtail', '#f3c9a3'], ['Wasabi', '#8cc84b']],
      preset: C({ style: 'sashimi', rice: 'classic', neta: ['tuna', 'salmon', 'yellowtail'], sauces: [], finishes: ['greens'], sides: ['wasabi', 'ginger', 'chopsticks'] }),
      left: C({ size: 'S', style: 'nigiri', rice: 'sakura', neta: ['tuna', 'shrimp'], sauces: ['soy'], finishes: [], sides: [] }),
      right: C({ size: 'S', style: 'gunkan', rice: 'sakura', neta: ['salmon'], sauces: [], finishes: ['tobiko'], sides: [] }),
      floats: ['slice:tuna', 'ginger', 'slice:salmon', 'ring', 'rice', 'slice:yellowtail', 'wasabi', 'sesame', 'slice:tuna', 'rice'],
    },
  ];

  // [x%, y%, size(vw), depth(px)]
  const SPOTS = [[7, 24, 11, 34], [92, 33, 6, -36], [18, 45, 4.2, 24], [63, 29, 5, 30], [39, 25, 4, -26], [85, 63, 5, -30], [47, 62, 4, 40], [71, 73, 6, 50], [31, 68, 4.2, 44], [57, 21, 3.5, -20]];

  const root = document.getElementById('world');
  const D = SV.DISHES;
  let cur = 0, timer = null, auto = true, dragging = false;
  const pad = (n) => String(n).padStart(2, '0');

  function stageHTML(d, i) {
    const fl = d.floats.map((spec, k) => {
      const [x, y, s0, dep] = SPOTS[k];
      const s = /^(gold|sesame|rice)/.test(spec) ? +(s0 * 0.6).toFixed(1) : s0;
      const rot0 = ((SV.hash(d.id + k) % 60) - 30), rot1 = rot0 + (k % 2 ? 22 : -22);
      return `<div class="fl" style="--x:${x}%;--y:${y}%;--s:${s};--d:${dep};--t:${5 + (k % 4)}s;--dl:-${k * 0.7}s;--r0:${rot0}deg;--r1:${rot1}deg">${SV.floater(spec)}</div>`;
    }).join('');
    const pl = (cls, cfg, thick) => `<div class="pl ${cls}"><div class="pl-in">${SV.plate(cfg, { thick, scale: 1.55, label: d.word + ' plate' })}</div></div>`;
    return `<div class="stage" data-i="${i}" aria-hidden="true"><div class="platform"></div>${pl('pl-l', d.left, true)}${pl('pl-r', d.right, true)}${pl('pl-c', d.preset, true)}${fl}</div>`;
  }

  function build() {
    root.innerHTML = `
      <h1 class="sr-only">Sushi Verse — signature sushi worlds</h1>
      <div class="hero-bgs">${D.map((d, i) => `<div class="hbg ${d.id}" data-i="${i}"><i class="sun"></i><i class="ringfx"></i></div>`).join('')}</div>
      <div class="grain"></div>
      <div class="words" aria-hidden="true">${D.map((d, i) => `<div class="word" data-i="${i}" style="--len:${d.word.length}">${[...d.word].map((ch, j) => `<span style="--j:${j}">${ch}</span>`).join('')}</div>`).join('')}</div>
      <div class="stages" id="stages">${D.map(stageHTML).join('')}</div>
      <div class="jp-wrap" aria-hidden="true">${D.map((d, i) => `<div class="jp" data-i="${i}">${d.jp}</div>`).join('')}</div>
      <div class="copy-wrap">${D.map((d, i) => `
        <div class="copy" data-i="${i}">
          <p class="tag"><b>0${i + 1}</b><i></i>${d.label}</p>
          <h2>${d.title}</h2>
          <p class="cp">${d.copy}</p>
          <div class="cta"><button class="btn-o" type="button" data-explore="${i}">Customize this plate</button><span class="meta">${d.meta}</span></div>
        </div>`).join('')}</div>
      <div class="ingr-wrap">${D.map((d, i) => `
        <div class="ingr" data-i="${i}"><p>Ingredients</p><ul>${d.ingredients.map(([n, c]) => `<li><i style="background:${c}"></i>${n}</li>`).join('')}</ul></div>`).join('')}</div>
      <div class="hero-ui">
        <div class="drag-hint" aria-hidden="true"><div class="track"><i class="knob" id="knob"></i></div><span>Drag to explore</span></div>
        <div class="dots" role="tablist" aria-label="Dishes">${D.map((d, i) => `<button type="button" role="tab" data-go="${i}" aria-label="${d.word}"><i></i><span>${d.word}</span></button>`).join('')}</div>
        <div class="ctr"><button type="button" id="prev" aria-label="Previous dish">←</button><span id="count">01 / 0${D.length}</span><button type="button" id="next" aria-label="Next dish">→</button></div>
      </div>`;
  }

  function update() {
    root.querySelectorAll('[data-i]').forEach((e) => {
      const i = +e.dataset.i;
      e.classList.toggle('on', i === cur);
      e.classList.toggle('before', i < cur);
      e.classList.toggle('after', i > cur);
    });
    root.querySelectorAll('[data-go]').forEach((b) => { b.classList.toggle('on', +b.dataset.go === cur); b.setAttribute('aria-selected', +b.dataset.go === cur); });
    root.querySelector('#count').textContent = `${pad(cur + 1)} / ${pad(D.length)}`;
    root.querySelector('#knob').style.left = `calc(3px + ${(cur / (D.length - 1)).toFixed(3)} * (100% - 20px))`;
    root.dataset.theme = D[cur].id;
    document.documentElement.style.setProperty('--hero-theme', { salmon: '#d93a26', golden: '#e8661a', midnight: '#0b0d14', tokyo: '#b81d4c' }[D[cur].id]);
    const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = getComputedStyle(document.documentElement).getPropertyValue('--hero-theme').trim();
  }

  function go(i, user) {
    cur = (i + D.length) % D.length;
    if (user) { auto = false; clearInterval(timer); }
    update();
  }
  SV.showcase = { go, get current() { return D[cur]; } };

  function bind() {
    root.addEventListener('click', (e) => {
      const g = e.target.closest('[data-go]'); if (g) return go(+g.dataset.go, true);
      if (e.target.closest('#prev')) return go(cur - 1, true);
      if (e.target.closest('#next')) return go(cur + 1, true);
      const x = e.target.closest('[data-explore]');
      if (x) { SV.builder.load(D[+x.dataset.explore].preset, true); }
    });

    // pointer: parallax + drag
    let sx = 0, dx = 0, raf = 0;
    const stages = root.querySelector('#stages');
    root.addEventListener('pointermove', (e) => {
      const r = root.getBoundingClientRect();
      root.style.setProperty('--mx', (((e.clientX - r.left) / r.width) - 0.5).toFixed(3));
      root.style.setProperty('--my', (((e.clientY - r.top) / r.height) - 0.5).toFixed(3));
      if (dragging) { dx = e.clientX - sx; stages.style.setProperty('--drag', dx.toFixed(0)); }
    });
    root.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button,a')) return;
      dragging = true; sx = e.clientX; dx = 0; root.classList.add('dragging');
      try { root.setPointerCapture(e.pointerId); } catch (_) {}
    });
    const end = () => {
      if (!dragging) return; dragging = false; root.classList.remove('dragging');
      stages.style.setProperty('--drag', 0);
      if (Math.abs(dx) > 70) go(cur + (dx < 0 ? 1 : -1), true);
      dx = 0;
    };
    root.addEventListener('pointerup', end); root.addEventListener('pointercancel', end);

    // horizontal trackpad swipe
    let wheelLock = 0;
    root.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 30 && Date.now() > wheelLock) {
        wheelLock = Date.now() + 900; go(cur + (e.deltaX > 0 ? 1 : -1), true);
      }
    }, { passive: true });

    // keyboard (only while hero is on screen)
    let visible = true;
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { threshold: 0.4 }).observe(root);
    window.addEventListener('keydown', (e) => {
      if (!visible || /INPUT|SELECT|TEXTAREA/.test((e.target.tagName || ''))) return;
      if (e.key === 'ArrowRight') go(cur + 1, true);
      if (e.key === 'ArrowLeft') go(cur - 1, true);
    });

    // gentle auto tour until the visitor interacts
    timer = setInterval(() => { if (auto && visible && !document.hidden && !dragging && !document.body.classList.contains('intro-lock')) go(cur + 1); }, 6500);
  }

  build(); update(); bind();
})();
