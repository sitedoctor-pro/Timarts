(() => {
  'use strict';

  const root = document.querySelector('[data-wishlist-grid]');
  if (!root) return;

  const lang = document.documentElement.lang || 'fr';
  const T = {
    fr: {
      emptyTitle: 'Aucun favori pour le moment',
      emptyHint: 'Enregistrez les peintures qui vous intéressent pour les retrouver facilement ici.',
      browse: 'Voir les œuvres',
      errorTitle: 'Impossible de charger vos favoris',
      errorHint: 'Vérifiez votre connexion et réessayez.',
      retry: 'Réessayer',
      add: 'Ajouter au panier',
      sold: 'Vendue',
      remove: 'Retirer des favoris'
    },
    ar: {
      emptyTitle: 'لا توجد أعمال في المفضلة بعد',
      emptyHint: 'احفظ اللوحات التي تثير اهتمامك للرجوع إليها بسهولة هنا.',
      browse: 'تصفح الأعمال',
      errorTitle: 'تعذر تحميل المفضلة حالياً',
      errorHint: 'تحقق من الاتصال بالإنترنت ثم أعد المحاولة.',
      retry: 'إعادة المحاولة',
      add: 'أضف إلى السلة',
      sold: 'مباعة',
      remove: 'إزالة من المفضلة'
    },
    en: {
      emptyTitle: 'No favourites saved yet',
      emptyHint: 'Save paintings you want to revisit and they will appear here.',
      browse: 'Browse works',
      errorTitle: 'Could not load your favourites',
      errorHint: 'Check your connection and try again.',
      retry: 'Try again',
      add: 'Add to cart',
      sold: 'Sold',
      remove: 'Remove from favourites'
    }
  }[lang];

  const esc = (v) =>
    window.UI?.esc
      ? window.UI.esc(v)
      : String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const money = (v) => (window.UI?.moneyHtml ? window.UI.moneyHtml(v) : `<bdi dir="ltr">${Math.round(Number(v || 0))} MAD</bdi>`);
  const shopHref = () =>
    window.sitePath(lang === 'fr' ? '/boutique.html' : lang === 'ar' ? '/ar/boutique.html' : '/en/shop.html');

  function priceHtml(p) {
    return p.compareAt && p.compareAt > p.basePrice
      ? `<span class="price-inline"><span class="price-old">${money(p.compareAt)}</span><strong class="price-new">${money(p.basePrice)}</strong></span>`
      : `<strong>${money(p.basePrice)}</strong>`;
  }

  function renderSkeletons(n) {
    root.setAttribute('aria-busy', 'true');
    root.innerHTML = Array.from({ length: Math.min(6, Math.max(1, n)) }, () => `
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

  function render() {
    const ids = window.Wishlist?.read?.() || [];
    if (!window.PRODUCTS_READY) {
      if (ids.length) renderSkeletons(ids.length);
      return;
    }
    root.removeAttribute('aria-busy');

    if (window.PRODUCTS_ERROR) {
      root.innerHTML = `
        <div class="empty-state product-empty">
          <strong>${esc(T.errorTitle)}</strong>
          <span>${esc(T.errorHint)}</span>
          <div class="empty-state-actions">
            <button type="button" class="btn btn-secondary" data-retry-products>${esc(T.retry)}</button>
          </div>
        </div>
      `;
      root.querySelector('[data-retry-products]')?.addEventListener('click', () => window.reloadProducts?.());
      return;
    }

    const saved = (window.Wishlist?.read?.() || [])
      .map((id) => window.getProduct?.(id))
      .filter(Boolean);

    if (!saved.length) {
      root.innerHTML = `
        <div class="empty-state product-empty">
          <strong>${esc(T.emptyTitle)}</strong>
          <span>${esc(T.emptyHint)}</span>
          <div class="empty-state-actions">
            <a class="btn btn-primary" href="${esc(shopHref())}">${esc(T.browse)}</a>
          </div>
        </div>
      `;
      return;
    }

    root.innerHTML = saved
      .map((p) => {
        const loc = p.locale?.[lang] || p.locale?.fr || {};
        const url = window.productUrl ? window.productUrl(p, lang) : '#';
        const img = p.images?.[0] || window.UI?.NEUTRAL_IMG || '';
        const meta = window.formatArtworkMeta ? window.formatArtworkMeta(p, lang) : '';
        const avail = window.artworkAvailability ? window.artworkAvailability(p) : (p.stock ? 'available' : 'unavailable');
        const availLabel = window.artworkAvailabilityLabel ? window.artworkAvailabilityLabel(p, lang) : T.sold;
        return `
          <article class="product-card" data-id="${esc(p.id)}">
            <div class="product-media">
              <a href="${esc(url)}">
                <img src="${esc(img)}" width="720" height="900" loading="lazy" decoding="async" alt="${esc(loc.name || 'Mbarek Timari')}">
              </a>
              ${avail !== 'available' ? `<span class="badge badge-${esc(avail)}">${esc(availLabel)}</span>` : ''}
              <button
                type="button"
                class="heart active"
                data-remove-wish="${esc(p.id)}"
                aria-label="${esc(T.remove)}"
                aria-pressed="true"
              >
                <i data-lucide="heart" aria-hidden="true"></i>
              </button>
            </div>
            <div class="product-meta">
              <h3><a href="${esc(url)}">${esc(loc.name || '')}</a></h3>
              ${meta ? `<p class="artwork-specs">${esc(meta)}</p>` : ''}
              <div class="product-row">
                ${avail === 'available' ? `${priceHtml(p)}<button type="button" class="text-link" data-add="${esc(p.id)}">${esc(T.add)}</button>` : `<span class="sold-label status-text-${esc(avail)}">${esc(availLabel)}</span>`}
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    root.querySelectorAll('[data-remove-wish]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.removeWish;
        const card = b.closest('.product-card');
        const finish = () => {
          window.Wishlist?.toggle?.(id);
          render();
        };
        if (window.MicroUI?.collapseRow && card) window.MicroUI.collapseRow(card, finish);
        else finish();
      });
    });

    root.querySelectorAll('[data-add]').forEach((b) => {
      b.addEventListener('click', () => {
        window.Cart?.add?.({ productId: b.dataset.add, qty: 1 });
        window.UI?.toast?.(window.UI.T.added);
        window.MicroUI?.flashCheck?.(b, window.UI.T.added);
      });
    });

    window.UI?.refreshIcons?.();
  }

  document.addEventListener('products:loaded', render);
  document.addEventListener('wishlist:change', render);
  render();
})();
