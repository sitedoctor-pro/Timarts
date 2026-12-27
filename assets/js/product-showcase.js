(() => {
  'use strict';

  const lang = document.documentElement.lang || 'fr';
  const copy = {
    fr: {
      emptyTitle: 'Nouvelles œuvres bientôt disponibles',
      emptyHint: 'Les peintures originales de Mbarek Timari apparaîtront ici dès leur mise en ligne.',
      emptyCta: 'Découvrir l’artiste',
      errorTitle: 'Impossible de charger les œuvres',
      errorHint: 'Vérifiez votre connexion et réessayez.',
      retry: 'Réessayer',
      sold: 'Vendue',
      newTag: 'Nouveau',
      wishAdd: 'Ajouter aux favoris',
      wishRemove: 'Retirer des favoris',
      viewWork: 'Voir l’œuvre',
      orderPainting: 'Commander cette œuvre'
    },
    ar: {
      emptyTitle: 'أعمال جديدة قريباً',
      emptyHint: 'ستظهر اللوحات الأصلية للفنان مبارك تيماري هنا فور نشرها من المرسم.',
      emptyCta: 'تعرف على الفنان',
      errorTitle: 'تعذر تحميل الأعمال حالياً',
      errorHint: 'تحقق من الاتصال بالإنترنت ثم أعد المحاولة.',
      retry: 'إعادة المحاولة',
      sold: 'مباعة',
      newTag: 'جديد',
      wishAdd: 'إضافة إلى المفضلة',
      wishRemove: 'إزالة من المفضلة',
      viewWork: 'عرض اللوحة',
      orderPainting: 'اطلب هذه اللوحة'
    },
    en: {
      emptyTitle: 'New paintings coming soon',
      emptyHint: 'Original paintings by Mbarek Timari will appear here as soon as they are published.',
      emptyCta: 'About the artist',
      errorTitle: 'Could not load paintings',
      errorHint: 'Check your connection and try again.',
      retry: 'Try again',
      sold: 'Sold',
      newTag: 'New',
      wishAdd: 'Add to favourites',
      wishRemove: 'Remove from favourites',
      viewWork: 'View painting',
      orderPainting: 'Order this painting'
    }
  }[lang] || {};

  const esc = (v) =>
    window.UI?.esc
      ? window.UI.esc(v)
      : String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const money = (v) => (window.UI?.moneyHtml ? window.UI.moneyHtml(v) : `<bdi dir="ltr">${Math.round(Number(v || 0))} MAD</bdi>`);

  const aboutHref = () =>
    window.sitePath(lang === 'fr' ? '/a-propos.html' : lang === 'ar' ? '/ar/a-propos.html' : '/en/about.html');

  const checkoutHref = () =>
    window.sitePath(lang === 'fr' ? '/checkout.html' : lang === 'ar' ? '/ar/checkout.html' : '/en/checkout.html');

  function renderHeroFeatured() {
    const hero = document.querySelector('[data-hero-section]');
    const stage = document.querySelector('[data-hero-featured]');
    if (!hero || !stage) return;

    const list = window.PRODUCTS || [];
    const candidate = list.find((p) => {
      const avail = window.artworkAvailability ? window.artworkAvailability(p) : (p.stock ? 'available' : 'unavailable');
      return p.featured && avail === 'available' && p.images?.[0];
    });

    if (!candidate) {
      hero.classList.remove('has-featured-painting');
      stage.hidden = true;
      stage.innerHTML = '';
      return;
    }

    const loc = candidate.locale?.[lang] || candidate.locale?.fr || {};
    const url = window.productUrl ? window.productUrl(candidate, lang) : '#';
    const dim = window.formatArtworkDimensions ? window.formatArtworkDimensions(candidate, lang) : '';

    hero.classList.add('has-featured-painting');
    stage.hidden = false;
    stage.innerHTML = `
      <article class="hero-featured-card">
        <a class="hero-featured-media" href="${esc(url)}" aria-label="${esc(loc.name || copy.viewWork)}">
          <img
            src="${esc(candidate.images[0])}"
            alt="${esc(loc.name || 'Mbarek Timari')}"
            width="720"
            height="900"
            fetchpriority="high"
            decoding="async"
            style="${window.artworkTransitionName?.(candidate) ? `view-transition-name: ${esc(window.artworkTransitionName(candidate))}` : ''}"
          >
        </a>
        <div class="hero-featured-plaque">
          <div class="hero-featured-meta">
            <a class="hero-featured-title" href="${esc(url)}">${esc(loc.name || '')}</a>
            ${dim ? `<span class="hero-featured-dim">${esc(dim)}</span>` : ''}
          </div>
          <div class="hero-featured-buy">
            <strong class="hero-featured-price">${money(candidate.basePrice)}</strong>
            <button type="button" class="btn btn-primary btn-sm" data-hero-order="${esc(candidate.id)}">
              <span>${esc(copy.orderPainting)}</span>
              <i data-lucide="arrow-right" class="icon-directional" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </article>
    `;

    stage.querySelector('[data-hero-order]')?.addEventListener('click', (e) => {
      const pid = e.currentTarget.dataset.heroOrder;
      if (pid) window.Cart?.add?.({ productId: pid });
      location.href = checkoutHref();
    });
    window.UI?.refreshIcons?.();
  }

  function artworkCard(p) {
    const loc = p.locale?.[lang] || p.locale?.fr || {};
    const url = window.productUrl ? window.productUrl(p, lang) : '#';
    const img = p.images?.[0] || window.UI?.NEUTRAL_IMG || '';
    const meta = window.formatArtworkMeta ? window.formatArtworkMeta(p, lang) : '';
    const wished = !!window.Wishlist?.has?.(p.id);
    const price =
      p.compareAt > p.basePrice
        ? `<span class="price-inline"><span class="price-old">${money(p.compareAt)}</span><strong class="price-new">${money(p.basePrice)}</strong></span>`
        : `<strong>${money(p.basePrice)}</strong>`;

    const avail = window.artworkAvailability ? window.artworkAvailability(p) : (p.stock ? 'available' : 'unavailable');
    const availLabel = window.artworkAvailabilityLabel ? window.artworkAvailabilityLabel(p, lang) : copy.sold;

    const badge = avail !== 'available'
      ? `<span class="badge badge-${esc(avail)}">${esc(availLabel)}</span>`
      : p.new
      ? `<span class="badge">${esc(copy.newTag)}</span>`
      : '';

    return `
      <article class="product-card" data-id="${esc(p.id)}">
        <div class="product-media">
          <a href="${esc(url)}">
            <img
              src="${esc(img)}"
              width="720"
              height="900"
              loading="lazy"
              decoding="async"
              alt="${esc(loc.name || 'Mbarek Timari')}"
              style="${window.artworkTransitionName?.(p) ? `view-transition-name: ${esc(window.artworkTransitionName(p))}` : ''}"
            >
          </a>
          ${badge}
          <button
            type="button"
            class="heart ${wished ? 'active' : ''}"
            data-wish="${esc(p.id)}"
            aria-label="${esc(wished ? copy.wishRemove : copy.wishAdd)}"
            aria-pressed="${wished ? 'true' : 'false'}"
          >
            <i data-lucide="heart" aria-hidden="true"></i>
          </button>
        </div>
        <div class="product-meta">
          <h3><a href="${esc(url)}">${esc(loc.name || '')}</a></h3>
          ${meta ? `<p class="artwork-specs">${esc(meta)}</p>` : ''}
          <div class="product-row">
            ${avail === 'available' ? price : `<span class="sold-label status-text-${esc(avail)}">${esc(availLabel)}</span>`}
          </div>
        </div>
      </article>
    `;
  }

  function skeletonCards(n = 4) {
    return Array.from({ length: n }, () => `
      <article class="sk-card" aria-hidden="true">
        <div class="sk-box sk-card-media"></div>
        <div class="sk-card-meta">
          <div class="sk-line sk-card-title"></div>
          <div class="sk-line sk-card-specs"></div>
          <div class="sk-line sk-card-price"></div>
        </div>
      </article>
    `).join('');
  }

  function renderLoading() {
    document.querySelectorAll('[data-product-showcase]').forEach((root) => {
      const limit = Math.min(8, Math.max(1, Number(root.dataset.limit || 4)));
      root.setAttribute('aria-busy', 'true');
      root.innerHTML = skeletonCards(limit);
    });
  }

  function renderShowcases() {
    if (!window.PRODUCTS_READY) {
      renderLoading();
      return;
    }

    renderHeroFeatured();

    document.querySelectorAll('[data-product-showcase]').forEach((root) => {
      root.removeAttribute('aria-busy');
      if (window.PRODUCTS_ERROR) {
        root.innerHTML = `
          <div class="empty-state product-empty">
            <strong>${esc(copy.errorTitle)}</strong>
            <span>${esc(copy.errorHint)}</span>
            <div class="empty-state-actions">
              <button type="button" class="btn btn-secondary" data-retry-products>${esc(copy.retry)}</button>
            </div>
          </div>
        `;
        root.querySelector('[data-retry-products]')?.addEventListener('click', () => window.reloadProducts?.());
        return;
      }

      const limit = Math.max(1, Number(root.dataset.limit || 4));
      let products = [...(window.PRODUCTS || [])];
      if (root.dataset.productShowcase === 'featured') {
        products.sort((a, b) => Number(b.featured) - Number(a.featured) || Number(b.stock) - Number(a.stock));
      }
      products = products.slice(0, limit);

      if (!products.length) {
        root.innerHTML = `
          <div class="empty-state product-empty">
            <strong>${esc(copy.emptyTitle)}</strong>
            <span>${esc(copy.emptyHint)}</span>
            <div class="empty-state-actions">
              <a class="btn btn-secondary" href="${esc(aboutHref())}">${esc(copy.emptyCta)}</a>
            </div>
          </div>
        `;
        return;
      }

      root.innerHTML = products.map(artworkCard).join('');
      root.querySelectorAll('[data-wish]').forEach((b) => {
        b.addEventListener('click', () => {
          const active = window.Wishlist?.toggle?.(b.dataset.wish);
          b.classList.toggle('active', !!active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
          b.setAttribute('aria-label', active ? copy.wishRemove : copy.wishAdd);
          window.UI?.popEl?.(b);
        });
      });
      window.UI?.refreshIcons?.();
    });
  }

  document.addEventListener('products:loaded', renderShowcases);
  if (window.PRODUCTS_READY) renderShowcases();
  else renderLoading();
})();
