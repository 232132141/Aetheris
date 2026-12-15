/* AETHERIS — sistema de movimento (GSAP + ScrollTrigger)
   - Tudo que é escondido para animar é escondido pelo próprio GSAP: sem JS ou com movimento
     reduzido, o conteúdo aparece normalmente.
   - Cada página cria um gsap.matchMedia próprio; ao trocar de página ele é revertido
     (remove ScrollTriggers, pins e estilos inline). */
gsap.registerPlugin(ScrollTrigger);

const Motion = (() => {
  // Decisão do cliente: o site anima sempre, mesmo com 'reduzir movimento' ativo no aparelho.
  // Para voltar a respeitar a preferência, troque ALWAYS_ANIMATE para false.
  const ALWAYS_ANIMATE = true;
  const REDUCE = ALWAYS_ANIMATE ? '(max-width: 0px)' : '(prefers-reduced-motion: reduce)';
  const reduced = () => matchMedia(REDUCE).matches;
  const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
  let mm = null;
  let cleanups = [];

  /* ---------- utilidades ---------- */
  function splitWords(el, inner = true) {
    if (el.dataset.splitDone) return el.querySelectorAll('.w > span, .wd');
    const html = el.innerHTML;
    // separa preservando tags inline (<em>, <strong>, <br>)
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    const out = [];
    const walk = (node, wrapTag) => {
      node.childNodes.forEach((n) => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { out.push(' '); return; }
            const word = wrapTag ? `<${wrapTag}>${part}</${wrapTag}>` : part;
            out.push(inner ? `<span class="w"><span>${word}</span></span>` : `<span class="wd">${word}</span>`);
          });
        } else if (n.nodeName === 'BR') out.push('<br>');
        else walk(n, n.nodeName.toLowerCase());
      });
    };
    walk(tmp, null);
    el.innerHTML = out.join('');
    el.dataset.splitDone = '1';
    return el.querySelectorAll(inner ? '.w > span' : '.wd');
  }

  const onImgReady = (root = document) => {
    root.querySelectorAll('img.lazy').forEach((im) => {
      if (im.complete && im.naturalWidth) im.classList.add('is-loaded');
    });
  };
  document.addEventListener('load', (e) => {
    if (e.target.tagName === 'IMG') {
      e.target.classList.add('is-loaded');
      clearTimeout(onImgReady.t);
      onImgReady.t = setTimeout(() => ScrollTrigger.refresh(), 250);
    }
  }, true);

  /* ---------- header / progresso / brilho ambiente ---------- */
  function initGlobal() {
    const header = document.querySelector('.header');
    const bar = document.querySelector('.header__progress i');
    let lastY = 0;
    ScrollTrigger.create({
      start: 0, end: 'max', __global: true,
      onUpdate(self) {
        const y = self.scroll();
        header.classList.toggle('is-scrolled', y > 40);
        const goingDown = y > lastY && y > 400;
        header.classList.toggle('is-hidden', goingDown && !document.body.classList.contains('is-locked'));
        lastY = y;
        bar.style.transform = `scaleX(${self.progress})`;
      },
    });

    const amb = document.createElement('div');
    amb.className = 'ambient';
    amb.setAttribute('aria-hidden', 'true');
    document.body.prepend(amb);

    if (fine() && !reduced()) {
      const glow = document.createElement('div');
      glow.className = 'cursor-glow';
      document.body.appendChild(glow);
      const xTo = gsap.quickTo(glow, 'x', { duration: 0.8, ease: 'power3' });
      const yTo = gsap.quickTo(glow, 'y', { duration: 0.8, ease: 'power3' });
      addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); }, { passive: true });
    }
  }

  /* ---------- intro cinematográfica ---------- */
  function intro() {
    return new Promise((resolve) => {
      const loader = document.querySelector('.loader');
      if (reduced()) { loader.remove(); document.body.classList.remove('is-loading'); heroIntro(); resolve(); return; }
      const pct = loader.querySelector('.loader__pct');
      const heroImg = null;
      const counter = { v: 0 };
      const tl = gsap.timeline({
        defaults: { ease: 'expo.out' },
        onComplete() { loader.remove(); resolve(); },
      });
      tl.from('.loader__logo span', { yPercent: 120, opacity: 0, duration: 1.1, stagger: 0.06 })
        .to(counter, {
          v: 100, duration: 1.4, ease: 'power2.inOut',
          onUpdate: () => { pct.textContent = `${Math.round(counter.v)}%`; },
        }, 0.2)
        .to('.loader__bar i', { scaleX: 1, duration: 1.4, ease: 'power2.inOut' }, 0.2)
        .add(() => {
          if (heroImg && !heroImg.complete) {
            tl.pause();
            const go = () => tl.resume();
            heroImg.addEventListener('load', go, { once: true });
            setTimeout(go, 1200);
          }
        })
        .to('.loader__inner', { opacity: 0, y: -30, duration: 0.6, ease: 'power2.in' })
        .add(() => document.body.classList.remove('is-loading'))
        .to('.loader__panel--top', { yPercent: -100, duration: 1.2, ease: 'expo.inOut' }, '<0.1')
        .to('.loader__panel--bottom', { yPercent: 100, duration: 1.2, ease: 'expo.inOut' }, '<');
      // o hero começa a entrar enquanto as cortinas abrem
      tl.add(() => heroIntro(), '-=1.05');
    });
  }

  function heroIntro(short = false) {
    const hero = document.querySelector('[data-kb]');
    if (!hero) return; // o hero do teclado anima sempre (decisão do cliente)
    const d = short ? 0.7 : 1;
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.fromTo(KB.state, { intro: 0 }, { intro: 1, duration: 2.6 * d }, 0)
      .from('.kb__canvas', { opacity: 0, duration: 1.6 * d, ease: 'power2.out' }, 0)
      .from('[data-kb-word]', { opacity: 0, scale: 0.85, duration: 2.4 * d }, 0)
      .from('[data-hero-title] .line > span', { yPercent: 115, rotate: 3, duration: 1.4 * d, stagger: 0.12 }, 0.3 * d)
      .from('[data-hero-eyebrow]', { opacity: 0, y: 20, duration: 1 }, 0.5 * d)
      .from('[data-hero-sub]', { opacity: 0, y: 30, duration: 1.2 }, 0.8 * d)
      .from('[data-hero-ctas] > *', { opacity: 0, y: 30, stagger: 0.1, duration: 1.1 }, 0.95 * d)
      .from('[data-kb-hint] > *', { opacity: 0, y: -10, stagger: 0.1, duration: 1 }, 1.3 * d);
  }

  /* ---------- revelações genéricas ---------- */
  function genericReveals(root) {
    // títulos: palavras sobem de dentro de uma máscara
    root.querySelectorAll('[data-split]').forEach((el) => {
      const words = splitWords(el);
      gsap.from(words, {
        yPercent: 110, rotate: 4, duration: 1.2, ease: 'expo.out', stagger: 0.05,
        scrollTrigger: { trigger: el, start: 'top 88%' },
      });
    });

    // elementos com direção
    const dirs = { up: { y: 50 }, down: { y: -50 }, left: { x: -60 }, right: { x: 60 }, scale: { scale: 0.92, y: 30 } };
    root.querySelectorAll('[data-reveal]').forEach((el) => {
      gsap.from(el, {
        ...dirs[el.dataset.reveal] || dirs.up, opacity: 0, duration: 1.2, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 90%' },
      });
    });

    // grids de produtos: cards em sequência, com pequenos intervalos
    root.querySelectorAll('[data-batch]').forEach((grid) => batchCards(grid.querySelectorAll('[data-card]')));

    // parallax de fundos
    root.querySelectorAll('[data-parallax]').forEach((im) => {
      const amt = parseFloat(im.dataset.parallax);
      const trig = im.closest('section') || im.parentElement;
      gsap.fromTo(im, { yPercent: -amt / 2, scale: 1.08 }, {
        yPercent: amt / 2, scale: 1, ease: 'none',
        scrollTrigger: { trigger: trig, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });

    // contadores
    root.querySelectorAll('[data-count]').forEach((el) => {
      const to = parseFloat(el.dataset.count);
      const dec = +el.dataset.dec || 0;
      const suf = el.dataset.suffix || '';
      const o = { v: 0 };
      el.textContent = (0).toFixed(dec).replace('.', ',') + suf; // o HTML já traz o valor final; só zera quando vai animar
      ScrollTrigger.create({
        trigger: el, start: 'top 90%', once: true,
        onEnter: () => gsap.to(o, {
          v: to, duration: 2, ease: 'power3.out',
          onUpdate: () => { el.textContent = o.v.toFixed(dec).replace('.', ',') + suf; },
        }),
      });
    });
  }

  function batchCards(cards) {
    if (!cards.length) return;
    gsap.set(cards, { opacity: 0, y: 70, rotateX: -8, transformPerspective: 900 });
    ScrollTrigger.batch(cards, {
      start: 'top 92%',
      onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, rotateX: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09, overwrite: true, clearProps: 'transform,transformPerspective' }),
    });
  }

  /* ---------- HOME ---------- */
  function heroScroll(root, { desktop }) {
    // Hero: teclado desmontado que se monta conforme a rolagem (seção fixada)
    const kb = root.querySelector('[data-kb]');
    if (KB.ready) {
      const tl = gsap.timeline({ defaults: { ease: 'none' } });
      tl.to(KB.state, { T: 10, duration: 10 }, 0)
        .to('[data-kb-intro]', { opacity: 0, y: -70, duration: 0.8, ease: 'power1.in' }, 0.05)
        .to('[data-kb-hint]', { opacity: 0, duration: 0.3 }, 0)
        .fromTo('[data-kb-word]', { scale: 1 }, { scale: 1.25, opacity: 0.35, duration: 10 }, 0)
        .fromTo('[data-kb-hud]', { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: 'power2.out' }, 0.45);
      const steps = [...kb.querySelectorAll('[data-kb-step]')];
      const times = KB.STEPS;
      steps.forEach((el, i) => {
        const a = times[i], b = i + 1 < times.length ? times[i + 1] : 8.6;
        tl.fromTo(el, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' }, a + 0.05)
          .to(el, { autoAlpha: 0, y: -40, duration: 0.25, ease: 'power2.in' }, b - 0.2);
      });
      tl.to('[data-kb-hud]', { autoAlpha: 0, duration: 0.3 }, 8.5)
        .fromTo('[data-kb-final]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 8.7)
        .from('[data-kb-final] .r', { yPercent: 60, opacity: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out' }, 8.7)
        .to({}, { duration: 0.6 }, 9.4);
      const fill = kb.querySelector('[data-kb-fill]');
      const items = [...kb.querySelectorAll('.kb__hud li')];
      ScrollTrigger.create({
        trigger: kb, start: 'top top', end: () => `+=${innerHeight * (desktop ? 6 : 4.5)}`,
        pin: true, scrub: 1, animation: tl, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: () => {
          const T = KB.state.T;
          fill.style.transform = `scaleY(${tl.progress()})`;
          let idx = -1; times.forEach((s, i) => { if (T >= s - 0.05) idx = i; });
          items.forEach((li, i) => { li.classList.toggle('is-active', i === idx); li.classList.toggle('is-done', i < idx); });
        },
      });
    }

  }

  function home(root, { desktop, mobile }) {
    // Marquee ligado à rolagem, linhas em direções opostas
    root.querySelectorAll('[data-marquee]').forEach((row) => {
      const dir = +row.dataset.marquee;
      gsap.fromTo(row.firstElementChild, { xPercent: dir > 0 ? -30 : 0 }, {
        xPercent: dir > 0 ? 0 : -30, ease: 'none',
        scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: 0.4 },
      });
    });

    // Manifesto: palavras acendem conforme a rolagem
    const mw = splitWords(root.querySelector('[data-words]'), false);
    gsap.fromTo(mw, { opacity: 0.12 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: '[data-words]', start: 'top 80%', end: 'bottom 50%', scrub: true },
    });

    // Categorias: cortina + profundidade
    const cats = root.querySelectorAll('[data-cat]');
    gsap.set(cats, { clipPath: 'inset(100% 0% 0% 0% round 22px)' });
    ScrollTrigger.batch(cats, {
      start: 'top 88%',
      onEnter: (b) => {
        gsap.to(b, { clipPath: 'inset(0% 0% 0% 0% round 22px)', duration: 1.4, ease: 'expo.inOut', stagger: 0.12, clearProps: 'clipPath' });
        gsap.from(b.map((c) => c.querySelector('.cat__info')), { y: 40, opacity: 0, duration: 1.2, delay: 0.5, ease: 'expo.out', stagger: 0.12 });
      },
    });
    cats.forEach((c) => {
      gsap.fromTo(c.querySelector('[data-inner]'), { yPercent: -7 }, {
        yPercent: 7, ease: 'none',
        scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
    if (desktop && fine()) tilt(root.querySelectorAll('[data-tilt]'));

    // Lançamentos: rolagem horizontal fixada (desktop) / carrossel nativo (mobile)
    const launch = root.querySelector('[data-hscroll]');
    const track = launch.querySelector('[data-htrack]');
    const lcards = launch.querySelectorAll('[data-launch]');
    const countEl = launch.querySelector('[data-hcount]');
    const progEl = launch.querySelector('[data-hprogress]');
    if (desktop) {
      const dist = () => track.scrollWidth - launch.querySelector('.launch__viewport').clientWidth;
      const tween = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: launch, start: 'top top', end: () => `+=${dist()}`, pin: launch.querySelector('.launch__pin'),
          scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate(self) {
            progEl.style.transform = `scaleX(${self.progress})`;
            countEl.textContent = String(Math.min(lcards.length, Math.floor(self.progress * lcards.length) + 1)).padStart(2, '0');
          },
        },
      });
      lcards.forEach((card) => {
        gsap.fromTo(card.querySelector('[data-limg]'), { scale: 1.35, xPercent: -10 }, {
          scale: 1, xPercent: 0, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'center center', scrub: true },
        });
        gsap.from(card.querySelector('.launch-card__body'), {
          opacity: 0, y: 40, ease: 'power2.out',
          scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 85%', end: 'left 45%', scrub: true },
        });
      });
    } else {
      batchCards(lcards);
      const vp = launch.querySelector('.launch__viewport');
      const onS = () => {
        const p = vp.scrollLeft / Math.max(1, vp.scrollWidth - vp.clientWidth);
        progEl.style.transform = `scaleX(${p})`;
        countEl.textContent = String(Math.min(lcards.length, Math.round(p * (lcards.length - 1)) + 1)).padStart(2, '0');
      };
      vp.addEventListener('scroll', onS, { passive: true });
      cleanups.push(() => vp.removeEventListener('scroll', onS));
    }

    // Produto em destaque: composição fixada onde a imagem é a protagonista
    const spot = root.querySelector('[data-spot]');
    if (desktop) {
      const stl = gsap.timeline({
        scrollTrigger: { trigger: spot, start: 'top top', end: '+=160%', pin: spot.querySelector('.spot__pin'), scrub: 0.8, anticipatePin: 1 },
        defaults: { ease: 'none' },
      });
      stl.fromTo('[data-spot-ring]', { scale: 0.3, opacity: 0 }, { scale: 1.15, opacity: 1, duration: 1 }, 0)
        .fromTo('[data-spot-media]', { scale: 0.55, rotate: -10, clipPath: 'circle(22% at 50% 50%)', filter: 'brightness(0.4)' },
          { scale: 1, rotate: 0, clipPath: 'circle(70% at 50% 50%)', filter: 'brightness(1)', duration: 1 }, 0)
        .fromTo('[data-spot-word]', { xPercent: 25 }, { xPercent: -25, duration: 2 }, 0)
        .from('[data-spec]', { opacity: 0, y: 40, scale: 0.9, stagger: 0.18, duration: 0.4 }, 0.6)
        .from('[data-spot-copy] > *', { opacity: 0, x: 60, stagger: 0.08, duration: 0.4 }, 0.9)
        .to('[data-spot-media]', { yPercent: -4, duration: 0.6 }, 1.4);
    } else {
      gsap.from('[data-spot-media]', { scale: 0.7, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: spot, start: 'top 75%' } });
      gsap.from('[data-spot-copy] > *, [data-spec]', { opacity: 0, y: 40, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '[data-spot-copy]', start: 'top 85%' } });
      gsap.fromTo('[data-spot-word]', { xPercent: 15 }, { xPercent: -25, ease: 'none', scrollTrigger: { trigger: spot, start: 'top bottom', end: 'bottom top', scrub: true } });
    }

    // Ofertas: título em máscara + cards flutuando em profundidades diferentes
    gsap.from('[data-offers-title] .line > span', {
      yPercent: 115, duration: 1.3, stagger: 0.12, ease: 'expo.out',
      scrollTrigger: { trigger: '[data-offers-title]', start: 'top 85%' },
    });
    root.querySelectorAll('[data-float]').forEach((f) => {
      const s = parseFloat(f.dataset.speed);
      gsap.fromTo(f, { y: 140 * s, rotate: -6 * s }, {
        y: -140 * s, rotate: 4 * s, ease: 'none',
        scrollTrigger: { trigger: '[data-offers]', start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });

    // Experiência: colagem em camadas com parallax independente
    root.querySelectorAll('.exp__collage figure').forEach((fig) => {
      const s = parseFloat(fig.dataset.speed);
      gsap.fromTo(fig, { yPercent: -s }, {
        yPercent: s, ease: 'none',
        scrollTrigger: { trigger: '.exp', start: 'top bottom', end: 'bottom top', scrub: true },
      });
      gsap.from(fig.querySelector('img'), {
        scale: 1.4, ease: 'none',
        scrollTrigger: { trigger: fig, start: 'top bottom', end: 'center center', scrub: true },
      });
      gsap.fromTo(fig, { clipPath: 'inset(30% 30% 30% 30% round 18px)', opacity: 0 }, {
        clipPath: 'inset(0% 0% 0% 0% round 18px)', opacity: 1, duration: 1.4, ease: 'expo.out',
        scrollTrigger: { trigger: fig, start: 'top 90%' },
      });
    });

    // Brilho ambiente muda de posição/intensidade conforme a seção
    const amb = document.querySelector('.ambient');
    [['.manifesto', '20% 30%', 0.5], ['.cats', '80% 20%', 0.7], ['[data-spot]', '50% 50%', 1], ['.offers', '20% 70%', 0.8], ['.exp', '80% 60%', 0.6]]
      .forEach(([sel, pos, o]) => ScrollTrigger.create({
        trigger: sel, start: 'top 60%', end: 'bottom 40%',
        onToggle: (self) => self.isActive && gsap.to(amb, { '--ax': pos.split(' ')[0], '--ay': pos.split(' ')[1], opacity: o, duration: 1.6, ease: 'power2.out' }),
      }));
  }

  function tilt(els) {
    els.forEach((el) => {
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' });
      gsap.set(el, { transformPerspective: 1000 });
      const move = (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        rx(y * -6); ry(x * 8);
        el.style.setProperty('--mx', `${(x + 0.5) * 100}%`);
        el.style.setProperty('--my', `${(y + 0.5) * 100}%`);
      };
      const leave = () => { rx(0); ry(0); };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      cleanups.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); });
    });
  }

  /* ---------- PRODUTO ---------- */
  function product(root, { desktop }) {
    gsap.fromTo('[data-pdp-img]', { scale: 1.3, clipPath: 'inset(10% 10% 10% 10% round 24px)', opacity: 0 },
      { scale: 1, clipPath: 'inset(0% 0% 0% 0% round 0px)', opacity: 1, duration: 1.6, ease: 'expo.out', clearProps: 'clipPath' });
    gsap.from('[data-pi]', { opacity: 0, y: 40, stagger: 0.07, duration: 1.1, ease: 'expo.out', delay: 0.2 });
    if (desktop) {
      gsap.to('.pdp__gallery', {
        yPercent: 6, ease: 'none',
        scrollTrigger: { trigger: '.pdp', start: 'top top', end: 'bottom top', scrub: true },
      });
    }
  }

  /* ---------- montagem por página ---------- */
  function page(view, root, { first = false } = {}) {
    teardown();
    onImgReady(root);
    if (view === 'home') {
      const kb = root.querySelector('[data-kb]');
      if (!KB.mount(kb)) kb.classList.add('no-webgl');
    }
    mm = gsap.matchMedia();
    mm.add({ desktop: '(min-width: 900px)', mobile: '(max-width: 899px)', reduce: REDUCE }, (ctx) => {
      const { desktop, mobile, reduce } = ctx.conditions;
      // O hero do teclado anima sempre, inclusive com movimento reduzido; o resto respeita a preferência
      if (view === 'home') heroScroll(root, { desktop: !!desktop || (!mobile && innerWidth >= 900) });
      if (reduce) { if (view === 'home' && !first) heroIntro(true); return; }
      genericReveals(root);
      if (view === 'home') {
        home(root, { desktop, mobile });
        if (!first) heroIntro(true);
      }
      if (view === 'product') product(root, { desktop });
      if (view === 'catalog' || view === 'favorites' || view === 'checkout') {
        gsap.from('.page-head .crumbs, .page-head .h1', { opacity: 0, y: 30, duration: 1, ease: 'expo.out' });
      }
    });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }

  function teardown() {
    cleanups.forEach((fn) => fn());
    cleanups = [];
    KB.destroy();
    if (mm) { mm.revert(); mm = null; }
    ScrollTrigger.getAll().forEach((t) => { if (!t.vars.__global) t.kill(); });
  }

  /* ---------- transição entre páginas ---------- */
  function wipe(swap) {
    const w = document.querySelector('.wipe');
    if (reduced()) { swap(); return Promise.resolve(); }
    return new Promise((resolve) => {
      gsap.timeline({ onComplete: resolve })
        .set(w, { display: 'flex' })
        .fromTo(w, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'expo.inOut' })
        .fromTo('.wipe__logo', { opacity: 0, y: 20, letterSpacing: '0.6em' }, { opacity: 1, y: 0, letterSpacing: '0.3em', duration: 0.5, ease: 'expo.out' }, '-=0.25')
        .add(swap)
        .to(w, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.8, ease: 'expo.inOut' }, '+=0.1')
        .set(w, { display: 'none' });
    });
  }

  /* ---------- feedback de "adicionar ao carrinho" ---------- */
  function flyToCart(fromImg) {
    const target = document.querySelector('.cart-btn');
    const badge = target.querySelector('.badge');
    const bump = () => {
      gsap.fromTo(target, { scale: 1 }, { scale: 1.25, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' });
      gsap.fromTo(badge, { scale: 0.4 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    };
    if (!fromImg || reduced()) { bump(); return; }
    const a = fromImg.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const ghost = fromImg.cloneNode();
    ghost.removeAttribute('srcset');
    ghost.className = 'fly-ghost';
    Object.assign(ghost.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    document.body.appendChild(ghost);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    gsap.timeline({ onComplete: () => { ghost.remove(); bump(); } })
      .to(ghost, { scale: 0.85, borderRadius: 24, duration: 0.25, ease: 'power2.out' })
      .to(ghost, { x: dx, duration: 0.8, ease: 'power1.inOut' })
      .to(ghost, { y: dy, duration: 0.8, ease: 'back.in(1.4)' }, '<')
      .to(ghost, { scale: 0.08, opacity: 0.2, borderRadius: '50%', duration: 0.8, ease: 'power3.in' }, '<');
  }

  return { initGlobal, intro, heroIntro, page, wipe, flyToCart, batchCards, reduced };
})();
