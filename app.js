/* =========================================================
   LAYER 9 — app logic
   ========================================================= */
(function(){

  // ---------- SMOOTH-SCROLL NAV JUMP ----------
  document.querySelectorAll('a[data-jump]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href') || '';
      if(!href.startsWith('#')) return;
      const id = href.slice(1);
      const target = document.getElementById(id);
      if(!target) return;
      e.preventDefault();
      const navH = document.querySelector('.nav')?.offsetHeight || 72;
      const y = target.getBoundingClientRect().top + window.scrollY - navH + 1;
      window.scrollTo({ top: y, behavior: 'smooth' });
      history.replaceState(null, '', href);
    });
  });

  // ---------- TWEAKS ----------
  const defaults = window.__TWEAKS__ || {};
  const state = { ...defaults };

  const applyState = () => {
    const b = document.body;

    // accent
    document.documentElement.style.setProperty('--accent', state.accent);

    // bg
    b.classList.remove('bg-paper','bg-white','bg-dark');
    b.classList.add('bg-' + state.bg);

    // density
    b.classList.toggle('is-compact', state.density === 'compact');

    // type pairing
    b.classList.remove('type-grotesk-plex','type-space-jet','type-mono-mono');
    b.classList.add('type-' + state.typePairing);

    // hero variant
    b.classList.toggle('hero-bigtype', state.heroVariant === 'bigtype');

    // motion
    b.classList.toggle('no-motion', !state.motion);
  };
  applyState();

  const pushEdits = (partial) => {
    try {
      window.parent.postMessage({ type: '__edit_mode_set_keys', edits: partial }, '*');
    } catch(e){}
  };

  const setTweak = (k, v) => {
    state[k] = v;
    applyState();
    pushEdits({ [k]: v });
    renderTweaks();
  };

  // ---------- HERO VIZ (OOO motif, dot grid + circle outline + solid circle) ----------
  const renderHeroViz = () => {
    const host = document.getElementById('hero-viz');
    if(!host) return;
    const r = host.getBoundingClientRect();
    const w = Math.max(400, r.width||600), h = Math.max(400, r.height||600);
    const svg = `
    <svg class="viz" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="var(--rule)" stroke-width="0.5"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)"/>

      <!-- corner crops -->
      <g stroke="var(--muted)" stroke-width="1" fill="none">
        <path d="M16 16 h20 M16 16 v20"/>
        <path d="M${w-16} 16 h-20 M${w-16} 16 v20"/>
        <path d="M16 ${h-16} h20 M16 ${h-16} v-20"/>
        <path d="M${w-16} ${h-16} h-20 M${w-16} ${h-16} v-20"/>
      </g>

      <!-- labels -->
      <g font-family="var(--font-mono)" font-size="11" fill="var(--muted)" letter-spacing="0.1em">
        <text x="24" y="40">LAYER 9 / AGENT.CTX.001</text>
        <text x="${w-24}" y="40" text-anchor="end">◐ ACTIVE</text>
        <text x="24" y="${h-24}">DOTS 289 · SCAN 0.42s</text>
        <text x="${w-24}" y="${h-24}" text-anchor="end">[OK]</text>
      </g>

      <!-- O · O · O composition in middle -->
      <g id="viz-center" transform="translate(${w/2}, ${h/2})">
        <!-- outline circle left -->
        <circle cx="${-w*0.18}" cy="0" r="${Math.min(w,h)*0.11}" fill="none" stroke="currentColor" stroke-width="3"/>

        <!-- dot grid center -->
        <g id="dot-grid"></g>

        <!-- solid circle right -->
        <circle cx="${w*0.18}" cy="0" r="${Math.min(w,h)*0.11}" fill="var(--accent)"/>
      </g>
    </svg>`;
    host.innerHTML = svg;

    // build 7x7 dot grid
    const center = host.querySelector('#dot-grid');
    const rows = 7, cols = 7, gap = Math.min(w,h) * 0.028;
    const totalW = (cols-1) * gap;
    for(let r = 0; r < rows; r++){
      for(let c = 0; c < cols; c++){
        const cx = -totalW/2 + c*gap;
        const cy = -totalW/2 + r*gap;
        const dot = document.createElementNS('http://www.w3.org/2000/svg','circle');
        dot.setAttribute('cx', cx);
        dot.setAttribute('cy', cy);
        dot.setAttribute('r', Math.max(3, gap*0.22));
        dot.setAttribute('fill', 'var(--ink)');
        dot.style.opacity = 0.9;
        dot.dataset.r = r; dot.dataset.c = c;
        center.appendChild(dot);
      }
    }

    // subtle wave animation
    if(!document.body.classList.contains('no-motion')){
      let t = 0;
      let raf;
      const dots = center.querySelectorAll('circle');
      const loop = () => {
        t += 0.025;
        dots.forEach(d => {
          const r = +d.dataset.r, c = +d.dataset.c;
          const wave = Math.sin((r+c)*0.6 + t) * 0.5 + 0.5;
          d.style.opacity = 0.25 + wave*0.75;
          d.setAttribute('r', (Math.max(2, gap*0.18) + wave * gap*0.12).toFixed(2));
        });
        raf = requestAnimationFrame(loop);
      };
      loop();
    }
  };
  renderHeroViz();
  window.addEventListener('resize', () => {
    clearTimeout(window.__vizT);
    window.__vizT = setTimeout(renderHeroViz, 200);
  });

  // ---------- MARQUEE CONTENT ----------
  const marqueeItems = [
    "CONTEXT BASE", "PROCESS", "UPDATE", "ROUTE", "TRIGGER", "ESCALATE",
    "◐ AGENTS IN YOUR TOOLS", "LAYER 9 / MMXXV", "AI INFRASTRUCTURE",
    "ONE SYSTEM", "NO NEW TABS", "APPROVAL GATES", "FULL AUDITABILITY"
  ];
  const mkMarquee = (el, repeat = 2) => {
    if(!el) return;
    let html = '';
    for(let i = 0; i < repeat; i++){
      marqueeItems.forEach((m, idx) => {
        const cls = (idx % 3 === 2) ? 'dot' : '';
        html += `<span class="${cls}">${m}</span><span class="dot">◉</span>`;
      });
    }
    el.innerHTML = html;
  };
  mkMarquee(document.getElementById('marquee-track'));
  mkMarquee(document.getElementById('mission-ticker'), 3);

  // ---------- PROCESS SCROLL ----------
  const processSteps = document.querySelectorAll('.process__step');
  const processNum = document.getElementById('process-num');
  const processKicker = document.getElementById('process-kicker');
  const processCounter = document.getElementById('process-counter');
  if(processSteps.length){
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if(e.isIntersecting){
          const step = e.target.dataset.step;
          const kicker = e.target.dataset.kicker;
          if(processNum) processNum.textContent = step;
          if(processKicker) processKicker.textContent = kicker;
          if(processCounter) processCounter.textContent = step;
          processSteps.forEach(s => s.classList.toggle('is-inactive', s !== e.target));
        }
      });
    }, { rootMargin: "-40% 0px -40% 0px", threshold: 0 });
    processSteps.forEach(s => io.observe(s));
  }

  // ---------- PROBLEM PINNED NARRATIVE ----------
  const problemSection = document.querySelector('.problem');
  const statements = document.querySelectorAll('.problem__statement');
  const problemCounter = document.getElementById('problem-counter');
  const problemBar = document.getElementById('problem-bar');
  if(problemSection && statements.length){
    const onScroll = () => {
      const rect = problemSection.getBoundingClientRect();
      const total = problemSection.offsetHeight - window.innerHeight;
      const scrolled = Math.max(0, -rect.top);
      const progress = Math.min(1, Math.max(0, scrolled / total));
      const n = statements.length;
      const idx = Math.min(n - 1, Math.floor(progress * n));
      statements.forEach((s, i) => s.classList.toggle('is-active', i === idx));
      if(problemCounter) problemCounter.textContent = String(idx+1).padStart(2,'0');
      if(problemBar) problemBar.style.width = (((idx+1)/n)*100) + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ---------- REVEAL ON SCROLL ----------
  const revealEls = document.querySelectorAll('.reveal');
  if(revealEls.length){
    const ro = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if(e.isIntersecting){ e.target.classList.add('is-in'); ro.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => ro.observe(el));
  }

  // ---------- TWEAKS PANEL ----------
  const tweaksRoot = document.getElementById('tweaks-root');
  let tweaksOpen = false;
  const accentColors = [
    { v: '#ff4a1c', label: 'Orange' },
    { v: '#111111', label: 'Ink' },
    { v: '#0033ff', label: 'Blue' },
    { v: '#d4ff3a', label: 'Lime' },
    { v: '#8a6cff', label: 'Violet' }
  ];

  function renderTweaks(){
    if(!tweaksRoot || !tweaksOpen) return;
    tweaksRoot.innerHTML = `
      <div class="tweaks">
        <div class="tweaks__head">
          <span>Tweaks · Layer 9</span>
          <span class="close" id="tweaks-close">×</span>
        </div>
        <div class="tweaks__body">

          <div class="tweaks__row">
            <span class="label">Accent</span>
            <div class="tweaks__seg tweaks__seg--colors">
              ${accentColors.map(c => `
                <button data-k="accent" data-v="${c.v}" style="--c:${c.v}"
                  aria-pressed="${state.accent===c.v}" title="${c.label}"></button>
              `).join('')}
            </div>
          </div>

          <div class="tweaks__row">
            <span class="label">Background</span>
            <div class="tweaks__seg">
              ${['paper','white','dark'].map(v => `
                <button data-k="bg" data-v="${v}" aria-pressed="${state.bg===v}">${v}</button>
              `).join('')}
            </div>
          </div>

          <div class="tweaks__row">
            <span class="label">Density</span>
            <div class="tweaks__seg">
              ${['airy','compact'].map(v => `
                <button data-k="density" data-v="${v}" aria-pressed="${state.density===v}">${v}</button>
              `).join('')}
            </div>
          </div>

          <div class="tweaks__row">
            <span class="label">Type pairing</span>
            <div class="tweaks__seg">
              ${[
                {v:'grotesk-plex', l:'Inter + Plex'},
                {v:'space-jet', l:'Space + Jet'},
                {v:'mono-mono', l:'All Mono'}
              ].map(o => `
                <button data-k="typePairing" data-v="${o.v}" aria-pressed="${state.typePairing===o.v}">${o.l}</button>
              `).join('')}
            </div>
          </div>

          <div class="tweaks__row">
            <span class="label">Hero variant</span>
            <div class="tweaks__seg">
              ${['split','bigtype'].map(v => `
                <button data-k="heroVariant" data-v="${v}" aria-pressed="${state.heroVariant===v}">${v}</button>
              `).join('')}
            </div>
          </div>

          <div class="tweaks__row">
            <span class="label">Motion</span>
            <div class="tweaks__seg">
              <button data-k="motion" data-v="true" aria-pressed="${state.motion===true}">on</button>
              <button data-k="motion" data-v="false" aria-pressed="${state.motion===false}">off</button>
            </div>
          </div>

        </div>
      </div>
    `;
    tweaksRoot.querySelectorAll('button[data-k]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.k;
        let v = btn.dataset.v;
        if(v === 'true') v = true;
        else if(v === 'false') v = false;
        setTweak(k, v);
      });
    });
    const close = document.getElementById('tweaks-close');
    if(close) close.addEventListener('click', () => { tweaksOpen = false; renderTweaksPanel(); });
  }
  function renderTweaksPanel(){
    if(tweaksOpen){ renderTweaks(); }
    else if(tweaksRoot){ tweaksRoot.innerHTML = ''; }
  }

  // edit-mode host protocol
  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if(d.type === '__activate_edit_mode'){ tweaksOpen = true; renderTweaksPanel(); }
    else if(d.type === '__deactivate_edit_mode'){ tweaksOpen = false; renderTweaksPanel(); }
  });
  try{ window.parent.postMessage({ type: '__edit_mode_available' }, '*'); }catch(e){}

})();
