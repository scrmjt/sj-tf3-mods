(() => {
  const CATS = [
    ['all', 'All Mods'],
    ['lines', 'Lines & Fleet'],
    ['overlays', 'Map & Overlays'],
    ['stations', 'Stations & Towns'],
    ['economy', 'Economy & Stats'],
    ['qol', 'Quality of Life']
  ];

  let DATA = null;
  let curScen = 0;
  let curStep = 0;
  let curCat = 'all';
  let query = '';
  let openModSlug = null;

  let lbSlides = [];
  let lbIdx = 0;

  const $ = (id) => document.getElementById(id);

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function renderHeroStats() {
    const totalFeatures = DATA.mods.reduce((a, m) => a + m.features.length, 0);
    const totalSteps = DATA.scenarios.reduce((a, s) => a + s.steps.length, 0);
    const totalShots = DATA.mods.reduce((a, m) => a + m.slides.length, 0);
    $('hero-stats').innerHTML = `
      <div class="stat-card"><strong>${DATA.mods.length}</strong><span>Live SJ Mods</span></div>
      <div class="stat-card"><strong>${totalFeatures}+</strong><span>Documented Features</span></div>
      <div class="stat-card"><strong>${DATA.scenarios.length}</strong><span>Gameplay Playbooks (${totalSteps} steps)</span></div>
      <div class="stat-card"><strong>${totalShots}+</strong><span>Annotated Screenshots</span></div>
    `;
  }

  function renderScenario() {
    const tabs = $('scenario-tabs');
    tabs.innerHTML = '';
    DATA.scenarios.forEach((s, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.role = 'tab';
      b.className = 'scen-tab' + (i === curScen ? ' active' : '');
      b.textContent = `${i + 1}. ${s.tab}`;
      b.onclick = () => {
        curScen = i;
        curStep = 0;
        history.replaceState(null, '', `#scenario/${s.id}`);
        renderScenario();
      };
      tabs.appendChild(b);
    });

    const s = DATA.scenarios[curScen];
    const st = s.steps[curStep];
    $('pb-badge').textContent = s.badge;
    $('pb-title').textContent = s.title;
    $('pb-pitch').textContent = s.pitch;

    const combo = $('pb-combo');
    combo.innerHTML = '';
    s.mods.forEach((modName) => {
      const m = DATA.mods.find((x) => x.shortName === modName);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'combo-chip';
      chip.textContent = modName;
      chip.onclick = () => {
        if (m) openModAndScroll(m.slug);
      };
      combo.appendChild(chip);
    });

    $('pb-img').src = st.img;
    $('pb-img').alt = st.title;
    $('pb-mod-pill').textContent = st.mod;
    $('pb-counter').textContent = `Step ${curStep + 1} of ${s.steps.length}`;
    $('pb-kicker').textContent = `Step ${curStep + 1} · ${st.mod}`;
    $('pb-step-title').textContent = st.title;
    $('pb-caption').textContent = st.caption;
    $('pb-useful').textContent = st.whenUseful;
    $('pb-tip').textContent = st.tip;

    $('pb-open-mod').onclick = () => openModAndScroll(st.modSlug);
    $('pb-img-wrap').onclick = () => {
      openLightbox(
        s.steps.map((x) => ({
          img: x.img,
          badge: x.mod,
          title: x.title,
          caption: x.caption,
          whenUseful: `Where useful: ${x.whenUseful}`
        })),
        curStep
      );
    };

    const tl = $('pb-timeline');
    tl.innerHTML = '';
    s.steps.forEach((step, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'step-pill' + (idx === curStep ? ' active' : '');
      b.innerHTML = `<strong>${idx + 1}. ${esc(step.mod.replace(/^SJ /, '').replace(/ [0-9.]+$/, ''))}</strong><span>${esc(step.title.slice(0, 44))}${step.title.length > 44 ? '…' : ''}</span>`;
      b.onclick = () => { curStep = idx; renderScenario(); };
      tl.appendChild(b);
    });
  }

  function renderSynergies() {
    $('synergy-grid').innerHTML = DATA.synergies.map((syn) => `
      <article class="syn-card">
        <div class="syn-tags">${syn.mods.map((m) => `<span class="syn-tag">${esc(m)}</span>`).join('')}</div>
        <h3>${esc(syn.title)}</h3>
        <p>${esc(syn.detail)}</p>
      </article>
    `).join('');
  }

  function matchesQuery(m, q) {
    if (!q) return true;
    const hay = [
      m.name, m.summary, m.pairsWith.join(' '),
      ...m.features.map((f) => `${f.name} ${f.detail}`)
    ].join(' ').toLowerCase();
    return hay.includes(q);
  }

  function openModAndScroll(slug) {
    openModSlug = slug;
    curCat = 'all';
    renderCatalog();
    $('mod-drawer').scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', `#mod/${slug}`);
  }

  function renderCatalog() {
    const fWrap = $('cat-filters');
    fWrap.innerHTML = '';
    CATS.forEach(([key, label]) => {
      const count = key === 'all' ? DATA.mods.length : DATA.mods.filter((m) => m.category === key).length;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cat-btn' + (key === curCat ? ' active' : '');
      b.textContent = `${label} (${count})`;
      b.onclick = () => { curCat = key; renderCatalog(); };
      fWrap.appendChild(b);
    });

    const q = query.trim().toLowerCase();
    const filtered = DATA.mods.filter((m) => (curCat === 'all' || m.category === curCat) && matchesQuery(m, q));
    $('search-count').textContent = q ? `${filtered.length} mod${filtered.length === 1 ? '' : 's'} match` : '';

    const drawer = $('mod-drawer');
    const openMod = DATA.mods.find((m) => m.slug === openModSlug);
    if (openMod) {
      drawer.className = 'mod-drawer open';
      const usedIn = DATA.scenarios.filter((s) => s.steps.some((st) => st.modSlug === openMod.slug));
      drawer.innerHTML = `
        <div class="drawer-top">
          <div>
            <h3>${esc(openMod.name)}</h3>
            <p style="margin:4px 0 0;color:var(--muted);font-size:13.5px">${esc(openMod.summary)}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <a class="btn primary small" href="${esc(openMod.url)}" target="_blank" rel="noopener">Open on mod.io ↗</a>
            <button id="drawer-close" class="btn small" type="button">Close</button>
          </div>
        </div>
        ${usedIn.length ? `<div style="margin-bottom:10px;font-size:12.5px;color:var(--muted)">Featured in playbooks: ${usedIn.map((s) => `<a href="#scenario/${esc(s.id)}" data-scen="${esc(s.id)}">${esc(s.tab)}</a>`).join(' · ')}</div>` : ''}
        <div class="drawer-gallery" id="drawer-gallery">
          ${openMod.slides.map((sl, idx) => `
            <figure data-idx="${idx}">
              <img src="${esc(sl.img)}" alt="${esc(sl.title)}" loading="lazy">
              <figcaption><strong>${esc(sl.title)}</strong>${esc(sl.caption)}</figcaption>
            </figure>
          `).join('')}
        </div>
        <h4 style="margin:0 0 6px;font-size:14px">All Features (${openMod.features.length})</h4>
        <ul class="feat-list">
          ${openMod.features.map((f) => {
            const hit = q && (`${f.name} ${f.detail}`).toLowerCase().includes(q);
            return `<li class="${hit ? 'match' : ''}"><strong>${esc(f.name)}</strong>${f.detail ? ': ' + esc(f.detail) : ''}</li>`;
          }).join('')}
        </ul>
      `;
      $('drawer-close').onclick = () => { openModSlug = null; renderCatalog(); };
      drawer.querySelectorAll('[data-scen]').forEach((a) => {
        a.onclick = (e) => {
          e.preventDefault();
          const idx = DATA.scenarios.findIndex((s) => s.id === a.dataset.scen);
          if (idx >= 0) {
            curScen = idx;
            curStep = 0;
            renderScenario();
            $('playbooks').scrollIntoView({ behavior: 'smooth' });
          }
        };
      });
      drawer.querySelectorAll('#drawer-gallery figure').forEach((fig) => {
        fig.onclick = () => openLightbox(
          openMod.slides.map((sl) => ({
            img: sl.img,
            badge: openMod.name,
            title: sl.title,
            caption: sl.caption,
            whenUseful: sl.whenUseful
          })),
          Number(fig.dataset.idx)
        );
      });
    } else {
      drawer.className = 'mod-drawer';
      drawer.innerHTML = '';
    }

    const grid = $('mod-grid');
    grid.innerHTML = '';
    filtered.forEach((m) => {
      const card = document.createElement('article');
      card.className = 'mod-card' + (m.slug === openModSlug ? ' selected' : '');
      card.onclick = () => {
        openModSlug = openModSlug === m.slug ? null : m.slug;
        renderCatalog();
        if (openModSlug) $('mod-drawer').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
      card.innerHTML = `
        <div class="mod-thumb">
          <img src="${esc(m.slides[0].img)}" alt="${esc(m.name)}" loading="lazy">
          <span class="mod-meta-pill">${m.features.length} features · ${m.slides.length} shots</span>
        </div>
        <div class="mod-body">
          <h3>${esc(m.name)}</h3>
          <p>${esc(m.summary)}</p>
          <div class="mod-foot">
            <span>Pairs with ${esc(m.pairsWith.slice(0, 2).join(', '))}</span>
            <strong>Details →</strong>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  function openLightbox(slides, idx) {
    lbSlides = slides;
    lbIdx = idx;
    updateLightbox();
    $('lightbox').hidden = false;
  }

  function updateLightbox() {
    const sl = lbSlides[lbIdx];
    $('lb-img').src = sl.img;
    $('lb-img').alt = sl.title;
    $('lb-badge').textContent = sl.badge || '';
    $('lb-index').textContent = `${lbIdx + 1} / ${lbSlides.length}`;
    $('lb-title').textContent = sl.title || '';
    $('lb-text').textContent = sl.caption || '';
    $('lb-useful').textContent = sl.whenUseful || '';
  }

  function closeLightbox() {
    $('lightbox').hidden = true;
  }

  $('pb-prev').onclick = () => {
    const len = DATA.scenarios[curScen].steps.length;
    curStep = (curStep - 1 + len) % len;
    renderScenario();
  };
  $('pb-next').onclick = () => {
    const len = DATA.scenarios[curScen].steps.length;
    curStep = (curStep + 1) % len;
    renderScenario();
  };
  $('feature-search').oninput = (e) => {
    query = e.target.value;
    renderCatalog();
  };
  $('lb-close').onclick = closeLightbox;
  $('lb-backdrop').onclick = closeLightbox;
  $('lb-prev').onclick = () => { lbIdx = (lbIdx - 1 + lbSlides.length) % lbSlides.length; updateLightbox(); };
  $('lb-next').onclick = () => { lbIdx = (lbIdx + 1) % lbSlides.length; updateLightbox(); };
  document.addEventListener('keydown', (e) => {
    if ($('lightbox').hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') { lbIdx = (lbIdx - 1 + lbSlides.length) % lbSlides.length; updateLightbox(); }
    if (e.key === 'ArrowRight') { lbIdx = (lbIdx + 1) % lbSlides.length; updateLightbox(); }
  });

  $('theme-toggle').onclick = () => {
    const root = document.documentElement;
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    $('theme-toggle').textContent = next === 'light' ? '☾' : '☀';
  };

  function applyHash() {
    const h = location.hash || '';
    if (h.startsWith('#scenario/')) {
      const id = h.slice('#scenario/'.length);
      const idx = DATA.scenarios.findIndex((s) => s.id === id);
      if (idx >= 0) { curScen = idx; curStep = 0; }
    } else if (h.startsWith('#mod/')) {
      const slug = h.slice('#mod/'.length);
      if (DATA.mods.some((m) => m.slug === slug)) openModSlug = slug;
    }
  }

  fetch('data/site-data.json')
    .then((r) => r.json())
    .then((d) => {
      DATA = d;
      applyHash();
      renderHeroStats();
      renderScenario();
      renderSynergies();
      renderCatalog();
    });
})();
