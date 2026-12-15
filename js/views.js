/* AETHERIS — templates de interface */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const img = (id, alt, { w = 800, sizes = '(max-width: 700px) 100vw, 50vw', eager = false, cls = '', attrs = '' } = {}) =>
  `<img class="lazy ${cls}" src="${U(id, w)}" srcset="${srcset(id)}" sizes="${sizes}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" ${attrs}>`;

const ICON = {
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 4 4.5 7.3 4.5c2 0 3.4 1.1 4.7 2.7 1.3-1.6 2.7-2.7 4.7-2.7 3.3 0 5.7 3.1 4.5 6.6-1.7 4.8-9.2 9.4-9.2 9.4Z"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12 5 5L20 7"/></svg>',
  truck: '<svg viewBox="0 0 24 24"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 3 5 6v6c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>',
  card: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/></svg>',
  pix: '<svg viewBox="0 0 24 24"><path d="m12 3 9 9-9 9-9-9 9-9Z"/><path d="m8 12 4-4 4 4-4 4Z"/></svg>',
  filter: '<svg viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
};

const stars = (r) => `<span class="stars" aria-label="Avaliação ${r} de 5">${ICON.star}<b>${r.toFixed(1)}</b></span>`;
const off = (p) => (p.old ? Math.round((1 - p.price / p.old) * 100) : 0);
const inst = (p) => `10× de ${fmt(p.price / 10)} sem juros`;

function priceBlock(p, big = false) {
  return `<div class="price ${big ? 'price--big' : ''}">
    ${p.old ? `<s>${fmt(p.old)}</s>` : ''}
    <strong>${fmt(p.price)}</strong>
    <span class="price__inst">${inst(p)}</span>
  </div>`;
}

function card(p, { i = 0, sizes = '(max-width: 600px) 50vw, (max-width: 1100px) 33vw, 25vw' } = {}) {
  const fav = Store.isFav(p.id);
  return `<article class="card" data-card data-id="${p.id}" style="--i:${i}">
    <a class="card__media" href="#/produto/${p.id}" aria-label="${esc(p.name)}">
      ${img(p.img, p.name, { w: 700, sizes })}
      <span class="card__shine" aria-hidden="true"></span>
    </a>
    <div class="card__badges">
      ${p.tags.includes('new') ? '<span class="tag tag--new">Novo</span>' : ''}
      ${p.old ? `<span class="tag tag--off">−${off(p)}%</span>` : ''}
    </div>
    <button class="fav-btn ${fav ? 'is-on' : ''}" data-fav="${p.id}" aria-pressed="${fav}" aria-label="Favoritar ${esc(p.name)}">${ICON.heart}</button>
    <div class="card__body">
      <div class="card__meta mono"><span>${esc(p.brand)}</span>${stars(p.rating)}</div>
      <h3 class="card__title"><a href="#/produto/${p.id}">${esc(p.name)}</a></h3>
      <div class="card__foot">
        ${priceBlock(p)}
        <button class="add-btn" data-add="${p.id}" aria-label="Adicionar ${esc(p.name)} ao carrinho">${ICON.bag}<span>Adicionar</span></button>
      </div>
    </div>
  </article>`;
}

const sectionHead = (eyebrow, title, link = '') => `
  <header class="sec-head">
    <div>
      <p class="eyebrow mono" data-reveal="up"><span class="dot"></span>${eyebrow}</p>
      <h2 class="h2" data-split>${title}</h2>
    </div>
    ${link}
  </header>`;

/* ============================== HOME ============================== */
const KB_STEPS = [
  ['Chassi', 'Alumínio usinado em CNC e anodizado em preto profundo, com filete bordô.'],
  ['Gasket', 'Espuma acústica e juntas de silicone absorvem cada vibração.'],
  ['PCB', 'Placa hot-swap com polling de 8.000 Hz e RGB por tecla.'],
  ['Placa', 'Latão escovado: firmeza na digitação e som encorpado.'],
  ['Switches', '83 switches lineares lubrificados de fábrica, com hastes bordô.'],
  ['Keycaps', 'PBT double-shot em perfil esculpido. Legendas que nunca apagam.'],
  ['Ligado', 'Montado, calibrado e pronto para mover o seu mundo.'],
];
function viewHome() {
  const kbProd = byId('keycap-artisan');
  const spot = byId('studio-anc');
  const news = PRODUCTS.filter((p) => p.tags.includes('new'));
  const popular = PRODUCTS.filter((p) => p.tags.includes('popular')).sort((a, b) => b.reviews - a.reviews).slice(0, 8);
  const offers = PRODUCTS.filter((p) => p.old).sort((a, b) => off(b) - off(a));
  const marqueeA = CATEGORIES.map((c) => `<span>${c.name}</span><i>✦</i>`).join('');
  const count = (id) => PRODUCTS.filter((p) => p.cat === id).length;

  return `
  <section class="kb" data-kb>
    <div class="kb__stage">
      <div class="kb__bg" aria-hidden="true"><div class="kb__word" data-kb-word>AETHERIS</div></div>
      <img class="kb__fallback" src="${U(SCENES.hero, 1600)}" srcset="${srcset(SCENES.hero, [800, 1200, 1600, 2400])}" sizes="100vw" alt="" decoding="async" loading="lazy">
      <canvas class="kb__canvas" data-kb-canvas role="img" aria-label="Um teclado mecânico desmontado que se monta peça por peça conforme você rola a página"></canvas>
      <div class="kb__vignette" aria-hidden="true"></div>

      <div class="kb__intro container" data-kb-intro>
        <p class="eyebrow mono" data-hero-eyebrow><span class="dot"></span>Coleção 2026 · Tecnologia premium</p>
        <h1 class="kb__title" data-hero-title>
          <span class="line"><span>Seu setup.</span></span>
          <span class="line"><span>Seu <em>mundo.</em></span></span>
        </h1>
        <p class="kb__sub" data-hero-sub>Teclados, mouses, fones e PCs feitos para vencer.</p>
        <div class="hero__ctas" data-hero-ctas>
          <a href="#/catalogo" class="btn btn--primary">Explorar catálogo ${ICON.arrow}</a>
          <a href="#/catalogo?tag=offer" class="btn btn--ghost">Ver ofertas</a>
        </div>
      </div>

      <div class="kb__hint mono" data-kb-hint><span>Role para montar</span><i></i></div>

      <ol class="kb__steps" aria-hidden="true">
        ${KB_STEPS.map(([h, p], i) => `<li class="kb-step" data-kb-step="${i}"><span class="mono">${String(i + 1).padStart(2, '0')} / 07</span><h3>${h}</h3><p>${p}</p></li>`).join('')}
      </ol>

      <aside class="kb__hud mono" aria-hidden="true" data-kb-hud>
        <div class="kb__hud-bar"><i data-kb-fill></i></div>
        <ul>${KB_STEPS.map(([h]) => `<li>${h}</li>`).join('')}</ul>
      </aside>

      <div class="kb__final container" data-kb-final>
        <div class="kb__final-copy">
          <p class="eyebrow mono r"><span class="dot"></span>Montado peça por peça</p>
          <h2 class="h2 r">Precisão que você sente<br>em cada tecla.</h2>
          <div class="hero__ctas r">
            <a href="#/catalogo" class="btn btn--primary">Explorar catálogo ${ICON.arrow}</a>
            <a href="#/catalogo?tag=offer" class="btn btn--ghost">Ver ofertas</a>
          </div>
        </div>
        <div class="kb__product r" data-id="${kbProd.id}">
          <a class="kb__product-img" href="#/produto/${kbProd.id}">${img(kbProd.img, kbProd.name, { w: 300, sizes: '96px' })}</a>
          <div>
            <span class="mono muted">Em destaque</span>
            <a href="#/produto/${kbProd.id}"><strong>${kbProd.name}</strong></a>
            <span class="kb__product-price">${fmt(kbProd.price)}</span>
          </div>
          <button class="add-btn" data-add="${kbProd.id}" aria-label="Adicionar ${esc(kbProd.name)} ao carrinho">${ICON.bag}<span>Adicionar</span></button>
        </div>
      </div>
    </div>
  </section>

  <section class="marquee" aria-hidden="true">
    <div class="marquee__row" data-marquee="-1"><div>${marqueeA.repeat(6)}</div></div>
    <div class="marquee__row marquee__row--outline" data-marquee="1"><div>${marqueeA.repeat(6)}</div></div>
  </section>

  <section class="manifesto">
    <div class="manifesto__bg" aria-hidden="true">${img(SCENES.manifesto, '', { w: 1600, sizes: '100vw', attrs: 'data-parallax="-18"' })}</div>
    <div class="container">
      <p class="eyebrow mono" data-reveal="up"><span class="dot"></span>Manifesto</p>
      <p class="manifesto__text" data-words>Não vendemos apenas tecnologia. Selecionamos os computadores, os teclados, os mouses e os sons que transformam a forma como você <em>joga</em>, <em>cria</em> e <em>se conecta</em> — com a precisão de um laboratório e o cuidado de uma galeria.</p>
      <div class="stats">
        <div data-reveal="up"><strong data-count="120">120</strong><span>marcas premium</span></div>
        <div data-reveal="up"><strong data-count="24" data-suffix="h">24h</strong><span>entrega expressa</span></div>
        <div data-reveal="up"><strong data-count="12" data-suffix="×">12×</strong><span>sem juros</span></div>
        <div data-reveal="up"><strong data-count="4.9" data-dec="1">4,9</strong><span>avaliação média</span></div>
      </div>
    </div>
  </section>

  <section class="cats" id="categorias">
    <div class="container">
      ${sectionHead('Categorias', 'Explore por universo.', `<a class="link-arrow" href="#/catalogo" data-reveal="up">Ver catálogo completo ${ICON.arrow}</a>`)}
      <div class="cats__grid">
        ${CATEGORIES.map((c, i) => `
          <a class="cat cat--${i}" href="#/catalogo?cat=${c.id}" data-cat data-tilt>
            <div class="cat__media">${img(c.img, c.name, { w: 1000, sizes: '(max-width: 700px) 100vw, 40vw', attrs: 'data-inner' })}</div>
            <div class="cat__shade"></div>
            <div class="cat__info">
              <span class="mono cat__num">${String(i + 1).padStart(2, '0')} · ${count(c.id)} produtos</span>
              <h3>${c.name}</h3>
              <p>${c.tagline}</p>
            </div>
            <span class="cat__arrow">${ICON.arrow}</span>
          </a>`).join('')}
      </div>
    </div>
  </section>

  <section class="launch" data-hscroll>
    <div class="launch__pin">
      <div class="container launch__head">
        <div>
          <p class="eyebrow mono" data-reveal="up"><span class="dot"></span>Lançamentos</p>
          <h2 class="h2" data-split>Acabou de chegar.</h2>
        </div>
        <div class="launch__meta">
          <span class="mono muted"><b data-hcount>01</b> / ${String(news.length).padStart(2, '0')}</span>
          <div class="launch__progress"><i data-hprogress></i></div>
        </div>
      </div>
      <div class="launch__viewport">
        <div class="launch__track" data-htrack>
          ${news.map((p, i) => `
            <article class="launch-card" data-launch data-id="${p.id}">
              <a class="launch-card__media" href="#/produto/${p.id}">
                ${img(p.img, p.name, { w: 1000, sizes: '(max-width: 700px) 85vw, 42vw', attrs: 'data-limg' })}
                <span class="launch-card__idx mono">${String(i + 1).padStart(2, '0')}</span>
              </a>
              <div class="launch-card__body">
                <div>
                  <span class="mono muted">${esc(p.brand)} · ${catName(p.cat)}</span>
                  <h3><a href="#/produto/${p.id}">${esc(p.name)}</a></h3>
                  <p class="muted">${esc(p.desc.split('.')[0])}.</p>
                </div>
                <div class="launch-card__foot">
                  ${priceBlock(p)}
                  <button class="add-btn" data-add="${p.id}" aria-label="Adicionar ${esc(p.name)} ao carrinho">${ICON.bag}<span>Adicionar</span></button>
                </div>
              </div>
            </article>`).join('')}
          <a class="launch-end" href="#/catalogo?tag=new">
            <span class="mono">Ver todos</span>
            <strong>Todos os<br>lançamentos</strong>
            <span class="launch-end__arrow">${ICON.arrow}</span>
          </a>
        </div>
      </div>
    </div>
  </section>

  <section class="spot" data-spot>
    <div class="spot__pin">
      <div class="spot__word" aria-hidden="true" data-spot-word>STUDIO</div>
      <div class="spot__ring" aria-hidden="true" data-spot-ring></div>
      <div class="spot__media" data-spot-media>
        ${img(spot.img, spot.name, { w: 1400, sizes: '(max-width: 900px) 90vw, 50vw', attrs: 'data-spot-img' })}
      </div>
      <div class="spot__copy" data-spot-copy>
        <p class="eyebrow mono"><span class="dot"></span>Produto em destaque</p>
        <h2 class="h2">${spot.name}</h2>
        <p class="muted">${spot.desc}</p>
        ${priceBlock(spot, true)}
        <div class="spot__ctas">
          <button class="btn btn--primary" data-add="${spot.id}">${ICON.bag} Adicionar ao carrinho</button>
          <a class="btn btn--ghost" href="#/produto/${spot.id}">Detalhes</a>
        </div>
      </div>
      <ul class="spot__specs">
        <li data-spec style="--x:8%;--y:24%"><strong>40 h</strong><span>de bateria</span></li>
        <li data-spec style="--x:10%;--y:66%"><strong>ANC</strong><span>adaptativo</span></li>
        <li data-spec style="--x:66%;--y:14%"><strong>40 mm</strong><span>drivers dinâmicos</span></li>
        <li data-spec style="--x:70%;--y:76%"><strong>250 g</strong><span>ultraleve</span></li>
      </ul>
    </div>
  </section>

  <section class="popular">
    <div class="container">
      ${sectionHead('Mais vendidos', 'Os mais desejados.', `<div class="tabs" role="tablist" data-reveal="up">
          <button class="is-on" data-tab="all" role="tab">Todos</button>
          ${CATEGORIES.map((c) => `<button data-tab="${c.id}" role="tab">${c.name}</button>`).join('')}
        </div>`)}
      <div class="grid" data-popular data-batch>${popular.map((p, i) => card(p, { i })).join('')}</div>
    </div>
  </section>

  <section class="offers" data-offers>
    <div class="offers__bg" aria-hidden="true">${img(SCENES.offers, '', { w: 1800, sizes: '100vw', attrs: 'data-parallax="-22"' })}</div>
    <div class="offers__shade"></div>
    <div class="container offers__inner">
      <div class="offers__copy">
        <p class="eyebrow mono" data-reveal="up"><span class="dot"></span>Semana AETHERIS</p>
        <h2 class="offers__title" data-offers-title>
          <span class="line"><span>Até</span></span>
          <span class="line"><span><strong>${Math.max(...offers.map(off))}%</strong> off</span></span>
        </h2>
        <p class="muted" data-reveal="up">Seleção limitada com os maiores descontos do ano em computadores, teclados, mouses e fones. E mais 10% de desconto no Pix.</p>
        <div class="countdown mono" data-countdown data-reveal="up">
          <div><b data-cd="d">00</b><span>dias</span></div>
          <div><b data-cd="h">00</b><span>horas</span></div>
          <div><b data-cd="m">00</b><span>min</span></div>
          <div><b data-cd="s">00</b><span>seg</span></div>
        </div>
        <a class="btn btn--light" href="#/catalogo?tag=offer" data-reveal="up">Ver todas as ofertas ${ICON.arrow}</a>
      </div>
      <div class="offers__float" aria-hidden="true">
        ${offers.slice(0, 3).map((p, i) => `
          <a class="float-card float-card--${i}" href="#/produto/${p.id}" data-float data-speed="${[0.6, 1.3, 0.95][i]}" tabindex="-1">
            ${img(p.img, p.name, { w: 400, sizes: '200px' })}
            <span><b>−${off(p)}%</b>${esc(p.name)}</span>
          </a>`).join('')}
      </div>
    </div>
  </section>

  <section class="offer-row">
    <div class="container">
      <div class="grid" data-batch>${offers.slice(0, 4).map((p, i) => card(p, { i })).join('')}</div>
    </div>
  </section>

  <section class="exp">
    <div class="container exp__inner">
      <div class="exp__copy">
        <p class="eyebrow mono" data-reveal="up"><span class="dot"></span>Experiência AETHERIS</p>
        <h2 class="h2" data-split>Feito para quem joga, cria e vive tecnologia.</h2>
        <p class="muted" data-reveal="up">Cada produto passa por curadoria técnica. Montamos, testamos e entregamos pronto para usar — com suporte especializado do primeiro boot ao último frame.</p>
        <ul class="perks">
          <li data-reveal="left">${ICON.truck}<div><b>Frete grátis</b><span>Acima de R$ 999 para todo o Brasil</span></div></li>
          <li data-reveal="left">${ICON.pix}<div><b>10% off no Pix</b><span>Aprovação imediata</span></div></li>
          <li data-reveal="left">${ICON.card}<div><b>12× sem juros</b><span>Em todos os cartões</span></div></li>
          <li data-reveal="left">${ICON.shield}<div><b>Garantia estendida</b><span>Até 3 anos em hardware</span></div></li>
        </ul>
      </div>
      <div class="exp__collage" aria-hidden="true">
        <figure data-speed="-12" class="f1">${img(SCENES.exp1, '', { w: 900, sizes: '30vw' })}</figure>
        <figure data-speed="10" class="f2">${img(SCENES.exp2, '', { w: 900, sizes: '25vw' })}</figure>
        <figure data-speed="-24" class="f3">${img(SCENES.exp3, '', { w: 900, sizes: '22vw' })}</figure>
        <figure data-speed="18" class="f4">${img(SCENES.exp4, '', { w: 900, sizes: '25vw' })}</figure>
      </div>
    </div>
  </section>

  <section class="newsletter">
    <div class="newsletter__bg" aria-hidden="true">${img(SCENES.newsletter, '', { w: 1800, sizes: '100vw', attrs: 'data-parallax="-15"' })}</div>
    <div class="container newsletter__inner" data-reveal="scale">
      <p class="eyebrow mono"><span class="dot"></span>Acesso antecipado</p>
      <h2 class="h2">Seja o primeiro a saber.</h2>
      <p class="muted">Lançamentos, drops limitados e ofertas exclusivas para membros.</p>
      <form class="newsletter__form" data-newsletter>
        <input type="email" required placeholder="seu@email.com" aria-label="E-mail">
        <button class="btn btn--primary">Quero acesso</button>
      </form>
    </div>
  </section>`;
}

/* ============================== CATÁLOGO ============================== */
function viewCatalog(params) {
  const brands = [...new Set(PRODUCTS.map((p) => p.brand))].sort();
  const maxPrice = Math.ceil(Math.max(...PRODUCTS.map((p) => p.price)) / 1000) * 1000;
  const cats = (params.get('cat') || '').split(',').filter(Boolean);
  const tag = params.get('tag') || '';
  const title = tag === 'offer' ? 'Ofertas' : tag === 'new' ? 'Lançamentos' : cats.length === 1 ? catName(cats[0]) : 'Catálogo';
  const heroImg = cats.length === 1 ? CATEGORIES.find((c) => c.id === cats[0])?.img : tag === 'offer' ? SCENES.offers : SCENES.heroAlt;

  return `
  <section class="page-head">
    <div class="page-head__bg" aria-hidden="true">${img(heroImg || SCENES.heroAlt, '', { w: 1800, sizes: '100vw', eager: true, attrs: 'data-parallax="-25"' })}</div>
    <div class="container">
      <nav class="crumbs mono" aria-label="Trilha"><a href="#/">Início</a><span>/</span><span>${title}</span></nav>
      <h1 class="h1" data-split>${title}</h1>
      <p class="muted" data-reveal="up"><span data-result-count>0</span> produtos selecionados com curadoria AETHERIS</p>
    </div>
  </section>

  <section class="container catalog">
    <aside class="filters" data-filters aria-label="Filtros">
      <div class="filters__head"><h3>Filtros</h3><button class="link" data-clear-filters>Limpar</button><button class="icon-btn filters__close" data-close-filters aria-label="Fechar filtros">${ICON.x}</button></div>
      <fieldset>
        <legend>Categoria</legend>
        ${CATEGORIES.map((c) => `<label class="check"><input type="checkbox" name="cat" value="${c.id}" ${cats.includes(c.id) ? 'checked' : ''}><span></span>${c.name}<em>${PRODUCTS.filter((p) => p.cat === c.id).length}</em></label>`).join('')}
      </fieldset>
      <fieldset>
        <legend>Marca</legend>
        ${brands.map((b) => `<label class="check"><input type="checkbox" name="brand" value="${b}" ${(params.get('brand') || '').split(',').includes(b) ? 'checked' : ''}><span></span>${b}</label>`).join('')}
      </fieldset>
      <fieldset>
        <legend>Preço máximo</legend>
        <input type="range" name="max" min="500" max="${maxPrice}" step="500" value="${params.get('max') || maxPrice}" aria-label="Preço máximo">
        <div class="range-out mono"><span>R$ 0</span><b data-max-out></b></div>
      </fieldset>
      <fieldset>
        <legend>Destaques</legend>
        <label class="check"><input type="checkbox" name="tag" value="offer" ${tag === 'offer' ? 'checked' : ''}><span></span>Em oferta</label>
        <label class="check"><input type="checkbox" name="tag" value="new" ${tag === 'new' ? 'checked' : ''}><span></span>Lançamentos</label>
        <label class="check"><input type="checkbox" name="rating" value="4.8" ${params.get('rating') ? 'checked' : ''}><span></span>Avaliação 4.8+</label>
      </fieldset>
    </aside>

    <div class="catalog__main">
      <div class="toolbar">
        <button class="btn btn--ghost btn--sm filters-toggle" data-open-filters>${ICON.filter} Filtros</button>
        <label class="toolbar__search">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input type="search" name="q" placeholder="Pesquisar no catálogo" value="${esc(params.get('q') || '')}" aria-label="Pesquisar no catálogo">
        </label>
        <label class="select">
          <span class="mono muted">Ordenar</span>
          <select name="sort" aria-label="Ordenar">
            ${[['relevance', 'Relevância'], ['price-asc', 'Menor preço'], ['price-desc', 'Maior preço'], ['rating', 'Melhor avaliados'], ['discount', 'Maior desconto']]
              .map(([v, l]) => `<option value="${v}" ${params.get('sort') === v ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
        </label>
      </div>
      <div class="active-chips" data-active-chips></div>
      <div class="grid grid--catalog" data-results></div>
    </div>
  </section>`;
}

function filterProducts(f) {
  const q = (f.q || '').trim().toLowerCase();
  let list = PRODUCTS.filter((p) => {
    if (f.cats.length && !f.cats.includes(p.cat)) return false;
    if (f.brands.length && !f.brands.includes(p.brand)) return false;
    if (f.max && p.price > f.max) return false;
    if (f.tags.includes('offer') && !p.old) return false;
    if (f.tags.includes('new') && !p.tags.includes('new')) return false;
    if (f.rating && p.rating < f.rating) return false;
    if (q) {
      const hay = `${p.name} ${p.brand} ${catName(p.cat)} ${p.desc} ${Object.values(p.specs).join(' ')}`.toLowerCase();
      if (!q.split(/\s+/).every((t) => hay.includes(t))) return false;
    }
    return true;
  });
  const s = {
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
    discount: (a, b) => off(b) - off(a),
  }[f.sort];
  if (s) list = [...list].sort(s);
  else if (!q) list = [...list].sort((a, b) => b.tags.length - a.tags.length || b.reviews - a.reviews);
  return list;
}

const emptyState = (title, text, cta = `<a class="btn btn--primary" href="#/catalogo">Explorar catálogo</a>`) =>
  `<div class="empty"><div class="empty__ring"></div><h3>${title}</h3><p class="muted">${text}</p>${cta}</div>`;

/* ============================== PRODUTO ============================== */
function viewProduct(id) {
  const p = byId(id);
  if (!p) return viewNotFound();
  const fav = Store.isFav(p.id);
  const related = PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id)
    .concat(PRODUCTS.filter((x) => x.cat !== p.cat && x.tags.includes('popular')))
    .slice(0, 4);
  const cat = CATEGORIES.find((c) => c.id === p.cat);

  return `
  <section class="pdp container">
    <nav class="crumbs mono" aria-label="Trilha"><a href="#/">Início</a><span>/</span><a href="#/catalogo?cat=${p.cat}">${cat.name}</a><span>/</span><span>${esc(p.name)}</span></nav>
    <div class="pdp__grid">
      <div class="pdp__gallery">
        <div class="pdp__stage" data-zoom>
          ${img(p.img, p.name, { w: 1400, sizes: '(max-width: 900px) 100vw, 55vw', eager: true, attrs: 'data-pdp-img' })}
          <div class="pdp__badges">
            ${p.tags.includes('new') ? '<span class="tag tag--new">Novo</span>' : ''}
            ${p.old ? `<span class="tag tag--off">−${off(p)}%</span>` : ''}
          </div>
          <span class="pdp__hint mono">Passe o mouse para ampliar</span>
        </div>
      </div>

      <div class="pdp__info" data-pdp-info>
        <span class="mono muted" data-pi>${esc(p.brand)} · ${cat.name}</span>
        <h1 class="h2" data-pi>${esc(p.name)}</h1>
        <div class="pdp__rating" data-pi>${stars(p.rating)}<span class="muted">${p.reviews.toLocaleString('pt-BR')} avaliações</span><span class="stock">● Em estoque</span></div>
        <p class="pdp__desc muted" data-pi>${esc(p.desc)}</p>
        <div data-pi>${priceBlock(p, true)}<p class="pix">${ICON.pix} <b>${fmt(p.price * 0.9)}</b> no Pix <span class="muted">(10% off)</span></p></div>

        <div class="pdp__buy" data-pi>
          <div class="qty" data-qty>
            <button data-step="-1" aria-label="Diminuir quantidade">−</button>
            <input type="number" value="1" min="1" max="10" aria-label="Quantidade" data-qty-input>
            <button data-step="1" aria-label="Aumentar quantidade">+</button>
          </div>
          <button class="btn btn--primary btn--grow" data-add="${p.id}" data-add-qty>${ICON.bag} Adicionar ao carrinho</button>
          <button class="fav-btn fav-btn--lg ${fav ? 'is-on' : ''}" data-fav="${p.id}" aria-pressed="${fav}" aria-label="Favoritar">${ICON.heart}</button>
        </div>
        <a class="btn btn--ghost btn--block" href="#/checkout" data-buy-now="${p.id}" data-pi>Comprar agora</a>

        <form class="ship-calc" data-ship-calc data-pi>
          <label class="mono muted" for="cep">Calcular frete</label>
          <div><input id="cep" inputmode="numeric" maxlength="9" placeholder="00000-000" aria-label="CEP"><button class="btn btn--ghost btn--sm">Calcular</button></div>
          <p class="small" data-ship-out></p>
        </form>

        <ul class="pdp__perks" data-pi>
          <li>${ICON.truck} Frete grátis acima de R$ 999</li>
          <li>${ICON.shield} Garantia de 12 meses + estendida opcional</li>
          <li>${ICON.card} Até 12× sem juros</li>
        </ul>
      </div>
    </div>
  </section>

  <section class="container pdp-specs">
    <div class="pdp-specs__grid">
      <div>
        <p class="eyebrow mono" data-reveal="up"><span class="dot"></span>Especificações</p>
        <h2 class="h2" data-split>Ficha técnica.</h2>
      </div>
      <dl class="specs">
        ${Object.entries(p.specs).map(([k, v]) => `<div data-reveal="up"><dt class="mono">${k}</dt><dd>${esc(v)}</dd></div>`).join('')}
        <div data-reveal="up"><dt class="mono">Marca</dt><dd>${esc(p.brand)}</dd></div>
        <div data-reveal="up"><dt class="mono">Garantia</dt><dd>12 meses pelo fabricante</dd></div>
      </dl>
    </div>
  </section>

  <section class="container related">
    ${sectionHead('Você também pode gostar', 'Combina com você.')}
    <div class="grid" data-batch>${related.map((r, i) => card(r, { i })).join('')}</div>
  </section>`;
}

/* ============================== FAVORITOS ============================== */
function viewFavorites() {
  const list = Store.favs.map(byId).filter(Boolean);
  return `
  <section class="page-head page-head--slim">
    <div class="container">
      <nav class="crumbs mono"><a href="#/">Início</a><span>/</span><span>Favoritos</span></nav>
      <h1 class="h1" data-split>Favoritos</h1>
      <p class="muted" data-reveal="up">${list.length ? `${list.length} ${list.length === 1 ? 'produto salvo' : 'produtos salvos'}` : 'Sua lista de desejos'}</p>
    </div>
  </section>
  <section class="container favs">
    ${list.length
      ? `<div class="favs__bar"><button class="btn btn--ghost btn--sm" data-fav-all-cart>${ICON.bag} Adicionar todos ao carrinho</button></div>
         <div class="grid" data-batch data-fav-grid>${list.map((p, i) => card(p, { i })).join('')}</div>`
      : emptyState('Nenhum favorito ainda', 'Toque no coração dos produtos para salvá-los aqui.')}
  </section>`;
}

/* ============================== CHECKOUT ============================== */
function viewCheckout() {
  if (!Store.cart.length) {
    return `<section class="page-head page-head--slim"><div class="container"><nav class="crumbs mono"><a href="#/">Início</a><span>/</span><span>Checkout</span></nav><h1 class="h1" data-split>Checkout</h1></div></section>
      <section class="container">${emptyState('Seu carrinho está vazio', 'Adicione produtos para iniciar o checkout demonstrativo.')}</section>`;
  }
  return `
  <section class="page-head page-head--slim">
    <div class="container">
      <nav class="crumbs mono"><a href="#/">Início</a><span>/</span><span>Checkout</span></nav>
      <h1 class="h1" data-split>Checkout</h1>
      <p class="muted" data-reveal="up">Ambiente demonstrativo — nenhum dado é enviado e nenhuma cobrança é feita.</p>
    </div>
  </section>
  <section class="container checkout" data-checkout>
    <div class="checkout__main">
      <ol class="steps mono" data-steps>
        <li class="is-on"><span>1</span>Identificação</li>
        <li><span>2</span>Entrega</li>
        <li><span>3</span>Pagamento</li>
      </ol>

      <form class="step-panel is-on" data-step-panel="1" novalidate>
        <h3>Seus dados</h3>
        <div class="fields">
          <label class="field field--full"><span>Nome completo</span><input name="nome" required autocomplete="name"></label>
          <label class="field"><span>E-mail</span><input name="email" type="email" required autocomplete="email"></label>
          <label class="field"><span>Telefone</span><input name="tel" required inputmode="tel" autocomplete="tel" placeholder="(00) 00000-0000"></label>
        </div>
        <button class="btn btn--primary">Continuar para entrega ${ICON.arrow}</button>
      </form>

      <form class="step-panel" data-step-panel="2" novalidate>
        <h3>Endereço de entrega</h3>
        <div class="fields">
          <label class="field"><span>CEP</span><input name="cep" required inputmode="numeric" maxlength="9" placeholder="00000-000"></label>
          <label class="field"><span>Cidade / UF</span><input name="cidade" required></label>
          <label class="field field--full"><span>Endereço</span><input name="rua" required></label>
          <label class="field"><span>Número</span><input name="num" required></label>
          <label class="field"><span>Complemento</span><input name="comp"></label>
        </div>
        <h3>Modalidade</h3>
        <div class="options">
          <label class="option"><input type="radio" name="ship" value="std" checked><span><b>Padrão</b><em>5 a 8 dias úteis</em></span><strong data-ship-std></strong></label>
          <label class="option"><input type="radio" name="ship" value="exp"><span><b>Expressa</b><em>1 a 2 dias úteis</em></span><strong>${fmt(49.9)}</strong></label>
        </div>
        <div class="step-nav"><button type="button" class="btn btn--ghost" data-back>Voltar</button><button class="btn btn--primary">Continuar para pagamento ${ICON.arrow}</button></div>
      </form>

      <form class="step-panel" data-step-panel="3" novalidate>
        <h3>Forma de pagamento</h3>
        <div class="options options--pay">
          <label class="option"><input type="radio" name="pay" value="pix" checked><span>${ICON.pix}<b>Pix</b><em>10% de desconto · aprovação imediata</em></span></label>
          <label class="option"><input type="radio" name="pay" value="card"><span>${ICON.card}<b>Cartão de crédito</b><em>Até 12× sem juros</em></span></label>
          <label class="option"><input type="radio" name="pay" value="boleto"><span>${ICON.card}<b>Boleto</b><em>Vencimento em 3 dias</em></span></label>
        </div>
        <div class="pay-detail" data-pay-detail></div>
        <div class="step-nav"><button type="button" class="btn btn--ghost" data-back>Voltar</button><button class="btn btn--primary">Finalizar pedido demonstrativo</button></div>
      </form>

      <div class="step-panel step-done" data-step-panel="4">
        <div class="done-check">${ICON.check}</div>
        <h3>Pedido confirmado!</h3>
        <p class="muted">Pedido <b data-order-id></b> registrado nesta demonstração. Nenhuma cobrança foi realizada.</p>
        <a class="btn btn--primary" href="#/">Voltar ao início</a>
      </div>
    </div>

    <aside class="summary" data-summary></aside>
  </section>`;
}

function summaryHTML(ship, coupon, pay) {
  const sub = Store.subtotal();
  const disc = coupon ? sub * 0.1 : 0;
  const pix = pay === 'pix' ? (sub - disc) * 0.1 : 0;
  const total = sub - disc - pix + ship;
  return `
    <h3>Resumo do pedido</h3>
    <ul class="summary__list">
      ${Store.cart.map((i) => {
        const p = byId(i.id);
        return `<li><span class="summary__img">${img(p.img, p.name, { w: 160, sizes: '64px' })}<em>${i.qty}</em></span><span>${esc(p.name)}</span><b>${fmt(p.price * i.qty)}</b></li>`;
      }).join('')}
    </ul>
    <form class="coupon" data-coupon><input placeholder="Cupom (tente AETHERIS10)" aria-label="Cupom" value="${coupon ? 'AETHERIS10' : ''}"><button class="btn btn--ghost btn--sm">Aplicar</button></form>
    <div class="row"><span>Subtotal</span><span>${fmt(sub)}</span></div>
    ${coupon ? `<div class="row accent"><span>Cupom AETHERIS10</span><span>− ${fmt(disc)}</span></div>` : ''}
    ${pix ? `<div class="row accent"><span>Desconto Pix</span><span>− ${fmt(pix)}</span></div>` : ''}
    <div class="row"><span>Frete</span><span>${ship ? fmt(ship) : 'Grátis'}</span></div>
    <div class="row row--total"><span>Total</span><strong>${fmt(total)}</strong></div>
  `;
}

function viewNotFound() {
  return `<section class="container" style="padding-top:12rem">${emptyState('Página não encontrada', 'O conteúdo que você procura não existe ou foi movido.', '<a class="btn btn--primary" href="#/">Voltar ao início</a>')}</section>`;
}
