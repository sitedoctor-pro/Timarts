(() => {
  'use strict';

  const root = document.querySelector('[data-confirmation]');
  if (!root) return;

  const lang = document.documentElement.lang || 'fr';
  const T = {
    fr: {
      notFoundTitle: 'Commande introuvable',
      notFoundText: 'Aucune commande récente n’est enregistrée sur cet appareil.',
      backShop: 'Voir les œuvres',
      delivery: 'Livraison',
      free: 'Offerte',
      discount: 'Remise',
      subtotal: 'Sous-total',
      waText: (ref) => `Bonjour Mbarek Timari, je viens de passer la commande ${ref} sur timarts.com.`
    },
    ar: {
      notFoundTitle: 'لم نعثر على الطلب',
      notFoundText: 'لا يوجد طلب حديث محفوظ على هذا الجهاز.',
      backShop: 'تصفح الأعمال',
      delivery: 'التوصيل',
      free: 'مجاني',
      discount: 'التخفيض',
      subtotal: 'المجموع الفرعي',
      waText: (ref) => `مرحباً، لقد سجلت الطلب رقم ${ref} على موقع timarts.com.`
    },
    en: {
      notFoundTitle: 'Order not found',
      notFoundText: 'No recent order is saved on this device.',
      backShop: 'Browse works',
      delivery: 'Delivery',
      free: 'Free',
      discount: 'Discount',
      subtotal: 'Subtotal',
      waText: (ref) => `Hello Mbarek Timari, I just placed order ${ref} on timarts.com.`
    }
  }[lang];

  const esc = (v) => window.UI?.esc ? window.UI.esc(v) : String(v ?? '');
  const money = (v) => window.UI?.moneyHtml ? window.UI.moneyHtml(v) : `<bdi dir="ltr">${Math.round(Number(v || 0))} MAD</bdi>`;
  const shopHref = window.sitePath(lang === 'fr' ? '/boutique.html' : lang === 'ar' ? '/ar/boutique.html' : '/en/shop.html');

  const o = window.OrderService?.last?.();
  const requested = new URLSearchParams(location.search).get('order');
  const orderKey = o ? o.order_number || o.id : '';

  if (!o || (requested && requested !== orderKey && requested !== o.id)) {
    root.innerHTML = `
      <h1>${esc(T.notFoundTitle)}</h1>
      <p>${esc(T.notFoundText)}</p>
      <div class="actions actions-center">
        <a class="btn btn-primary" href="${esc(shopHref)}">${esc(T.backShop)}</a>
      </div>
    `;
    return;
  }

  const customerName = o.customer_name || o.customer?.name || '';
  const cityValue = o.city || o.customer?.city || '';
  const total = Number(o.total_amount ?? o.total ?? 0);
  const delivery = Number(o.delivery_amount ?? 0);
  const discount = Number(o.discount_amount ?? 0);

  const idEl = root.querySelector('[data-order-id]');
  if (idEl) {
    const copyLabel = lang === 'ar' ? 'نسخ رقم الطلب' : lang === 'en' ? 'Copy order number' : 'Copier le numéro';
    idEl.innerHTML = `<bdi dir="ltr">${esc(orderKey)}</bdi><button type="button" class="mi-copy-btn" data-copy-order aria-label="${esc(copyLabel)}"><i data-lucide="copy" aria-hidden="true"></i></button>`;
    idEl.querySelector('[data-copy-order]')?.addEventListener('click', (e) => {
      window.MicroUI?.copy?.(orderKey, e.currentTarget, () => window.UI?.toast?.(window.UI.T.copied || copyLabel));
    });
    window.UI?.refreshIcons?.();
  }

  const firstEl = root.querySelector('[data-customer-first]');
  if (firstEl) firstEl.textContent = customerName.split(/\s+/)[0] || '';

  const totalEl = root.querySelector('[data-order-total]');
  if (totalEl) totalEl.innerHTML = money(total);

  const items = Array.isArray(o.items) ? o.items : [];
  const list = root.querySelector('[data-order-items]');
  if (list) {
    const rows = items.map((i) => {
      const productKey = i.product_key || i.productId || '';
      const p = window.getProduct?.(productKey);
      const name = i.product_name || p?.locale?.[lang]?.name || productKey;
      const unit = Number(i.unit_price ?? i.unitPrice ?? 0);
      return `<div><span>${esc(name)}</span><strong>${money(unit)}</strong></div>`;
    });

    if (discount > 0) {
      rows.push(`<div><span>${esc(T.discount)}</span><strong>−${money(discount)}</strong></div>`);
    }
    rows.push(`<div><span>${esc(T.delivery)}</span><strong>${delivery > 0 ? money(delivery) : esc(T.free)}</strong></div>`);
    list.innerHTML = rows.join('');
  }

  const cityEl = root.querySelector('[data-order-city]');
  if (cityEl) cityEl.textContent = cityValue;

  const waEl = root.querySelector('[data-order-wa]');
  if (waEl) {
    waEl.href = `https://wa.me/${window.SITE_CONFIG.whatsapp}?text=${encodeURIComponent(T.waText(orderKey))}`;
  }
})();
