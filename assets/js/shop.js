(() => {
  'use strict';

  const root = document.querySelector('[data-shop-grid]');
  if (!root) return;

  const lang = document.documentElement.lang || 'fr';
  const T = {
    fr: {
      emptyTitle: 'Aucune œuvre publiée pour le moment',
      emptyHint: 'Les peintures originales de Mbarek Timari apparaîtront ici dès leur mise en ligne.',
      emptyCta: 'Découvrir l’artiste',
      noMatchTitle: 'Aucune œuvre ne correspond à ces filtres',
      noMatchHint: 'Essayez d’élargir votre recherche ou réinitialisez les filtres.',
      reset: 'Réinitialiser les filtres',
      errorTitle: 'Impossible de charger le catalogue',
      errorHint: 'Vérifiez votre connexion et réessayez.',
      retry: 'Réessayer',
      sold: 'Vendue',
      newTag: 'Nouveau',
      wishAdd: 'Ajouter aux favoris',
      wishRemove: 'Retirer des favoris'
    },
    ar: {
      emptyTitle: 'لا توجد أعمال منشورة حالياً',
      emptyHint: 'ستظهر اللوحات الأصلية للفنان مبارك تيماري هنا فور نشرها.',
      emptyCta: 'تعرف على الفنان',
      noMatchTitle: 'لا توجد لوحة تطابق هذه التصفيات',
      noMatchHint: 'جرّب تعديل البحث أو إعادة تعيين التصفيات.',
      reset: 'إعادة التعيين',
      errorTitle: 'تعذر تحميل الكتالوج حالياً',
      errorHint: 'تحقق من الاتصال بالإنترنت ثم أعد المحاولة.',
      retry: 'إعادة المحاولة',
      sold: 'مباعة',
      newTag: 'جديد',
      wishAdd: 'إضافة إلى المفضلة',
      wishRemove: 'إزالة من المفضلة'
    },
    en: {
      emptyTitle: 'No paintings published yet',
      emptyHint: 'Original paintings by Mbarek Timari will appear here as soon as they are published.',
      emptyCta: 'About the artist',
      noMatchTitle: 'No paintings match these filters',
      noMatchHint: 'Try broadening your search or reset the filters.',
      reset: 'Reset filters',
      errorTitle: 'Could not load the catalogue',
      errorHint: 'Check your connection and try again.',
      retry: 'Try again',
      sold: 'Sold',
      newTag: 'New',
      wishAdd: 'Add to favourites',
      wishRemove: 'Remove from favourites'
    }
  }[lang];

  const esc = (v) =>
    window.UI?.esc
      ? window.UI.esc(v)
      : String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const money = (v) => (window.UI?.moneyHtml ? window.UI.moneyHtml(v) : `<bdi dir="ltr">${Math.round(Number(v || 0))} MAD</bdi>`);
  const aboutHref = () =>
    window.sitePath(lang === 'fr' ? '/a-propos.html' : lang === 'ar' ? '/ar/a-propos.html' : '/en/about.html');

  const q = document.querySelector('[data-filter-search]');
  const tech = document.querySelector('[data-filter-technique]');
  const ori = document.querySelector('[data-filter-orientation]');
  const avail = document.querySelector('[data-filter-availability]');
  const sort = document.querySelector('[data-sort]');
  const count = document.querySelector('[data-result-count]');
  const resetBtn = document.querySelector('[data-reset-filters]');

  // Mobile filter drawer wiring
  const filterDrawer = document.querySelector('#shop-filters') || document.querySelector('.filters');
  const backdrop = document.querySelector('.backdrop');
  const mobileBtns = [...document.querySelectorAll('[data-mobile-filter]')];

  function setFiltersOpen(open) {
    if (!filterDrawer) return;
    filterDrawer.classList.toggle('open', open);
    mobileBtns.forEach((b) => b.setAttribute('aria-expanded', String(open)));
    if (backdrop) {
      if (open) {
        backdrop.hidden = false;
        requestAnimationFrame(() => backdrop.classList.add('show'));
      } else if (!document.querySelector('.drawer.open')) {
        backdrop.classList.remove('show');
        setTimeout(() => {
          if (!backdrop.classList.contains('show')) backdrop.hidden = true;
        }, 220);
      }
    }
    document.body.classList.toggle('lock', open);
    if (open) filterDrawer.querySelector('input,select,button')?.focus();
  }

  mobileBtns.forEach((btn) => {
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'shop-filters');
    btn.addEventListener('click', () => {
      const isOpen = filterDrawer?.classList.contains('open');
      setFiltersOpen(!isOpen);
    });
  });

  backdrop?.addEventListener('click', () => setFiltersOpen(false));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && filterDrawer?.classList.contains('open')) setFiltersOpen(false);
  });

  // Restore filter state from URL query params
  const params = new URLSearchParams(location.search);
  if (q && params.get('q')) q.value = params.get('q');
  if (tech && params.get('technique')) tech.value = params.get('technique');
  if (ori && params.get('orientation')) ori.value = params.get('orientation');
  if (avail && params.get('avail')) avail.value = params.get('avail');
  if (sort && params.get('sort')) sort.value = params.get('sort');

  function syncUrl() {
    try {
      const u = new URL(location.href);
      const setOrDel = (k, val) => (val ? u.searchParams.set(k, val) : u.searchParams.delete(k));
      setOrDel('q', q?.value.trim());
      setOrDel('technique', tech?.value);
      setOrDel('orientation', ori?.value);
      setOrDel('avail', avail?.value);
      setOrDel('sort', sort?.value && sort.value !== 'featured' ? sort.value : '');
      history.replaceState({}, '', u);
    } catch {}
  }

  function clearFilters() {
    if (q) q.value = '';
    if (tech) tech.value = '';
    if (ori) ori.value = '';
    if (avail) avail.value = '';
    if (sort) sort.value = 'featured';
    render(true);
  }

  function card(p) {
    const loc = p.locale?.[lang] || p.locale?.fr || {};
    const url = window.productUrl ? window.productUrl(p, lang) : '#';
    const img = p.images?.[0] || window.UI?.NEUTRAL_IMG || '';
    const meta = window.formatArtworkMeta ? window.formatArtworkMeta(p, lang) : '';
    const wished = !!window.Wishlist?.has?.(p.id);

    const price =
      p.compareAt && p.compareAt > p.basePrice
        ? `<span class="price-inline"><span class="price-old">${money(p.compareAt)}</span><strong class="price-new">${money(p.basePrice)}</strong></span>`
        : `<strong>${money(p.basePrice)}</strong>`;

    const avail = window.artworkAvailability ? window.artworkAvailability(p) : (p.stock ? 'available' : 'unavailable');
    const availLabel = window.artworkAvailabilityLabel ? window.artworkAvailabilityLabel(p, lang) : T.sold;

    const badge = avail !== 'available'
      ? `<span class="badge badge-${esc(avail)}">${esc(availLabel)}</span>`
      : p.new
      ? `<span class="badge">${esc(T.newTag)}</span>`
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
            ${avail === 'available' ? price : `<span class="sold-label status-text-${esc(avail)}">${esc(availLabel)}</span>`}
          </div>
        </div>
      </article>
    `;
  }

  function renderSkeletons(n = 6) {
    root.setAttribute('aria-busy', 'true');
    root.innerHTML = Array.from({ length: n }, () => `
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

  function render(pushUrl = false) {
    if (pushUrl) syncUrl();
    if (!window.PRODUCTS_READY) {
      renderSkeletons(6);
      return;
    }
    root.removeAttribute('aria-busy');

    if (window.PRODUCTS_ERROR) {
      if (count) count.textContent = '0';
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

    const all = [...(window.PRODUCTS || [])];
    if (!all.length) {
      if (count) count.textContent = '0';
      root.innerHTML = `
        <div class="empty-state product-empty">
          <strong>${esc(T.emptyTitle)}</strong>
          <span>${esc(T.emptyHint)}</span>
          <div class="empty-state-actions">
            <a class="btn btn-secondary" href="${esc(aboutHref())}">${esc(T.emptyCta)}</a>
          </div>
        </div>
      `;
      return;
    }

    let list = [...all];
    const query = q?.value.trim().toLowerCase() || '';
    if (query) {
      list = list.filter((p) => {
        const loc = p.locale?.[lang] || p.locale?.fr || {};
        const haystack = [loc.name, loc.category, loc.short, p.technique, p.year ? String(p.year) : '']
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(query);
      });
    }

    if (tech?.value) {
      list = list.filter((p) => p.techniqueKey === tech.value);
    }
    if (ori?.value) {
      list = list.filter((p) => p.orientation === ori.value);
    }
    if (avail?.value === 'in') {
      list = list.filter((p) => p.stock);
    }

    const sortVal = sort?.value || 'featured';
    if (sortVal === 'new') list.sort((a, b) => Number(b.new) - Number(a.new));
    else if (sortVal === 'low') list.sort((a, b) => a.basePrice - b.basePrice);
    else if (sortVal === 'high') list.sort((a, b) => b.basePrice - a.basePrice);
    else list.sort((a, b) => Number(b.featured) - Number(a.featured) || Number(b.stock) - Number(a.stock));

    if (count) count.textContent = String(list.length);

    if (!list.length) {
      root.innerHTML = `
        <div class="empty-state product-empty">
          <strong>${esc(T.noMatchTitle)}</strong>
          <span>${esc(T.noMatchHint)}</span>
          <div class="empty-state-actions">
            <button type="button" class="btn btn-secondary" data-inline-reset>${esc(T.reset)}</button>
          </div>
        </div>
      `;
      root.querySelector('[data-inline-reset]')?.addEventListener('click', clearFilters);
      return;
    }

    root.innerHTML = list.map(card).join('');
    root.querySelectorAll('[data-wish]').forEach((b) => {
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

  [q, tech, ori, avail, sort].forEach((el) => {
    if (!el) return;
    el.addEventListener(el === q ? 'input' : 'change', () => render(true));
  });

  resetBtn?.addEventListener('click', clearFilters);
  document.addEventListener('products:loaded', () => render(false));
  if (window.PRODUCTS_READY) render(false);
  else renderSkeletons(6);
})();
