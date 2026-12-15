/* AETHERIS — aplicação (rotas, carrinho, favoritos, busca, filtros, checkout) */
(() => {
  const app = document.getElementById('app');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  let first = true;
  let countdownTimer = null;

  /* ============================ ROTAS ============================ */
  function parse() {
    const raw = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = raw.split('?');
    return { parts: path.split('/').filter(Boolean), params: new URLSearchParams(qs || '') };
  }

  function route() {
    const { parts, params } = parse();
    const [a, b] = parts;
    let view = 'home', html;
    if (!a) html = viewHome();
    else if (a === 'catalogo') { view = 'catalog'; html = viewCatalog(params); }
    else if (a === 'produto') { view = 'product'; html = viewProduct(b); }
    else if (a === 'favoritos') { view = 'favorites'; html = viewFavorites(); }
    else if (a === 'checkout') { view = 'checkout'; html = viewCheckout(); }
    else { view = '404'; html = viewNotFound(); }

    const swap = () => {
      closeAll();
      app.innerHTML = html;
      window.scrollTo(0, 0);
      document.body.dataset.view = view;
      $$('.nav a').forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === location.hash || (view === 'home' && l.dataset.nav === 'home')));
      mount(view, params);
      Motion.page(view, app, { first });
      if (!first) app.focus({ preventScroll: true });
      document.title = view === 'product' && byId(b) ? `${byId(b).name} — AETHERIS` : 'AETHERIS — A tecnologia que move seu mundo';
    };

    if (first) {
      swap();
      if (view === 'home') Motion.intro();
      else { $('.loader')?.remove(); document.body.classList.remove('is-loading'); }
      first = false;
    } else {
      Motion.wipe(swap);
    }
  }

  // filtros do catálogo atualizam a URL sem recarregar a página
  let silentHash = null;
  addEventListener('hashchange', () => {
    if (silentHash === location.hash) { silentHash = null; return; }
    route();
  });

  /* ======================= MONTAGEM POR VIEW ======================= */
  function mount(view, params) {
    clearInterval(countdownTimer);
    if (view === 'home') mountHome();
    if (view === 'catalog') mountCatalog(params);
    if (view === 'product') mountProduct();
    if (view === 'favorites') mountFavorites();
    if (view === 'checkout') mountCheckout();
  }

  function mountHome() {
    // contagem regressiva (fim da semana de ofertas: próximo domingo 23:59)
    const end = new Date();
    end.setDate(end.getDate() + ((7 - end.getDay()) % 7 || 7));
    end.setHours(23, 59, 59, 0);
    const tick = () => {
      let t = Math.max(0, end - Date.now()) / 1000;
      const v = { d: Math.floor(t / 86400), h: Math.floor((t % 86400) / 3600), m: Math.floor((t % 3600) / 60), s: Math.floor(t % 60) };
      $$('[data-cd]').forEach((el) => { el.textContent = String(v[el.dataset.cd]).padStart(2, '0'); });
    };
    tick();
    countdownTimer = setInterval(tick, 1000);

    // abas de "mais desejados"
    const grid = $('[data-popular]');
    $$('[data-tab]').forEach((t) => t.addEventListener('click', () => {
      $$('[data-tab]').forEach((x) => x.classList.toggle('is-on', x === t));
      const c = t.dataset.tab;
      const list = PRODUCTS.filter((p) => (c === 'all' ? p.tags.includes('popular') : p.cat === c))
        .sort((a, b) => b.reviews - a.reviews).slice(0, 8);
      const swap = () => {
        grid.innerHTML = list.map((p, i) => card(p, { i })).join('');
        if (!Motion.reduced()) {
          gsap.from(grid.children, { opacity: 0, y: 40, scale: 0.96, stagger: 0.06, duration: 0.8, ease: 'expo.out', clearProps: 'all' });
        }
        ScrollTrigger.refresh();
      };
      if (Motion.reduced()) swap();
      else gsap.to(grid.children, { opacity: 0, y: -20, stagger: 0.03, duration: 0.25, onComplete: swap });
    }));

    $('[data-newsletter]').addEventListener('submit', (e) => {
      e.preventDefault();
      e.target.reset();
      toast('Inscrição confirmada (demonstração). Bem-vindo à AETHERIS!');
    });
  }

  /* -------------------------- catálogo -------------------------- */
  function mountCatalog(params) {
    const panel = $('[data-filters]');
    const out = $('[data-results]');
    const range = $('input[name="max"]', panel);
    const q = $('input[name="q"]');
    const sort = $('select[name="sort"]');

    const read = () => ({
      q: q.value,
      cats: $$('input[name="cat"]:checked', panel).map((i) => i.value),
      brands: $$('input[name="brand"]:checked', panel).map((i) => i.value),
      max: +range.value < +range.max ? +range.value : 0,
      tags: $$('input[name="tag"]:checked', panel).map((i) => i.value),
      rating: $('input[name="rating"]', panel).checked ? 4.8 : 0,
      sort: sort.value === 'relevance' ? '' : sort.value,
    });

    const writeUrl = (f) => {
      const p = new URLSearchParams();
      if (f.q) p.set('q', f.q);
      if (f.cats.length) p.set('cat', f.cats.join(','));
      if (f.brands.length) p.set('brand', f.brands.join(','));
      if (f.max) p.set('max', f.max);
      if (f.tags.length === 1) p.set('tag', f.tags[0]);
      if (f.rating) p.set('rating', f.rating);
      if (f.sort) p.set('sort', f.sort);
      const h = `#/catalogo${p.toString() ? `?${p}` : ''}`;
      if (h !== location.hash) history.replaceState(null, '', h);
    };

    const chips = (f) => {
      const c = [
        ...(f.q ? [[`“${f.q}”`, () => { q.value = ''; }]] : []),
        ...f.cats.map((v) => [catName(v), () => { $(`input[name="cat"][value="${v}"]`, panel).checked = false; }]),
        ...f.brands.map((v) => [v, () => { $(`input[name="brand"][value="${v}"]`, panel).checked = false; }]),
        ...(f.max ? [[`até ${fmt(f.max)}`, () => { range.value = range.max; }]] : []),
        ...f.tags.map((v) => [v === 'offer' ? 'Em oferta' : 'Lançamentos', () => { $(`input[name="tag"][value="${v}"]`, panel).checked = false; }]),
        ...(f.rating ? [['4.8+', () => { $('input[name="rating"]', panel).checked = false; }]] : []),
      ];
      const box = $('[data-active-chips]');
      box.innerHTML = c.map(([l], i) => `<button class="chip-x" data-chip-i="${i}">${esc(l)} ${ICON.x}</button>`).join('');
      $$('[data-chip-i]', box).forEach((b) => b.addEventListener('click', () => { c[+b.dataset.chipI][1](); update(); }));
    };

    let first = true;
    function update() {
      const f = read();
      $('[data-max-out]').textContent = +range.value >= +range.max ? 'Sem limite' : fmt(+range.value);
      const list = filterProducts(f);
      $('[data-result-count]').textContent = list.length;
      chips(f);
      writeUrl(f);
      const render = () => {
        out.innerHTML = list.length
          ? list.map((p, i) => card(p, { i })).join('')
          : emptyState('Nada encontrado', 'Tente ajustar os filtros ou pesquisar outro termo.', '<button class="btn btn--primary" data-clear-filters>Limpar filtros</button>');
        if (first) { first = false; if (!Motion.reduced()) Motion.batchCards($$('[data-card]', out)); }
        else if (!Motion.reduced()) gsap.from($$('[data-card]', out), { opacity: 0, y: 30, scale: 0.97, duration: 0.7, stagger: 0.04, ease: 'expo.out', clearProps: 'all' });
        ScrollTrigger.refresh();
      };
      if (first || Motion.reduced() || !out.children.length) render();
      else gsap.to(out.children, { opacity: 0, duration: 0.18, onComplete: render, overwrite: true });
    }

    panel.addEventListener('change', update);
    range.addEventListener('input', () => { $('[data-max-out]').textContent = +range.value >= +range.max ? 'Sem limite' : fmt(+range.value); });
    sort.addEventListener('change', update);
    let t;
    q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(update, 220); });

    document.addEventListener('click', clearHandler);
    function clearHandler(e) {
      if (!e.target.closest('[data-clear-filters]')) return;
      if (!document.body.contains(panel)) { document.removeEventListener('click', clearHandler); return; }
      $$('input[type="checkbox"]', panel).forEach((i) => { i.checked = false; });
      range.value = range.max; q.value = ''; sort.value = 'relevance';
      update();
    }

    $('[data-open-filters]').addEventListener('click', () => { panel.classList.add('is-open'); lock(true); });
    $('[data-close-filters]').addEventListener('click', () => { panel.classList.remove('is-open'); lock(false); });
    update();
  }

  /* -------------------------- produto -------------------------- */
  function mountProduct() {
    const input = $('[data-qty-input]');
    $$('[data-step]').forEach((b) => b.addEventListener('click', () => {
      input.value = Math.min(10, Math.max(1, (+input.value || 1) + +b.dataset.step));
    }));

    // zoom que acompanha o mouse
    const stage = $('[data-zoom]');
    const im = $('[data-pdp-img]');
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      stage.addEventListener('pointermove', (e) => {
        const r = stage.getBoundingClientRect();
        im.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
        stage.classList.add('is-zoom');
      });
      stage.addEventListener('pointerleave', () => stage.classList.remove('is-zoom'));
    } else {
      $('.pdp__hint').textContent = 'Toque para ampliar';
      stage.addEventListener('click', () => stage.classList.toggle('is-zoom'));
    }

    $('[data-buy-now]').addEventListener('click', () => Store.add($('[data-buy-now]').dataset.buyNow, +input.value || 1));

    const cep = $('#cep');
    cep.addEventListener('input', () => { cep.value = maskCep(cep.value); });
    $('[data-ship-calc]').addEventListener('submit', (e) => {
      e.preventDefault();
      const o = $('[data-ship-out]');
      if (cep.value.replace(/\D/g, '').length !== 8) { o.textContent = 'Informe um CEP válido com 8 dígitos.'; return; }
      const p = byId(parse().parts[1]);
      o.innerHTML = p.price >= Store.FREE_SHIP
        ? `<b>Frete grátis</b> · chega em 5 a 8 dias úteis · Expressa (1–2 dias): ${fmt(49.9)}`
        : `Padrão: <b>${fmt(29.9)}</b> (5–8 dias) · Expressa: <b>${fmt(49.9)}</b> (1–2 dias)`;
    });
  }

  function mountFavorites() {
    const btn = $('[data-fav-all-cart]');
    if (btn) btn.addEventListener('click', () => {
      Store.favs.forEach((id) => Store.add(id));
      Motion.flyToCart($('[data-fav-grid] img'));
      toast('Todos os favoritos foram adicionados ao carrinho.');
    });
  }

  /* -------------------------- checkout -------------------------- */
  function mountCheckout() {
    const root = $('[data-checkout]');
    if (!root) return;
    const st = { step: 1, coupon: false, ship: 0, pay: 'pix' };
    const summary = $('[data-summary]');
    const shipStd = () => (Store.subtotal() >= Store.FREE_SHIP ? 0 : 29.9);
    const renderSummary = () => {
      const exp = $('input[name="ship"]:checked', root)?.value === 'exp';
      st.ship = exp ? 49.9 : shipStd();
      $('[data-ship-std]').textContent = shipStd() ? fmt(shipStd()) : 'Grátis';
      summary.innerHTML = summaryHTML(st.ship, st.coupon, st.pay);
      $('[data-coupon]', summary).addEventListener('submit', (e) => {
        e.preventDefault();
        const ok = $('input', e.target).value.trim().toUpperCase() === 'AETHERIS10';
        st.coupon = ok;
        toast(ok ? 'Cupom AETHERIS10 aplicado: 10% off.' : 'Cupom inválido.', ok ? 'ok' : 'err');
        renderSummary();
      });
    };

    const goto = (n) => {
      const cur = $(`[data-step-panel="${st.step}"]`, root);
      const next = $(`[data-step-panel="${n}"]`, root);
      const dir = n > st.step ? 1 : -1;
      st.step = n;
      $$('[data-steps] li', root).forEach((li, i) => {
        li.classList.toggle('is-on', i + 1 <= n);
        li.classList.toggle('is-done', i + 1 < n);
      });
      const show = () => { cur.classList.remove('is-on'); next.classList.add('is-on'); };
      if (Motion.reduced()) { show(); return; }
      gsap.to(cur, {
        opacity: 0, x: -40 * dir, duration: 0.3, ease: 'power2.in',
        onComplete: () => {
          show(); gsap.set(cur, { clearProps: 'all' });
          gsap.fromTo(next, { opacity: 0, x: 40 * dir }, { opacity: 1, x: 0, duration: 0.6, ease: 'expo.out', clearProps: 'all' });
        },
      });
      window.scrollTo({ top: root.offsetTop - 100, behavior: Motion.reduced() ? 'auto' : 'smooth' });
    };

    const valid = (form) => {
      let ok = true;
      $$('input[required]', form).forEach((i) => {
        let bad = !i.value.trim();
        if (i.type === 'email') bad = bad || !/^\S+@\S+\.\S+$/.test(i.value);
        if (i.name === 'cep') bad = bad || i.value.replace(/\D/g, '').length !== 8;
        i.closest('.field').classList.toggle('is-bad', bad);
        if (bad) ok = false;
      });
      if (!ok) {
        const firstBad = $('.is-bad input', form);
        firstBad?.focus();
        if (!Motion.reduced()) gsap.fromTo(form, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
      }
      return ok;
    };

    $$('form[data-step-panel]', root).forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!valid(form)) return;
        const n = +form.dataset.stepPanel;
        if (n < 3) goto(n + 1);
        else {
          $('[data-order-id]').textContent = `#AE${Date.now().toString().slice(-7)}`;
          Store.clear();
          $('[data-steps]').classList.add('is-complete');
          summary.innerHTML = '<h3>Obrigado!</h3><p class="muted">Este foi um checkout demonstrativo da AETHERIS.</p>';
          goto(4);
          if (!Motion.reduced()) gsap.fromTo('.done-check', { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, duration: 1, delay: 0.4, ease: 'elastic.out(1, 0.5)' });
        }
      });
      $('[data-back]', form)?.addEventListener('click', () => goto(+form.dataset.stepPanel - 1));
    });

    root.addEventListener('input', (e) => {
      if (e.target.name === 'cep') e.target.value = maskCep(e.target.value);
      if (e.target.name === 'tel') e.target.value = maskTel(e.target.value);
      if (e.target.name === 'cc') e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
      e.target.closest('.field')?.classList.remove('is-bad');
    });
    root.addEventListener('change', (e) => {
      if (e.target.name === 'ship') renderSummary();
      if (e.target.name === 'pay') { st.pay = e.target.value; renderPay(); renderSummary(); }
    });

    const renderPay = () => {
      const box = $('[data-pay-detail]');
      box.innerHTML = {
        pix: `<div class="pay-pix"><div class="qr" aria-hidden="true">${Array.from({ length: 81 }, (_, i) => `<i style="opacity:${(i * 37 + (i % 7) * 13) % 3 ? 1 : 0}"></i>`).join('')}</div><p class="muted small">O QR Code é gerado após a confirmação. <b>Demonstração:</b> nenhum pagamento é processado.</p></div>`,
        card: `<p class="demo-note small">Demonstração — não digite dados reais de cartão.</p><div class="fields">
            <label class="field field--full"><span>Número do cartão</span><input name="cc" inputmode="numeric" placeholder="0000 0000 0000 0000" autocomplete="off"></label>
            <label class="field"><span>Nome impresso</span><input name="ccname" autocomplete="off"></label>
            <label class="field"><span>Parcelas</span><select name="parc">${Array.from({ length: 12 }, (_, i) => `<option>${i + 1}× de ${fmt(Store.subtotal() / (i + 1))} sem juros</option>`).join('')}</select></label>
          </div>`,
        boleto: '<p class="muted small">O boleto será exibido após a confirmação, com vencimento em 3 dias úteis. <b>Demonstração.</b></p>',
      }[st.pay];
    };
    renderPay();
    renderSummary();
  }

  /* ========================= CARRINHO ========================= */
  function renderCart() {
    const list = $('[data-cart-list]');
    const sub = Store.subtotal();
    const n = Store.count();
    $$('[data-cart-count]').forEach((b) => { b.textContent = n; b.hidden = !n; });
    $('[data-cart-items]').textContent = n ? `(${n})` : '';
    $('[data-cart-subtotal]').textContent = fmt(sub);
    $('[data-cart-pix]').textContent = fmt(sub * 0.9);
    const left = Store.FREE_SHIP - sub;
    $('[data-ship-text]').innerHTML = !n ? 'Frete grátis em compras acima de <b>R$ 999</b>'
      : left > 0 ? `Faltam <b>${fmt(left)}</b> para o frete grátis` : '<b>Você ganhou frete grátis!</b>';
    $('[data-ship-bar]').style.transform = `scaleX(${Math.min(1, sub / Store.FREE_SHIP)})`;
    $('.drawer__foot').hidden = !n;
    list.innerHTML = n ? Store.cart.map((i) => {
      const p = byId(i.id);
      return `<div class="line-item" data-line="${p.id}">
        <a href="#/produto/${p.id}" class="line-item__img" data-close>${img(p.img, p.name, { w: 200, sizes: '84px' })}</a>
        <div class="line-item__info">
          <a href="#/produto/${p.id}" data-close>${esc(p.name)}</a>
          <span class="mono muted">${esc(p.brand)}</span>
          <div class="qty qty--sm">
            <button data-line-step="-1" aria-label="Diminuir">−</button><span>${i.qty}</span><button data-line-step="1" aria-label="Aumentar">+</button>
          </div>
        </div>
        <div class="line-item__end">
          <b>${fmt(p.price * i.qty)}</b>
          <button class="link" data-line-remove>Remover</button>
        </div>
      </div>`;
    }).join('') : `<div class="cart-empty"><div class="empty__ring"></div><p>Seu carrinho está vazio.</p><a href="#/catalogo" class="btn btn--ghost btn--sm" data-close>Explorar produtos</a></div>`;
    list.querySelectorAll('img.lazy').forEach((im) => { if (im.complete) im.classList.add('is-loaded'); });
  }

  $('[data-cart-list]').addEventListener('click', (e) => {
    const line = e.target.closest('[data-line]');
    if (!line) return;
    const id = line.dataset.line;
    const item = Store.cart.find((i) => i.id === id);
    if (e.target.closest('[data-line-step]')) Store.setQty(id, item.qty + +e.target.closest('[data-line-step]').dataset.lineStep);
    if (e.target.closest('[data-line-remove]')) {
      const done = () => Store.remove(id);
      if (Motion.reduced()) done();
      else gsap.to(line, { x: 60, opacity: 0, height: 0, paddingBlock: 0, marginBlock: 0, duration: 0.45, ease: 'power3.in', onComplete: done });
    }
  });

  function renderFavCount() {
    const n = Store.favs.length;
    $$('[data-fav-count]').forEach((b) => { b.textContent = n; b.hidden = !n; });
  }

  Store.subscribe(() => { renderCart(); renderFavCount(); });

  /* ========================= AÇÕES GLOBAIS ========================= */
  document.addEventListener('click', (e) => {
    // adicionar ao carrinho
    const add = e.target.closest('[data-add]');
    if (add) {
      e.preventDefault();
      const id = add.dataset.add;
      const qty = add.hasAttribute('data-add-qty') ? +$('[data-qty-input]').value || 1 : 1;
      Store.add(id, qty);
      const scope = add.closest('[data-card], [data-launch], .pdp, .spot, .line-item') || document;
      const im = $('[data-pdp-img]', scope) || $('[data-spot-img]', scope) || $('img', scope);
      Motion.flyToCart(im);
      add.classList.add('is-added');
      const label = add.querySelector('span');
      const prev = label?.textContent;
      if (label) label.textContent = 'Adicionado';
      setTimeout(() => { add.classList.remove('is-added'); if (label) label.textContent = prev; }, 1600);
      toast(`<b>${esc(byId(id).name)}</b> adicionado ao carrinho.`, 'ok', { label: 'Ver carrinho', fn: () => openDrawer() });
      return;
    }

    // favoritar
    const fav = e.target.closest('[data-fav]');
    if (fav) {
      e.preventDefault();
      const on = Store.toggleFav(fav.dataset.fav);
      $$(`[data-fav="${fav.dataset.fav}"]`).forEach((b) => { b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      if (!Motion.reduced()) gsap.fromTo(fav, { scale: 0.6 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.35)' });
      toast(on ? 'Salvo nos favoritos.' : 'Removido dos favoritos.');
      if (!on && document.body.dataset.view === 'favorites') {
        const c = fav.closest('[data-card]');
        gsap.to(c, { opacity: 0, scale: 0.9, duration: 0.4, onComplete: () => route() });
      }
      return;
    }

    // abrir painéis
    const op = e.target.closest('[data-open]');
    if (op) {
      const w = op.dataset.open;
      if (w === 'cart') openDrawer();
      if (w === 'search') openSearch();
      if (w === 'menu') toggleMenu();
      return;
    }

    if (e.target.closest('[data-close]')) closeAll();

    // âncora para categorias
    const sc = e.target.closest('[data-scroll]');
    if (sc) {
      e.preventDefault();
      const go = () => {
        const el = document.getElementById(sc.dataset.scroll);
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 80, behavior: Motion.reduced() ? 'auto' : 'smooth' });
      };
      if (document.body.dataset.view === 'home') go();
      else { location.hash = '#/'; setTimeout(go, 1500); }
    }
  });

  /* ---------- drawer / busca / menu ---------- */
  function lock(on) { document.body.classList.toggle('is-locked', on); }
  function openDrawer() {
    const d = $('[data-drawer="cart"]');
    d.classList.add('is-open'); d.setAttribute('aria-hidden', 'false'); lock(true);
    if (!Motion.reduced()) gsap.from('.line-item', { x: 40, opacity: 0, stagger: 0.05, duration: 0.6, delay: 0.2, ease: 'expo.out', clearProps: 'all' });
    setTimeout(() => $('.drawer__head .icon-btn').focus(), 50);
  }
  function openSearch() {
    const s = $('.search');
    s.classList.add('is-open'); s.setAttribute('aria-hidden', 'false'); lock(true);
    setTimeout(() => $('input', s).focus(), 80);
    renderSearch($('input', s).value);
  }
  function toggleMenu(force) {
    const m = $('.mobile-menu');
    const on = force ?? !m.classList.contains('is-open');
    m.classList.toggle('is-open', on);
    m.setAttribute('aria-hidden', String(!on));
    $('.menu-btn').setAttribute('aria-expanded', String(on));
    document.body.classList.toggle('menu-open', on);
    lock(on);
    if (on && !Motion.reduced()) gsap.from('.mobile-menu nav a', { yPercent: 100, opacity: 0, stagger: 0.06, duration: 0.8, ease: 'expo.out' });
  }
  function closeAll() {
    $$('.drawer, .search').forEach((d) => { d.classList.remove('is-open'); d.setAttribute('aria-hidden', 'true'); });
    $('[data-filters]')?.classList.remove('is-open');
    if ($('.mobile-menu').classList.contains('is-open')) toggleMenu(false);
    lock(false);
  }
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAll();
    if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName))) {
      e.preventDefault(); openSearch();
    }
  });
  $$('.mobile-menu a').forEach((a) => a.addEventListener('click', () => toggleMenu(false)));

  /* ---------- pesquisa instantânea ---------- */
  const sInput = $('.search input');
  function renderSearch(term) {
    const box = $('[data-search-results]');
    const t = term.trim();
    if (!t) {
      box.innerHTML = `<p class="mono muted small">Sugestões</p><div class="search__grid">${PRODUCTS.filter((p) => p.tags.includes('new')).slice(0, 4).map(searchItem).join('')}</div>`;
    } else {
      const list = filterProducts({ q: t, cats: [], brands: [], tags: [], max: 0, rating: 0, sort: '' });
      box.innerHTML = list.length
        ? `<p class="mono muted small">${list.length} resultado${list.length > 1 ? 's' : ''}</p><div class="search__grid">${list.slice(0, 8).map(searchItem).join('')}</div>
           <a class="link-arrow" href="#/catalogo?q=${encodeURIComponent(t)}" data-close>Ver todos os resultados ${ICON.arrow}</a>`
        : `<p class="muted">Nenhum produto encontrado para “${esc(t)}”.</p>`;
    }
    box.querySelectorAll('img.lazy').forEach((im) => { if (im.complete) im.classList.add('is-loaded'); });
    if (!Motion.reduced()) gsap.from(box.querySelectorAll('.search-item'), { opacity: 0, y: 20, stagger: 0.04, duration: 0.5, ease: 'expo.out' });
  }
  const searchItem = (p) => `<a class="search-item" href="#/produto/${p.id}" data-close>
      <span class="search-item__img">${img(p.img, p.name, { w: 200, sizes: '72px' })}</span>
      <span><span class="mono muted">${esc(catName(p.cat))}</span><b>${esc(p.name)}</b><em>${fmt(p.price)}</em></span></a>`;
  let st;
  sInput.addEventListener('input', () => { clearTimeout(st); st = setTimeout(() => renderSearch(sInput.value), 160); });
  sInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && sInput.value.trim()) { closeAll(); location.hash = `#/catalogo?q=${encodeURIComponent(sInput.value.trim())}`; }
  });
  $$('[data-q]').forEach((b) => b.addEventListener('click', () => { sInput.value = b.dataset.q; renderSearch(b.dataset.q); sInput.focus(); }));

  /* ---------- toasts ---------- */
  function toast(html, kind = 'ok', action) {
    const box = $('.toasts');
    const t = document.createElement('div');
    t.className = `toast toast--${kind}`;
    t.innerHTML = `<span class="toast__dot"></span><span>${html}</span>`;
    if (action) {
      const b = document.createElement('button');
      b.className = 'link'; b.textContent = action.label;
      b.addEventListener('click', () => { action.fn(); kill(); });
      t.appendChild(b);
    }
    box.appendChild(t);
    while (box.children.length > 3) box.firstChild.remove();
    const kill = () => {
      if (Motion.reduced()) { t.remove(); return; }
      gsap.to(t, { opacity: 0, x: 40, duration: 0.3, onComplete: () => t.remove() });
    };
    if (!Motion.reduced()) gsap.from(t, { opacity: 0, y: 30, scale: 0.95, duration: 0.6, ease: 'expo.out' });
    setTimeout(kill, 3200);
  }

  /* ---------- máscaras ---------- */
  function maskCep(v) { return v.replace(/\D/g, '').slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2'); }
  function maskTel(v) {
    const d = v.replace(/\D/g, '').slice(0, 11);
    return d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
  }

  /* ---------- rodapé ---------- */
  $('[data-footer-cats]').innerHTML = CATEGORIES.map((c) => `<a href="#/catalogo?cat=${c.id}">${c.name}</a>`).join('');

  Motion.initGlobal();
  route();
})();
