(() => {
  'use strict';

  const root = document.querySelector('[data-cart-page]');
  if (!root) return;

  const lang = document.documentElement.lang || 'fr';
  let promo =
    sessionStorage.getItem('timarts_promo') ||
    sessionStorage.getItem('mbart_promo') ||
    sessionStorage.getItem('atelier_nasma_promo') ||
    '';
  let promoDiscount = 0;

  const t = {
    fr: {
      emptyTitle: 'Votre panier est vide',
      emptyHint: 'Parcourez les peintures originales de Mbarek Timari pour sélectionner une œuvre.',
      continue: 'Voir les œuvres',
      unique: 'Pièce unique',
      soldNotice: 'Cette œuvre a été vendue. Veuillez la retirer pour continuer.',
      reservedNotice: 'Cette œuvre est actuellement réservée. Veuillez la retirer pour continuer.',
      unavailableNotice: 'Cette œuvre n’est plus disponible. Veuillez la retirer pour continuer.',
      remove: 'Retirer',
      subtotal: 'Sous-total',
      delivery: 'Livraison',
      discount: 'Remise',
      total: 'Total',
      free: 'Offerte',
      confirmClear: 'Confirmer le vidage ?',
      invalid: 'Code non valide ou non applicable.',
      applied: 'Code appliqué'
    },
    ar: {
      emptyTitle: 'سلة التسوق فارغة',
      emptyHint: 'تصفح اللوحات الأصلية للفنان مبارك تيماري لاختيار عمل فني.',
      continue: 'تصفح الأعمال',
      unique: 'قطعة أصلية وحيدة',
      soldNotice: 'تم بيع هذه اللوحة. يرجى إزالتها للمتابعة.',
      reservedNotice: 'هذه اللوحة محجوزة حالياً. يرجى إزالتها للمتابعة.',
      unavailableNotice: 'هذه اللوحة غير متوفرة حالياً. يرجى إزالتها للمتابعة.',
      remove: 'حذف',
      subtotal: 'المجموع الفرعي',
      delivery: 'التوصيل',
      discount: 'التخفيض',
      total: 'الإجمالي',
      free: 'مجاني',
      confirmClear: 'تأكيد تفريغ السلة؟',
      invalid: 'الرمز غير صالح أو غير مطبّق.',
      applied: 'تم تطبيق الرمز'
    },
    en: {
      emptyTitle: 'Your cart is empty',
      emptyHint: 'Browse Mbarek Timari’s original paintings to select a work.',
      continue: 'Browse works',
      unique: 'Unique original',
      soldNotice: 'This painting has been sold. Please remove it to continue.',
      reservedNotice: 'This painting is currently reserved. Please remove it to continue.',
      unavailableNotice: 'This painting is currently unavailable. Please remove it to continue.',
      remove: 'Remove',
      subtotal: 'Subtotal',
      delivery: 'Delivery',
      discount: 'Discount',
      total: 'Total',
      free: 'Free',
      confirmClear: 'Confirm clear cart?',
      invalid: 'Code is invalid or not applicable.',
      applied: 'Code applied'
    }
  }[lang];

  const esc = (v) => window.UI?.esc ? window.UI.esc(v) : String(v ?? '');
  const money = (v) => window.UI?.moneyHtml ? window.UI.moneyHtml(v) : `<bdi dir="ltr">${Math.round(Number(v || 0))} MAD</bdi>`;
  const pathShop = window.sitePath(lang === 'fr' ? '/boutique.html' : lang === 'ar' ? '/ar/boutique.html' : '/en/shop.html');

  const itemsPayload = () => window.Cart.read().map((i) => window.OrderService.itemPayload(i));

  async function validateCurrent(code = promo) {
    if (!code || !window.Cart.count()) {
      promoDiscount = 0;
      return false;
    }
    if (window.MBBackend?.ready?.()) {
      try {
        const r = await window.MBBackend.validateCoupon(code, itemsPayload());
        if (r?.valid) {
          promoDiscount = Number(r.discount_amount || 0);
          return true;
        }
      } catch (e) {
        console.warn('[timarts coupon]', e.message);
      }
    }
    promoDiscount = 0;
    return false;
  }

  function calc() {
    const sub = window.Cart.subtotal();
    const delivery = sub >= window.SITE_CONFIG.freeDeliveryThreshold || sub === 0 ? 0 : window.SITE_CONFIG.deliveryFee;
    const disc = Math.min(sub, Number(promoDiscount || 0));
    return { sub, disc, delivery, total: Math.max(0, sub - disc + delivery) };
  }

  function render() {
    const items = window.Cart.read();
    const list = root.querySelector('[data-cart-list]');
    const summaryEl = root.querySelector('[data-summary]');
    const checkoutLink = root.querySelector(`a[href*="checkout"]`);
    if (!list || !summaryEl) return;

    let hasSoldItem = false;

    if (!items.length) {
      list.innerHTML = `
        <div class="empty-state product-empty">
          <strong>${esc(t.emptyTitle)}</strong>
          <span>${esc(t.emptyHint)}</span>
          <div class="empty-state-actions">
            <a class="btn btn-primary" href="${esc(pathShop)}">${esc(t.continue)}</a>
          </div>
        </div>
      `;
    } else if (!window.PRODUCTS_READY) {
      list.setAttribute('aria-busy', 'true');
      list.innerHTML = items.map(() => `
        <article class="sk-cart-item" aria-hidden="true">
          <div class="sk-box sk-cart-thumb"></div>
          <div class="sk-cart-body">
            <div class="sk-line" style="width:68%;height:20px"></div>
            <div class="sk-line" style="width:45%;height:14px"></div>
          </div>
          <div class="sk-line" style="width:76px;height:20px"></div>
        </article>
      `).join('');
      summaryEl.innerHTML = `
        <div class="summary-skeleton" aria-busy="true">
          <div class="sk-summary-row"><div class="sk-line sk-summary-label"></div><div class="sk-line sk-summary-val"></div></div>
          <div class="sk-summary-row"><div class="sk-line sk-summary-label"></div><div class="sk-line sk-summary-val"></div></div>
          <div class="sk-summary-row sk-summary-total"><div class="sk-line sk-summary-label"></div><div class="sk-line sk-summary-val"></div></div>
        </div>
      `;
      return;
    } else {
      list.removeAttribute('aria-busy');
      const rendered = items
        .map((i) => {
          const p = window.getProduct?.(i.productId);
          if (!p) return '';
          const avail = window.artworkAvailability ? window.artworkAvailability(p) : (p.stock ? 'available' : 'unavailable');
          if (avail !== 'available') hasSoldItem = true;
          const notice = avail === 'reserved' ? t.reservedNotice : avail === 'sold' ? t.soldNotice : t.unavailableNotice;
          const loc = p.locale?.[lang] || p.locale?.fr || {};
          const meta = window.formatArtworkMeta ? window.formatArtworkMeta(p, lang) : '';
          const url = window.productUrl ? window.productUrl(p, lang) : '#';
          const img = p.images?.[0] || window.UI?.NEUTRAL_IMG || '';

          return `
            <article class="cart-item ${avail !== 'available' ? 'is-sold' : ''}">
              <a class="cart-item-thumb" href="${esc(url)}">
                <img src="${esc(img)}" width="110" height="135" alt="${esc(loc.name || '')}">
              </a>
              <div class="cart-item-info">
                <h3><a href="${esc(url)}">${esc(loc.name || '')}</a></h3>
                <p class="cart-item-meta">${esc(meta || t.unique)}</p>
                ${avail !== 'available' ? `<p class="cart-sold-warning"><i data-lucide="alert-circle" aria-hidden="true"></i> ${esc(notice)}</p>` : ''}
              </div>
              <div class="cart-item-end">
                <strong>${money(window.Cart.linePrice(i))}</strong>
                <button type="button" class="text-link cart-remove-btn" data-remove="${esc(window.Cart.key(i))}" data-product-id="${esc(i.productId)}">
                  <i data-lucide="trash-2" aria-hidden="true"></i>
                  <span>${esc(t.remove)}</span>
                </button>
              </div>
            </article>
          `;
        })
        .filter(Boolean);

      list.innerHTML = rendered.length
        ? rendered.join('')
        : `
          <div class="empty-state product-empty">
            <strong>${esc(t.emptyTitle)}</strong>
            <span>${esc(t.emptyHint)}</span>
            <div class="empty-state-actions">
              <a class="btn btn-primary" href="${esc(pathShop)}">${esc(t.continue)}</a>
            </div>
          </div>
        `;
    }

    const c = calc();
    summaryEl.innerHTML = `
      <div><span>${esc(t.subtotal)}</span><strong>${money(c.sub)}</strong></div>
      <div><span>${esc(t.delivery)}</span><strong>${c.delivery ? money(c.delivery) : esc(t.free)}</strong></div>
      ${c.disc ? `<div><span>${esc(t.discount)}${promo ? ' ' + esc(promo) : ''}</span><strong>−${money(c.disc)}</strong></div>` : ''}
      <div class="summary-total"><span>${esc(t.total)}</span><strong>${money(c.total)}</strong></div>
    `;

    if (checkoutLink) {
      const blocked = !items.length || hasSoldItem;
      checkoutLink.classList.toggle('is-disabled', blocked);
      checkoutLink.setAttribute('aria-disabled', blocked ? 'true' : 'false');
    }

    root.querySelectorAll('[data-remove]').forEach((b) => {
      b.addEventListener('click', () => {
        const key = b.dataset.remove;
        const pid = b.dataset.productId;
        const row = b.closest('.cart-item');
        const finish = async () => {
          window.Cart.remove(key);
          window.UI?.toast?.(window.UI.T.removed, {
            onUndo: async () => {
              if (pid) {
                window.Cart.add({ productId: pid });
                await validateCurrent();
                render();
                window.UI?.toast?.(window.UI.T.added);
              }
            }
          });
          await validateCurrent();
          render();
        };
        if (window.MicroUI?.collapseRow && row) window.MicroUI.collapseRow(row, finish);
        else finish();
      });
    });

    window.UI?.refreshIcons?.();
  }

  root.querySelector('[data-clear-cart]')?.addEventListener('click', (e) => {
    const b = e.currentTarget;
    if (!window.Cart.count()) return;
    if (b.dataset.confirm === '1') {
      window.Cart.clear();
      promo = '';
      promoDiscount = 0;
      sessionStorage.removeItem('timarts_promo');
      sessionStorage.removeItem('mbart_promo');
      sessionStorage.removeItem('atelier_nasma_promo');
      b.dataset.confirm = '';
      b.textContent = b.dataset.original || b.textContent;
      window.UI?.toast?.(window.UI.T.removed);
      render();
      return;
    }
    b.dataset.original = b.textContent;
    b.dataset.confirm = '1';
    b.textContent = t.confirmClear;
    setTimeout(() => {
      if (b.dataset.confirm === '1') {
        b.dataset.confirm = '';
        b.textContent = b.dataset.original;
      }
    }, 4000);
  });

  root.querySelector('[data-promo-form]')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const input = form.querySelector('input');
    const status = form.querySelector('.form-status');
    const code = input.value.trim().toUpperCase();
    const btn = form.querySelector('button[type="submit"]');
    if (!code) return;
    if (btn) window.MicroUI?.setSubmit?.(btn, 'loading', btn.textContent.trim());
    promo = code;
    const ok = await validateCurrent(code);
    if (ok) {
      sessionStorage.setItem('timarts_promo', code);
      sessionStorage.removeItem('mbart_promo');
      sessionStorage.removeItem('atelier_nasma_promo');
      if (status) status.textContent = `${code} ✓`;
      window.UI?.toast?.(t.applied);
      if (btn) {
        window.MicroUI?.setSubmit?.(btn, 'success', t.applied);
        setTimeout(() => window.MicroUI?.setSubmit?.(btn, 'idle'), 1400);
      }
    } else {
      promo = '';
      sessionStorage.removeItem('timarts_promo');
      sessionStorage.removeItem('mbart_promo');
      if (status) status.textContent = t.invalid;
      window.UI?.toast?.(t.invalid);
      if (btn) window.MicroUI?.setSubmit?.(btn, 'error');
    }
    render();
  });

  document.addEventListener('products:loaded', async () => {
    await validateCurrent();
    render();
  });

  if (window.PRODUCTS_READY) {
    validateCurrent().then(render);
  } else {
    render();
  }
})();
