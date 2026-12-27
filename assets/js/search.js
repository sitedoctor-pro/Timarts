(() => {
  'use strict';

  const form = document.querySelector('[data-search-page]');
  if (!form) return;

  const lang = document.documentElement.lang || 'fr';
  const T = {
    fr: {
      promptTitle: 'Tapez un mot-clé pour rechercher',
      promptHint: 'Vous pouvez chercher par titre, technique (acrylique, huile, mixte) ou année.',
      noResultsTitle: 'Aucun résultat pour cette recherche',
      noResultsHint: 'Essayez un autre terme ou parcourez l’ensemble du catalogue.',
      browseAll: 'Voir toutes les œuvres',
      errorTitle: 'Recherche indisponible pour le moment',
      errorHint: 'Vérifiez votre connexion et réessayez.',
      retry: 'Réessayer',
      sold: 'Vendue',
      wishAdd: 'Ajouter aux favoris',
      wishRemove: 'Retirer des favoris'
    },
    ar: {
      promptTitle: 'اكتب كلمة للبحث في الأعمال',
      promptHint: 'يمكنك البحث بعنوان اللوحة أو التقنية (أكريليك، زيت، مختلطة) أو السنة.',
      noResultsTitle: 'لم يتم العثور على نتائج مطابقة',
      noResultsHint: 'جرّب كلمة أخرى أو تصفح جميع الأعمال المتاحة.',
      browseAll: 'عرض جميع الأعمال',
      errorTitle: 'تعذر تحميل نتائج البحث حالياً',
      errorHint: 'تحقق من الاتصال بالإنترنت ثم أعد المحاولة.',
      retry: 'إعادة المحاولة',
      sold: 'مباعة',
      wishAdd: 'إضافة إلى المفضلة',
      wishRemove: 'إزالة من المفضلة'
    },
    en: {
      promptTitle: 'Enter a keyword to search',
      promptHint: 'Search by title, technique (acrylic, oil, mixed media) or year.',
      noResultsTitle: 'No matching paintings found',
      noResultsHint: 'Try a different keyword or browse the full catalogue.',
      browseAll: 'Browse all works',
      errorTitle: 'Search is unavailable right now',
      errorHint: 'Check your connection and try again.',
      retry: 'Try again',
      sold: 'Sold',
      wishAdd: 'Add to favourites',
      wishRemove: 'Remove from favourites'
    }
  }[lang];

  const esc = (v) =>
    window.UI?.esc
      ? window.UI.esc(v)
      : String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const money = (v) => (window.UI?.moneyHtml ? window.UI.moneyHtml(v) : `<bdi dir="ltr">${Math.round(Number(v || 0))} MAD</bdi>`);
  const shopHref = () =>
    window.sitePath(lang === 'fr' ? '/boutique.html' : lang === 'ar' ? '/ar/boutique.html' : '/en/shop.html');

  const input = form.querySelector('input');
  const out = document.querySelector('[data-search-results]');
  const count = document.querySelector('[data-search-count]');
  const params = new URLSearchParams(location.search);
  if (input) input.value = params.get('q') || '';

  function priceHtml(p) {
    return p.compareAt && p.compareAt > p.basePrice
      ? `<div class="price-inline"><span class="price-old">${money(p.compareAt)}</span><strong class="price-new">${money(p.basePrice)}</strong></div>`
      : `<strong>${money(p.basePrice)}</strong>`;
  }

  function renderSkeletons(n = 4) {
    if (!out) return;
    out.setAttribute('aria-busy', 'true');
    out.innerHTML = Array.from({ length: n }, () => `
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

  function run(push = true) {
    if (!out) return;
    if (!window.PRODUCTS_READY) {
      if (input?.value.trim()) renderSkeletons(4);
      return;
    }
    out.removeAttribute('aria-busy');

    if (window.PRODUCTS_ERROR) {
      if (count) count.textContent = '0';
      out.innerHTML = `
        <div class="empty-state product-empty">
          <strong>${esc(T.errorTitle)}</strong>
          <span>${esc(T.errorHint)}</span>
          <div class="empty-state-actions">
            <button type="button" class="btn btn-secondary" data-retry-products>${esc(T.retry)}</button>
          </div>
        </div>
      `;
      out.querySelector('[data-retry-products]')?.addEventListener('click', () => window.reloadProducts?.());
      return;
    }

    const qRaw = input?.value.trim() || '';
    const qLower = qRaw.toLowerCase();

    if (push) {
      try {
        const u = new URL(location.href);
        if (qRaw) u.searchParams.set('q', qRaw);
        else u.searchParams.delete('q');
        history.replaceState({}, '', u);
      } catch {}
    }

    if (!qLower) {
      if (count) count.textContent = '0';
      out.innerHTML = `
        <div class="empty-state product-empty">
          <strong>${esc(T.promptTitle)}</strong>
          <span>${esc(T.promptHint)}</span>
          <div class="empty-state-actions">
            <a class="btn btn-secondary" href="${esc(shopHref())}">${esc(T.browseAll)}</a>
          </div>
        </div>
      `;
      return;
    }

    const matches = (window.PRODUCTS || []).filter((p) => {
      const loc = p.locale?.[lang] || p.locale?.fr || {};
      const haystack = [
        loc.name,
        loc.category,
        loc.short,
        loc.long,
        p.technique,
        p.year ? String(p.year) : ''
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(qLower);
    });

    if (count) count.textContent = String(matches.length);
    if (push && qRaw) window.trackEvent?.('search', { query: qRaw, results: matches.length });

    if (!matches.length) {
      out.innerHTML = `
        <div class="empty-state product-empty">
          <strong>${esc(T.noResultsTitle)}</strong>
          <span>${esc(T.noResultsHint)}</span>
          <div class="empty-state-actions">
            <a class="btn btn-secondary" href="${esc(shopHref())}">${esc(T.browseAll)}</a>
          </div>
        </div>
      `;
      return;
    }

    out.innerHTML = matches
      .map((p) => {
        const loc = p.locale?.[lang] || p.locale?.fr || {};
        const url = window.productUrl ? window.productUrl(p, lang) : '#';
        const img = p.images?.[0] || window.UI?.NEUTRAL_IMG || '';
        const meta = window.formatArtworkMeta ? window.formatArtworkMeta(p, lang) : '';
        const wished = !!window.Wishlist?.has?.(p.id);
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
                class="heart ${wished ? 'active' : ''}"
                data-wish="${esc(p.id)}"
                aria-label="${esc(wished ? T.wishRemove : T.wishAdd)}"
                aria-pressed="${wished ? 'true' : 'false'}"
              >
                <i data-lucide="heart" aria-hidden="true"></i>
              </button>
            </div>
            <div class="product-meta">
              <h3><a href="${esc(url)}">${esc(loc.name || '')}</a></h3>
              ${meta ? `<p class="artwork-specs">${esc(meta)}</p>` : ''}
              <div class="product-row">
                ${avail === 'available' ? priceHtml(p) : `<span class="sold-label status-text-${esc(avail)}">${esc(availLabel)}</span>`}
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    out.querySelectorAll('[data-wish]').forEach((b) => {
      b.addEventListener('click', () => {
        const active = window.Wishlist?.toggle?.(b.dataset.wish);
        b.classList.toggle('active', !!active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
        b.setAttribute('aria-label', active ? T.wishRemove : T.wishAdd);
        window.UI?.popEl?.(b);
      });
    });

    window.UI?.refreshIcons?.();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    run(true);
  });
  input?.addEventListener('input', () => run(true));
  document.addEventListener('products:loaded', () => run(false));
  run(false);
})();
