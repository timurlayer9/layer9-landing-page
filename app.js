/* =========================================================
   LAYER NINE — minimal page logic
   ========================================================= */

(function () {
  // Smooth scroll for in-page anchors
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 16;
      window.scrollTo({ top, behavior: 'smooth' });
      history.replaceState(null, '', id);
    });
  });

  // Contact form (no backend yet — local feedback only)
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      if (!btn) return;
      const original = btn.textContent;
      btn.textContent = 'Thanks — we’ll be in touch.';
      btn.disabled = true;
      setTimeout(() => {
        form.reset();
        btn.textContent = original;
        btn.disabled = false;
      }, 2400);
    });
  }

  // Reveal-on-scroll: minimal fade + 12px slide-up
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const revealSelectors = [
    '.hero .container > *',
    '.section .container > .eyebrow',
    '.section .container > .h2',
    '.section .container > .row-baseline',
    '.section .container > .lead',
    '.section .container > .two-col',
    '.list-rows li',
    '.cards-3 .card',
    '.cards-5 .card',
    '.timeline__col',
    '.flow',
    '.ownership',
    '.cta__copy > *',
    '.form > *',
    '.footer__brand',
    '.footer__col',
  ];

  const targets = document.querySelectorAll(revealSelectors.join(','));
  targets.forEach((el, i) => {
    el.setAttribute('data-reveal', '');
    // Stagger siblings within the same parent for a gentle cascade
    const parent = el.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter((c) => c.hasAttribute && c.hasAttribute('data-reveal'));
      const idx = siblings.indexOf(el);
      if (idx > -1) {
        el.style.transitionDelay = (idx * 60) + 'ms';
      }
    }
  });

  if (reduceMotion || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

  targets.forEach((el) => io.observe(el));
})();
