/* Motion design — Shoot Your Moment
   Chargé après main.js. Tout est ignoré si l'utilisateur préfère réduire les animations. */
{
  const root = document.documentElement;
  window.__symReady = true;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const pages = $$('[data-page]');
  const header = $('header');

  /* ---------- Grain ---------- */
  if (!reduce) document.body.insertAdjacentHTML('beforeend', '<div class="grain" aria-hidden="true"></div>');

  /* ---------- Découpe des titres en lettres ---------- */
  function split(el) {
    if (el.dataset.split) return;
    el.dataset.split = '1';
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(word => {
            if (!word) return;
            if (/^\s+$/.test(word)) { frag.append(' '); return; }
            const w = document.createElement('span');
            w.className = 'w'; w.setAttribute('aria-hidden', 'true');
            [...word].forEach(letter => {
              const c = document.createElement('span');
              c.className = 'ch'; c.textContent = letter; c.style.setProperty('--i', i++);
              w.append(c);
            });
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  }

  /* ---------- Marquage des éléments à révéler ---------- */
  const revealables = [];
  function mark(el, type, delay = 0) {
    if (type) el.dataset.reveal = type;
    el.style.setProperty('--d', delay + 'ms');
    revealables.push(el);
  }
  $$('h1.display, .content h2.display, footer h2.display, .legal h1').forEach(el => { split(el); mark(el); });
  $$('.hero').forEach(el => mark(el));
  $$('.eyebrow:not(.hero .eyebrow)').forEach(el => mark(el, 'up'));
  $$('.portfolio-grid .tile').forEach((el, i) => mark(el, 'frame', i * 110));
  $$('.photo-grid').forEach(grid => $$('.photo-card', grid).forEach((el, i) => mark(el, 'frame', (i % 3) * 120)));
  $$('.offer').forEach((el, i) => mark(el, 'up', (i % 4) * 80));
  $$('.process li').forEach((el, i) => mark(el, 'up', i * 140));
  $$('.sport-feature p, .about > p:not(.eyebrow), .contact > p:not(.eyebrow), .contact-lines, .quote-form, .legal p').forEach(el => mark(el, 'up', 120));

  function startReveals() {
    if (reduce) { revealables.forEach(el => el.classList.add('in')); return; }
    // getBoundingClientRect (et non IntersectionObserver) : il ignore le clip-path de l'état caché
    const check = () => {
      const limit = innerHeight * 0.92;
      revealables.forEach(el => {
        if (el.classList.contains('in') || !el.offsetParent) return;
        const r = el.getBoundingClientRect();
        if (r.top < limit && r.bottom > 0) el.classList.add('in');
      });
    };
    let queued = false;
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; check(); }); } };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    addEventListener('hashchange', () => setTimeout(check, 60));
    $$('details').forEach(d => d.addEventListener('toggle', queue));
    check();
    // Rejouer les animations quand on revient sur une page
    window.addEventListener('hashchange', () => {
      pages.filter(p => p.hidden).forEach(p => $$('.in', p).forEach(el => el.classList.remove('in')));
    });
  }

  /* ---------- Intro : compteur, mise au point, déclenchement ---------- */
  function intro() {
    const el = $('.intro');
    if (!el || !root.classList.contains('intro-on') || reduce) {
      root.classList.remove('intro-on');
      return Promise.resolve();
    }
    return new Promise(resolve => {
      const count = $('.intro-count span', el);
      const core = $('.intro-core', el);
      const duration = 1500;
      const t0 = performance.now();
      let done = false;
      const finish = () => {
        if (done) return; done = true;
        el.classList.add('shot');
        setTimeout(() => { el.classList.add('open'); resolve(); }, 260);
        setTimeout(() => { root.classList.remove('intro-on'); el.remove(); }, 1300);
      };
      const tick = now => {
        if (done) return;
        const t = Math.min(1, (now - t0) / duration);
        const p = 1 - Math.pow(1 - t, 3);
        count.textContent = String(Math.round(p * 100)).padStart(3, '0');
        core.style.setProperty('--p', p);
        if (t < 1) requestAnimationFrame(tick); else setTimeout(finish, 180);
      };
      requestAnimationFrame(tick);
      el.addEventListener('click', finish);
      addEventListener('keydown', finish, { once: true });
    });
  }

  /* ---------- Viseur : timecode, mise au point qui suit la souris ---------- */
  function viewfinder() {
    // HUD allégé sur les autres pages
    const labels = { sport: ['1/2000', 'F2.8', 'ISO 6400'], evenements: ['1/250', 'F2', 'ISO 1600'], mariages: ['1/500', 'F1.8', 'ISO 400'], portraits: ['1/200', 'F1.4', 'ISO 100'] };
    pages.forEach(p => {
      const hero = $('.hero', p);
      if (!hero || $('.vf', hero) || !labels[p.dataset.page]) return;
      const [s, f, iso] = labels[p.dataset.page];
      hero.insertAdjacentHTML('afterbegin', `<div class="vf vf-lite" aria-hidden="true"><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>
        <div class="vf-top"><span class="rec"><b></b>REC</span><span class="tc">00:00:00:00</span><span>RAW</span></div>
        <div class="vf-bottom"><span>${s}</span><span>${f}</span><span>${iso}</span></div></div>`);
    });

    // Timecode qui défile (25 i/s)
    const tcs = $$('.tc');
    const start = performance.now();
    const pad = n => String(n).padStart(2, '0');
    setInterval(() => {
      if (document.hidden) return;
      const f = Math.floor((performance.now() - start) / 40);
      const txt = `00:${pad(Math.floor(f / 1500) % 60)}:${pad(Math.floor(f / 25) % 60)}:${pad(f % 25)}`;
      tcs.forEach(t => { if (t.offsetParent) t.textContent = txt; });
    }, 40);

    // Mise au point
    const vf = $('.home .vf');
    const focus = vf && $('.vf-focus', vf);
    if (!focus) return;
    const lock = () => {
      focus.classList.remove('locked', 'hunt'); void focus.offsetWidth;
      focus.classList.add('hunt');
      setTimeout(() => focus.classList.add('locked'), 650);
    };
    const hero = vf.closest('.hero');
    let wasIn = false;
    const watch = new MutationObserver(() => {
      const isIn = hero.classList.contains('in');
      if (isIn && !wasIn) setTimeout(lock, 900);
      wasIn = isIn;
    });
    watch.observe(hero, { attributes: true, attributeFilter: ['class'] });
    if (hero.classList.contains('in')) setTimeout(lock, 900);

    if (!finePointer || reduce) return;
    let timer;
    hero.addEventListener('pointermove', e => {
      const r = vf.getBoundingClientRect();
      if (e.clientX < r.left) return;
      const x = Math.max(12, Math.min(88, (e.clientX - r.left) / r.width * 100));
      const y = Math.max(12, Math.min(82, (e.clientY - r.top) / r.height * 100));
      focus.style.setProperty('--fx', x + '%'); focus.style.setProperty('--fy', y + '%');
      focus.classList.remove('locked');
      clearTimeout(timer); timer = setTimeout(lock, 260);
    });
    hero.addEventListener('pointerleave', () => {
      focus.style.removeProperty('--fx'); focus.style.removeProperty('--fy');
      clearTimeout(timer); timer = setTimeout(lock, 500);
    });
  }

  /* ---------- Scroll : header, progression, parallaxe, bandeaux ---------- */
  function scrollFx() {
    const tracks = $$('.marquee-track, .film-track').map((el, i) => ({ el, x: 0, dir: i ? 1 : -1, base: i ? .55 : .8 }));
    let lastY = scrollY, velocity = 0, sign = 1;
    const loop = () => {
      const y = scrollY;
      const dy = y - lastY; lastY = y;
      if (dy) sign = dy > 0 ? 1 : -1;
      velocity += (Math.min(Math.abs(dy), 80) - velocity) * 0.12;

      header && header.classList.toggle('scrolled', y > 10);
      const max = document.documentElement.scrollHeight - innerHeight;
      root.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : 0);

      if (!reduce) {
        const page = pages.find(p => !p.hidden);
        const hero = page && $('.hero', page);
        if (hero && y < hero.offsetHeight + 200) $$('img', hero).forEach(img => img.style.setProperty('--py', (y * 0.22).toFixed(1) + 'px'));
        tracks.forEach(t => {
          if (!t.el.offsetParent) return;
          const half = t.el.scrollWidth / 2;
          t.x += t.dir * sign * (t.base + velocity * 0.35);
          if (t.x <= -half) t.x += half;
          if (t.x > 0) t.x -= half;
          t.el.style.transform = `translate3d(${t.x.toFixed(2)}px,0,0)`;
        });
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- Transition entre pages : rideau ---------- */
  function transitions() {
    if (reduce) return;
    const wipe = document.createElement('div');
    wipe.className = 'wipe'; wipe.setAttribute('aria-hidden', 'true');
    wipe.innerHTML = '<span></span>';
    document.body.append(wipe);
    const pageFor = id => {
      const key = id.replace(/^galerie-/, '') || 'accueil';
      return pages.find(p => p.dataset.page === key);
    };
    let busy = false;
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || busy || e.metaKey || e.ctrlKey) return;
      const id = a.getAttribute('href').slice(1);
      const target = pageFor(id);
      const current = pages.find(p => !p.hidden);
      if (!target || target === current) return;
      e.preventDefault(); e.stopPropagation();
      busy = true;
      $('span', wipe).textContent = target.dataset.page === 'accueil' ? 'Moment' : $('h1', target).getAttribute('aria-label') || $('h1', target).textContent;
      wipe.className = 'wipe cover';
      setTimeout(() => {
        location.hash = id;
        setTimeout(() => {
          wipe.className = 'wipe cover leave';
          setTimeout(() => { wipe.className = 'wipe'; busy = false; }, 700);
        }, 120);
      }, 620);
    }, true);
  }

  /* ---------- Curseur viseur ---------- */
  function cursor() {
    if (!finePointer || reduce) return;
    root.classList.add('has-cursor');
    const c = document.createElement('div');
    c.className = 'cursor hide'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<b><span>Voir</span></b><i></i>';
    document.body.append(c);
    const ring = $('b', c), dot = $('i', c);
    let mx = -100, my = -100, rx = -100, ry = -100;
    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      c.classList.remove('hide');
      const t = e.target.closest ? e.target : null;
      const view = t && t.closest('.zoom, .tile');
      const link = !view && t && t.closest('a, button, summary, select, input, textarea, label');
      c.classList.toggle('view', !!view);
      c.classList.toggle('link', !!link);
    }, { passive: true });
    document.addEventListener('pointerleave', () => c.classList.add('hide'));
    addEventListener('pointerdown', () => c.classList.add('down'));
    addEventListener('pointerup', () => c.classList.remove('down'));
    const loop = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    // Boutons « magnétiques »
    $$('.button').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- Agrandissement : effet « développement » ---------- */
  function lightbox() {
    const img = $('dialog img');
    if (!img || reduce) return;
    const shoot = () => { img.classList.remove('shoot'); void img.offsetWidth; img.classList.add('shoot'); };
    $$('.zoom').forEach(b => b.addEventListener('click', shoot));
    $$('dialog [data-step]').forEach(b => b.addEventListener('click', shoot));
    $('dialog').addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') shoot(); });
  }

  viewfinder();
  scrollFx();
  transitions();
  cursor();
  lightbox();
  intro().then(startReveals);
}
