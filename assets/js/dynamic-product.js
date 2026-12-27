(() => {
  'use strict';

  const host = document.querySelector('[data-dynamic-product]');
  if (!host) return;

  const lang = document.documentElement.lang || 'fr';
  const T = {
    fr: {
      home: 'Accueil',
      shop: 'Œuvres',
      available: 'Œuvre originale disponible · Pièce unique',
      reserved: 'Réservée',
      reservedNote: 'Cette toile unique est actuellement réservée suite à une commande en cours. Écrivez-nous sur WhatsApp pour être prévenu si elle redevient disponible ou découvrir d’autres toiles.',
      sold: 'Vendue',
      soldNote: 'Cette toile unique a déjà trouvé preneur. Vous pouvez écrire à l’atelier pour demander une œuvre disponible dans le même esprit.',
      unavailable: 'Indisponible',
      unavailableNote: 'Cette toile n’est pas disponible à la commande pour le moment. Contactez l’atelier sur WhatsApp pour plus d’informations.',
      buy: 'Commander maintenant',
      add: 'Ajouter au panier',
      inCart: 'Dans le panier',
      viewCart: 'Voir le panier',
      enquireSold: 'Écrire sur WhatsApp à propos de cette œuvre',
      enquireReserved: 'Demander sur WhatsApp',
      question: 'Poser une question sur WhatsApp',
      cod: 'Paiement uniquement à la livraison',
      delivery: 'Livraison partout au Maroc (35 MAD, offerte dès 799 MAD)',
      unique: 'Peinture originale sur toile, exemplaire unique',
      dimensions: 'Dimensions',
      technique: 'Technique',
      year: 'Année',
      edition: 'Exemplaire',
      editionValue: 'Pièce unique (1/1)',
      description: 'À propos de l’œuvre',
      care: 'Conservation',
      careText: 'Évitez l’humidité directe et l’exposition prolongée en plein soleil. Dépoussiérez délicatement à sec.',
      zoom: 'Agrandir la toile',
      zoomIn: 'Zoomer',
      zoomOut: 'Dézoomer',
      zoomReset: 'Réinitialiser le zoom',
      prev: 'Image précédente',
      next: 'Image suivante',
      close: 'Fermer',
      wishAdd: 'Ajouter aux favoris',
      wishRemove: 'Retirer des favoris',
      notFoundTitle: 'Œuvre introuvable',
      notFoundText: 'Cette peinture n’est plus publiée ou son lien est incorrect.',
      backShop: 'Voir toutes les œuvres',
      errorTitle: 'Impossible de charger cette œuvre',
      errorText: 'Vérifiez votre connexion et réessayez.',
      retry: 'Réessayer',
      waAvailable: (name) => `Bonjour Mbarek Timari, j’ai une question au sujet de la toile « ${name} » sur timarts.com.`,
      waReserved: (name) => `Bonjour Mbarek Timari, j’ai vu que la toile « ${name} » est réservée sur timarts.com. Pouvez-vous m’informer si elle redevient disponible ou me proposer une œuvre proche ?`,
      waSold: (name) => `Bonjour Mbarek Timari, la toile « ${name} » est indiquée vendue sur timarts.com. Avez-vous une œuvre disponible dans le même esprit ?`,
      waUnavailable: (name) => `Bonjour Mbarek Timari, la toile « ${name} » est indisponible sur timarts.com. Est-elle encore à l’atelier ?`
    },
    ar: {
      home: 'الرئيسية',
      shop: 'الأعمال',
      available: 'لوحة أصلية متوفرة · قطعة وحيدة',
      reserved: 'محجوزة',
      reservedNote: 'هذه اللوحة الوحيدة محجوزة حالياً لطلب قيد المعالجة. يمكنك مراسلتنا عبر واتساب للاستفسار أو لمعرفة الأعمال المتوفرة حالياً.',
      sold: 'مباعة',
      soldNote: 'تم اقتناء هذه اللوحة الوحيدة. يمكنك التواصل مع المرسم عبر واتساب للاستفسار عن أعمال متاحة حالياً.',
      unavailable: 'غير متوفرة',
      unavailableNote: 'هذه اللوحة غير متوفرة للطلب حالياً. يمكنك التواصل مع المرسم عبر واتساب لمزيد من المعلومات.',
      buy: 'اطلب الآن',
      add: 'أضف إلى السلة',
      inCart: 'في السلة',
      viewCart: 'عرض السلة',
      enquireSold: 'استفسر عبر واتساب حول هذا العمل',
      enquireReserved: 'تواصل عبر واتساب',
      question: 'اسأل عن اللوحة عبر واتساب',
      cod: 'الدفع عند الاستلام فقط',
      delivery: 'التوصيل داخل المغرب (35 درهماً، مجاني ابتداءً من 799 درهماً)',
      unique: 'لوحة أصلية على القماش، نسخة واحدة فقط',
      dimensions: 'المقاسات',
      technique: 'التقنية',
      year: 'السنة',
      edition: 'النسخة',
      editionValue: 'قطعة وحيدة (1/1)',
      description: 'حول العمل الفني',
      care: 'العناية باللوحة',
      careText: 'تجنب الرطوبة المباشرة والتعرض الطويل لأشعة الشمس القوية، ونظف الغبار برفق بقطعة جافة.',
      zoom: 'تكبير اللوحة',
      zoomIn: 'تكبير',
      zoomOut: 'تصغير',
      zoomReset: 'إعادة الحجم الطبيعي',
      prev: 'الصورة السابقة',
      next: 'الصورة التالية',
      close: 'إغلاق',
      wishAdd: 'إضافة إلى المفضلة',
      wishRemove: 'إزالة من المفضلة',
      notFoundTitle: 'العمل الفني غير موجود',
      notFoundText: 'هذه اللوحة غير منشورة حالياً أو أن الرابط غير صحيح.',
      backShop: 'تصفح جميع الأعمال',
      errorTitle: 'تعذر تحميل العمل الفني',
      errorText: 'تحقق من الاتصال بالإنترنت ثم أعد المحاولة.',
      retry: 'إعادة المحاولة',
      waAvailable: (name) => `مرحباً، لدي سؤال حول اللوحة «${name}» على موقع timarts.com.`,
      waReserved: (name) => `مرحباً، لاحظت أن اللوحة «${name}» محجوزة حالياً على timarts.com. هل يمكن إخباري في حال أصبحت متاحة أو اقتراح أعمال قريبة منها؟`,
      waSold: (name) => `مرحباً، لاحظت أن اللوحة «${name}» مباعة على timarts.com، هل تتوفر أعمال مشابهة متاحة حالياً؟`,
      waUnavailable: (name) => `مرحباً، لاحظت أن اللوحة «${name}» غير متوفرة حالياً على timarts.com، هل توجد تفاصيل حولها؟`
    },
    en: {
      home: 'Home',
      shop: 'Works',
      available: 'Available original painting · Unique work',
      reserved: 'Reserved',
      reservedNote: 'This one-of-a-kind painting is currently reserved for an active order. Message the studio on WhatsApp if you would like to hear about similar works or be notified if it becomes available.',
      sold: 'Sold',
      soldNote: 'This one-of-a-kind painting has already been acquired. Message the studio on WhatsApp to ask about available works.',
      unavailable: 'Unavailable',
      unavailableNote: 'This painting is currently unavailable to order. Message the studio on WhatsApp for more information.',
      buy: 'Order now',
      add: 'Add to cart',
      inCart: 'In cart',
      viewCart: 'View cart',
      enquireSold: 'Enquire on WhatsApp',
      enquireReserved: 'Enquire on WhatsApp',
      question: 'Ask on WhatsApp',
      cod: 'Cash on delivery only',
      delivery: 'Delivery across Morocco (35 MAD, free from 799 MAD)',
      unique: 'Original painting on canvas, single piece',
      dimensions: 'Dimensions',
      technique: 'Technique',
      year: 'Year',
      edition: 'Edition',
      editionValue: 'Unique original (1/1)',
      description: 'About this work',
      care: 'Care',
      careText: 'Avoid direct moisture and prolonged harsh sunlight. Dust gently with a dry soft cloth.',
      zoom: 'Zoom painting',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      zoomReset: 'Reset zoom',
      prev: 'Previous image',
      next: 'Next image',
      close: 'Close',
      wishAdd: 'Add to favourites',
      wishRemove: 'Remove from favourites',
      notFoundTitle: 'Artwork not found',
      notFoundText: 'This painting is no longer published or the link is incorrect.',
      backShop: 'Browse all works',
      errorTitle: 'Could not load this artwork',
      errorText: 'Check your connection and try again.',
      retry: 'Try again',
      waAvailable: (name) => `Hello Mbarek Timari, I have a question about the painting "${name}" on timarts.com.`,
      waReserved: (name) => `Hello Mbarek Timari, I saw "${name}" is currently reserved on timarts.com. Could you let me know if it becomes available or share similar works?`,
      waSold: (name) => `Hello Mbarek Timari, "${name}" is marked as sold on timarts.com. Do you have a similar work available?`,
      waUnavailable: (name) => `Hello Mbarek Timari, "${name}" is currently listed as unavailable on timarts.com. Is it still at the studio?`
    }
  }[lang];

  const key = new URLSearchParams(location.search).get('id') || '';
  const esc = (s = '') =>
    window.UI?.esc
      ? window.UI.esc(s)
      : String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => (window.UI?.moneyHtml ? window.UI.moneyHtml(n) : `<bdi dir="ltr">${Math.round(Number(n) || 0)} MAD</bdi>`);

  const homeHref = window.sitePath(lang === 'fr' ? '/index.html' : lang === 'ar' ? '/ar/index.html' : '/en/index.html');
  const shopHref = window.sitePath(lang === 'fr' ? '/boutique.html' : lang === 'ar' ? '/ar/boutique.html' : '/en/shop.html');
  const checkoutHref = window.sitePath(lang === 'fr' ? '/checkout.html' : lang === 'ar' ? '/ar/checkout.html' : '/en/checkout.html');

  function renderSkeleton() {
    host.innerHTML = `
      <div class="product-skeleton" aria-busy="true" aria-label="Loading">
        <div class="sk-line sk-crumb"></div>
        <div class="product-layout">
          <div class="sk-box sk-media"></div>
          <div class="sk-col">
            <div class="sk-line sk-eyebrow"></div>
            <div class="sk-line sk-title"></div>
            <div class="sk-line sk-lead"></div>
            <div class="sk-line sk-price"></div>
            <div class="sk-box sk-facts"></div>
            <div class="sk-box sk-btn"></div>
          </div>
        </div>
      </div>
    `;
  }

  function createLightbox(imgs, title, startIndex) {
    let idx = startIndex;
    let scale = 1;
    let tx = 0;
    let ty = 0;
    let pinchStartDist = 0;
    let pinchStartScale = 1;
    let panStartX = 0;
    let panStartY = 0;
    let panOriginX = 0;
    let panOriginY = 0;
    let dragging = false;

    const dlg = document.createElement('dialog');
    dlg.className = 'lightbox-dialog';
    dlg.setAttribute('aria-label', title);
    dlg.innerHTML = `
      <div class="lightbox-shell">
        <div class="lightbox-bar">
          <span class="lightbox-counter" data-lb-counter></span>
          <div class="lightbox-controls">
            <button type="button" class="icon-btn lightbox-btn" data-lb-out aria-label="${esc(T.zoomOut)}">
              <i data-lucide="zoom-out" aria-hidden="true"></i>
            </button>
            <button type="button" class="icon-btn lightbox-btn" data-lb-reset aria-label="${esc(T.zoomReset)}">
              <i data-lucide="maximize-2" aria-hidden="true"></i>
            </button>
            <button type="button" class="icon-btn lightbox-btn" data-lb-in aria-label="${esc(T.zoomIn)}">
              <i data-lucide="zoom-in" aria-hidden="true"></i>
            </button>
            <button type="button" class="icon-btn lightbox-btn" data-lb-close aria-label="${esc(T.close)}">
              <i data-lucide="x" aria-hidden="true"></i>
            </button>
          </div>
        </div>
        <div class="lightbox-stage" data-lb-stage>
          ${imgs.length > 1 ? `<button type="button" class="icon-btn lightbox-nav lightbox-prev" data-lb-prev aria-label="${esc(T.prev)}"><i data-lucide="chevron-left" class="icon-directional" aria-hidden="true"></i></button>` : ''}
          <img class="lightbox-img" data-lb-img alt="${esc(title)}" draggable="false">
          ${imgs.length > 1 ? `<button type="button" class="icon-btn lightbox-nav lightbox-next" data-lb-next aria-label="${esc(T.next)}"><i data-lucide="chevron-right" class="icon-directional" aria-hidden="true"></i></button>` : ''}
        </div>
      </div>
    `;
    document.body.append(dlg);
    window.UI?.refreshIcons?.();

    const imgEl = dlg.querySelector('[data-lb-img]');
    const stageEl = dlg.querySelector('[data-lb-stage]');
    const counterEl = dlg.querySelector('[data-lb-counter]');

    function applyTransform() {
      if (scale <= 1) {
        scale = 1;
        tx = 0;
        ty = 0;
      }
      imgEl.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
      stageEl.classList.toggle('is-zoomed', scale > 1);
    }

    function show(i) {
      idx = (i + imgs.length) % imgs.length;
      imgEl.src = imgs[idx];
      scale = 1;
      tx = 0;
      ty = 0;
      applyTransform();
      if (counterEl) counterEl.textContent = imgs.length > 1 ? `${idx + 1} / ${imgs.length}` : title;
    }

    function setZoom(nextScale) {
      scale = Math.max(1, Math.min(3.5, nextScale));
      applyTransform();
    }

    function close() {
      if (window.MicroUI?.closeDialog) window.MicroUI.closeDialog(dlg, { remove: true });
      else {
        if (dlg.open && dlg.close) dlg.close();
        dlg.remove();
      }
    }

    dlg.querySelector('[data-lb-close]')?.addEventListener('click', close);
    dlg.querySelector('[data-lb-in]')?.addEventListener('click', () => setZoom(scale + 0.5));
    dlg.querySelector('[data-lb-out]')?.addEventListener('click', () => setZoom(scale - 0.5));
    dlg.querySelector('[data-lb-reset]')?.addEventListener('click', () => setZoom(1));
    dlg.querySelector('[data-lb-prev]')?.addEventListener('click', () => show(idx - 1));
    dlg.querySelector('[data-lb-next]')?.addEventListener('click', () => show(idx + 1));

    imgEl.addEventListener('dblclick', () => setZoom(scale > 1 ? 1 : 2));

    // Mouse pan when zoomed
    imgEl.addEventListener('mousedown', (e) => {
      if (scale <= 1) return;
      dragging = true;
      panStartX = e.clientX;
      panStartY = e.clientY;
      panOriginX = tx;
      panOriginY = ty;
    });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      tx = panOriginX + (e.clientX - panStartX);
      ty = panOriginY + (e.clientY - panStartY);
      applyTransform();
    });
    window.addEventListener('mouseup', () => {
      dragging = false;
    });

    // Touch pinch-to-zoom and pan
    stageEl.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 2) {
          pinchStartDist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          pinchStartScale = scale;
        } else if (e.touches.length === 1 && scale > 1) {
          panStartX = e.touches[0].clientX;
          panStartY = e.touches[0].clientY;
          panOriginX = tx;
          panOriginY = ty;
        }
      },
      { passive: true }
    );

    stageEl.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length === 2 && pinchStartDist > 0) {
          e.preventDefault();
          const dist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          setZoom(pinchStartScale * (dist / pinchStartDist));
        } else if (e.touches.length === 1 && scale > 1) {
          e.preventDefault();
          tx = panOriginX + (e.touches[0].clientX - panStartX);
          ty = panOriginY + (e.touches[0].clientY - panStartY);
          applyTransform();
        }
      },
      { passive: false }
    );

    stageEl.addEventListener(
      'touchend',
      () => {
        pinchStartDist = 0;
      },
      { passive: true }
    );

    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight' && imgs.length > 1) show(idx + 1);
      if (e.key === 'ArrowLeft' && imgs.length > 1) show(idx - 1);
      if (e.key === '+' || e.key === '=') setZoom(scale + 0.5);
      if (e.key === '-') setZoom(scale - 0.5);
    });

    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) close();
    });

    dlg.addEventListener('cancel', (e) => {
      e.preventDefault();
      close();
    });

    show(startIndex);
    if (window.MicroUI?.openDialog) window.MicroUI.openDialog(dlg, document.activeElement);
    else if (dlg.showModal) dlg.showModal();
    else dlg.setAttribute('open', '');
  }

  function render() {
    if (!window.PRODUCTS_READY) {
      renderSkeleton();
      return;
    }

    if (window.PRODUCTS_ERROR) {
      host.innerHTML = `
        <div class="empty-state product-empty">
          <h1>${esc(T.errorTitle)}</h1>
          <p>${esc(T.errorText)}</p>
          <div class="empty-state-actions">
            <button type="button" class="btn btn-primary" data-retry-products>${esc(T.retry)}</button>
            <a class="btn btn-secondary" href="${esc(shopHref)}">${esc(T.backShop)}</a>
          </div>
        </div>
      `;
      host.querySelector('[data-retry-products]')?.addEventListener('click', () => {
        renderSkeleton();
        window.reloadProducts?.();
      });
      return;
    }

    const p = window.getProduct?.(key);
    if (!p) {
      host.innerHTML = `
        <div class="empty-state product-empty">
          <h1>${esc(T.notFoundTitle)}</h1>
          <p>${esc(T.notFoundText)}</p>
          <div class="empty-state-actions">
            <a class="btn btn-primary" href="${esc(shopHref)}">${esc(T.backShop)}</a>
          </div>
        </div>
      `;
      return;
    }

    const L = p.locale?.[lang] || p.locale?.fr || {};
    const imgs = (p.images || []).filter(Boolean);
    const mainImg = imgs[0] || window.UI?.NEUTRAL_IMG || '';
    const dim = window.formatArtworkDimensions ? window.formatArtworkDimensions(p, lang) : '';
    const tech = window.formatArtworkTechnique ? window.formatArtworkTechnique(p, lang) : '';

    const pageTitle = `${L.name || 'Artwork'} · Mbarek Timari · timarts`;
    const metaDesc = [L.short || L.long || '', dim, tech, T.cod].filter(Boolean).join(' · ').slice(0, 160);
    const canonicalProductUrl = `https://timarts.com${lang === 'fr' ? '/product.html' : `/${lang}/product.html`}?id=${encodeURIComponent(p.slug || p.id)}`;

    document.title = pageTitle;

    // Update dynamic SEO & Open Graph tags for crawlers and social sharing
    const setMeta = (selector, attr, value) => {
      if (!value) return;
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, value);
    };
    setMeta('meta[name="description"]', 'content', metaDesc);
    setMeta('link[rel="canonical"]', 'href', canonicalProductUrl);
    setMeta('meta[property="og:type"]', 'content', 'product');
    setMeta('meta[property="og:title"]', 'content', pageTitle);
    setMeta('meta[property="og:description"]', 'content', metaDesc);
    setMeta('meta[property="og:url"]', 'content', canonicalProductUrl);
    setMeta('meta[property="og:image"]', 'content', imgs[0] || '');
    setMeta('meta[property="og:image:alt"]', 'content', L.name || 'Mbarek Timari');
    setMeta('meta[name="twitter:title"]', 'content', pageTitle);
    setMeta('meta[name="twitter:description"]', 'content', metaDesc);
    setMeta('meta[name="twitter:image"]', 'content', imgs[0] || '');
    setMeta('meta[name="twitter:image:alt"]', 'content', L.name || 'Mbarek Timari');

    const avail = window.artworkAvailability ? window.artworkAvailability(p) : (p.stock ? 'available' : 'unavailable');
    const schemaAvailability =
      avail === 'available'
        ? 'https://schema.org/InStock'
        : avail === 'sold'
        ? 'https://schema.org/SoldOut'
        : 'https://schema.org/OutOfStock';

    // Inject rich Schema.org @graph (VisualArtwork + Product + OfferShippingDetails + BreadcrumbList)
    try {
      document.querySelector('script[data-artwork-ld]')?.remove();
      const priceNum = Number(p.basePrice || 0);
      const shippingCost = priceNum >= 799 ? 0 : 35;
      const artworkNode = {
        '@type': ['VisualArtwork', 'Product'],
        '@id': `${canonicalProductUrl}#artwork`,
        name: L.name || 'Artwork',
        description: L.long || L.short || metaDesc,
        image: imgs,
        artform: 'Painting',
        surface: 'Canvas',
        sku: p.sku || p.id,
        creator: { '@id': 'https://timarts.com/#artist', '@type': 'Person', name: 'Mbarek Timari' },
        artist: { '@id': 'https://timarts.com/#artist', '@type': 'Person', name: 'Mbarek Timari' },
        brand: { '@id': 'https://timarts.com/#organization', '@type': 'Brand', name: 'timarts' },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'MAD',
          price: priceNum,
          itemCondition: 'https://schema.org/NewCondition',
          availability: schemaAvailability,
          url: canonicalProductUrl,
          seller: { '@id': 'https://timarts.com/#organization', '@type': 'Organization', name: 'timarts' },
          acceptedPaymentMethod: 'http://purl.org/goodrelations/v1#Cash',
          shippingDetails: {
            '@type': 'OfferShippingDetails',
            shippingRate: {
              '@type': 'MonetaryAmount',
              value: shippingCost,
              currency: 'MAD'
            },
            shippingDestination: {
              '@type': 'DefinedRegion',
              addressCountry: 'MA'
            }
          }
        }
      };
      if (tech) artworkNode.artMedium = tech;
      if (p.widthCm) artworkNode.width = { '@type': 'QuantitativeValue', value: p.widthCm, unitCode: 'CMT' };
      if (p.heightCm) artworkNode.height = { '@type': 'QuantitativeValue', value: p.heightCm, unitCode: 'CMT' };
      if (p.year) artworkNode.dateCreated = String(p.year);

      const ld = {
        '@context': 'https://schema.org',
        '@graph': [
          artworkNode,
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: T.home, item: `https://timarts.com${lang === 'fr' ? '/' : `/${lang}/`}` },
              { '@type': 'ListItem', position: 2, name: T.shop, item: `https://timarts.com${lang === 'fr' ? '/boutique.html' : lang === 'ar' ? '/ar/boutique.html' : '/en/shop.html'}` },
              { '@type': 'ListItem', position: 3, name: L.name || 'Artwork', item: canonicalProductUrl }
            ]
          }
        ]
      };
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.dataset.artworkLd = '1';
      s.textContent = JSON.stringify(ld);
      document.head.append(s);
    } catch {}

    const facts = [];
    if (dim) facts.push({ label: T.dimensions, value: dim });
    if (tech) facts.push({ label: T.technique, value: tech });
    if (p.year) facts.push({ label: T.year, value: String(p.year) });
    facts.push({ label: T.edition, value: T.editionValue });

    const priceHtml =
      p.compareAt > p.basePrice
        ? `<span class="price-inline"><span class="price-old">${money(p.compareAt)}</span><strong class="price-new" data-money>${money(p.basePrice)}</strong></span>`
        : `<strong data-money>${money(p.basePrice)}</strong>`;

    const wished = !!window.Wishlist?.has?.(p.id);
    const alreadyInCart = !!window.Cart?.has?.(p.id);

    const nonAvailBadge = avail === 'reserved' ? T.reserved : avail === 'sold' ? T.sold : T.unavailable;
    const nonAvailNote = avail === 'reserved' ? T.reservedNote : avail === 'sold' ? T.soldNote : T.unavailableNote;
    const nonAvailWaText =
      avail === 'reserved'
        ? T.waReserved(L.name || '')
        : avail === 'sold'
        ? T.waSold(L.name || '')
        : T.waUnavailable(L.name || '');
    const nonAvailCta = avail === 'reserved' ? T.enquireReserved : T.enquireSold;

    const actionsHtml = avail === 'available'
      ? `
        <div class="artwork-cta-stack">
          <button type="button" class="btn btn-primary full" data-buy-now>
            <span>${esc(T.buy)}</span>
            <i data-lucide="arrow-right" class="icon-directional" aria-hidden="true"></i>
          </button>
          <div class="artwork-cta-secondary">
            <button type="button" class="btn btn-secondary" data-product-add>
              <i data-lucide="${alreadyInCart ? 'check' : 'shopping-bag'}" aria-hidden="true"></i>
              <span data-add-label>${esc(alreadyInCart ? T.inCart : T.add)}</span>
            </button>
            <button
              type="button"
              class="icon-btn artwork-wish-btn ${wished ? 'active' : ''}"
              data-product-wish
              aria-label="${esc(wished ? T.wishRemove : T.wishAdd)}"
              aria-pressed="${wished ? 'true' : 'false'}"
            >
              <i data-lucide="heart" aria-hidden="true"></i>
            </button>
          </div>
          <a
            class="text-link artwork-wa-link"
            href="https://wa.me/${window.SITE_CONFIG.whatsapp}?text=${encodeURIComponent(T.waAvailable(L.name || ''))}"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i data-lucide="message-circle" aria-hidden="true"></i>
            <span>${esc(T.question)}</span>
          </a>
        </div>
      `
      : `
        <div class="artwork-sold-box is-${esc(avail)}">
          <p class="sold-badge-inline"><i data-lucide="${avail === 'reserved' ? 'clock' : 'info'}" aria-hidden="true"></i> <strong>${esc(nonAvailBadge)}</strong></p>
          <p>${esc(nonAvailNote)}</p>
          <div class="artwork-cta-secondary">
            <a
              class="btn btn-primary"
              href="https://wa.me/${window.SITE_CONFIG.whatsapp}?text=${encodeURIComponent(nonAvailWaText)}"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i data-lucide="message-circle" aria-hidden="true"></i>
              <span>${esc(nonAvailCta)}</span>
            </a>
            <button
              type="button"
              class="icon-btn artwork-wish-btn ${wished ? 'active' : ''}"
              data-product-wish
              aria-label="${esc(wished ? T.wishRemove : T.wishAdd)}"
              aria-pressed="${wished ? 'true' : 'false'}"
            >
              <i data-lucide="heart" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      `;

    host.innerHTML = `
      <nav aria-label="Breadcrumb" class="crumbs">
        <a href="${esc(homeHref)}">${esc(T.home)}</a>
        <span aria-hidden="true">/</span>
        <a href="${esc(shopHref)}">${esc(T.shop)}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">${esc(L.name || '')}</span>
      </nav>

      <div class="product-layout">
        <div class="artwork-gallery">
          <div class="main-image artwork-main-stage">
            <img
              data-main-image
              fetchpriority="high"
              width="720"
              height="900"
              src="${esc(mainImg)}"
              alt="${esc(L.name || 'Mbarek Timari')}"
              style="${window.artworkTransitionName?.(p) ? `view-transition-name: ${esc(window.artworkTransitionName(p))}` : ''}"
            >
            ${imgs.length ? `<button type="button" class="zoom-trigger" data-open-zoom aria-label="${esc(T.zoom)}"><i data-lucide="zoom-in" aria-hidden="true"></i><span>${esc(T.zoom)}</span></button>` : ''}
          </div>
          ${imgs.length > 1 ? `
            <div class="thumbs" role="list">
              ${imgs
                .map(
                  (im, i) =>
                    `<button type="button" class="${i === 0 ? 'active' : ''}" data-thumb="${i}" aria-label="${esc(L.name || '')} (${i + 1}/${imgs.length})"><img src="${esc(im)}" width="96" height="96" alt="" loading="lazy"></button>`
                )
                .join('')}
            </div>
          ` : ''}
        </div>

        <div class="product-info">
          <h1>${esc(L.name || '')}</h1>
          ${L.short ? `<p class="lead">${esc(L.short)}</p>` : ''}

          <div class="price">${avail === 'available' ? priceHtml : ''}</div>

          <p class="stock is-${esc(avail)}">
            ${esc(avail === 'available' ? T.available : nonAvailBadge)}
          </p>

          <dl class="artwork-facts">
            ${facts
              .map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`)
              .join('')}
          </dl>

          ${actionsHtml}

          <ul class="trust-list">
            <li><i data-lucide="banknote" aria-hidden="true"></i><span>${esc(T.cod)}</span></li>
            <li><i data-lucide="truck" aria-hidden="true"></i><span>${esc(T.delivery)}</span></li>
            <li><i data-lucide="palette" aria-hidden="true"></i><span>${esc(T.unique)}</span></li>
          </ul>

          <div class="accordions">
            ${L.long || L.short ? `<details open><summary>${esc(T.description)}</summary><p>${esc(L.long || L.short)}</p></details>` : ''}
            <details><summary>${esc(T.care)}</summary><p>${esc(T.careText)}</p></details>
          </div>
        </div>
      </div>
    `;

    let imgIndex = 0;
    const main = host.querySelector('[data-main-image]');
    const thumbs = [...host.querySelectorAll('[data-thumb]')];

    function setImg(i) {
      if (!imgs.length || !main) return;
      imgIndex = (i + imgs.length) % imgs.length;
      main.src = imgs[imgIndex];
      thumbs.forEach((b, j) => b.classList.toggle('active', j === imgIndex));
    }

    thumbs.forEach((b, i) => b.addEventListener('click', () => setImg(i)));

    // Swipe on main image on mobile
    let touchX = null;
    main?.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) touchX = e.changedTouches[0].clientX;
    }, { passive: true });
    main?.addEventListener('touchend', (e) => {
      if (touchX == null || imgs.length < 2) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) setImg(imgIndex + (dx < 0 ? 1 : -1));
      touchX = null;
    }, { passive: true });

    if (imgs.length) {
      const openZoom = () => createLightbox(imgs, L.name || 'timarts', imgIndex);
      host.querySelector('[data-open-zoom]')?.addEventListener('click', openZoom);
      main?.addEventListener('click', openZoom);
    }

    const addBtn = host.querySelector('[data-product-add]');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        window.Cart.add({ productId: p.id });
        window.UI?.toast?.(window.UI.T.added);
        if (window.MicroUI?.flashCheck) {
          window.MicroUI.flashCheck(addBtn, T.inCart, { keep: true });
        } else {
          const label = addBtn.querySelector('[data-add-label]');
          if (label) label.textContent = T.inCart;
        }
      });
    }

    host.querySelector('[data-buy-now]')?.addEventListener('click', () => {
      window.Cart.add({ productId: p.id });
      location.href = checkoutHref;
    });

    const wishBtn = host.querySelector('[data-product-wish]');
    if (wishBtn) {
      wishBtn.addEventListener('click', () => {
        const active = window.Wishlist.toggle(p.id);
        wishBtn.classList.toggle('active', active);
        wishBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
        wishBtn.setAttribute('aria-label', active ? T.wishRemove : T.wishAdd);
        window.UI?.popEl?.(wishBtn);
      });
    }

    window.UI?.refreshIcons?.();
    window.trackEvent?.('view_item', { product_id: p.id, value: p.basePrice, currency: 'MAD' });
  }

  renderSkeleton();
  document.addEventListener('products:loaded', render);
  if (window.PRODUCTS_READY) render();
  else window.PRODUCTS_PROMISE?.then(render);
})();
