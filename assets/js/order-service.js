(() => {
  'use strict';

  const LAST = 'timarts_last_order_v1';
  const LEGACY_LAST = 'mbart_last_order_v1';

  const normPhone = (v) => {
    const s = String(v || '').replace(/[\s.()-]/g, '');
    if (/^0[67]\d{8}$/.test(s)) return '+212' + s.slice(1);
    if (/^212[67]\d{8}$/.test(s)) return '+' + s;
    if (/^\+212[67]\d{8}$/.test(s)) return s;
    return s;
  };

  const validPhone = (v) => /^\+212[67]\d{8}$/.test(normPhone(v));

  function itemPayload(i) {
    const id = i?.productId || i;
    const p = window.getProduct?.(id);
    const lang = document.documentElement.lang || 'fr';
    return {
      product_key: id,
      quantity: 1,
      client_unit_price: window.Cart?.linePrice ? window.Cart.linePrice(i) : Number(p?.basePrice || 0),
      name: p?.locale?.[lang]?.name || id,
      options: {}
    };
  }

  async function submit({ customer, items, promo = '' }) {
    if (!items?.length) throw new Error('empty_cart');
    if (!window.MBBackend?.ready?.()) throw new Error('SUPABASE_NOT_CONFIGURED');

    const order = await window.MBBackend.submitOrder({
      p_customer_name: customer.name,
      p_phone: normPhone(customer.phone),
      p_email: customer.email || null,
      p_city: customer.city,
      p_address: customer.address || null,
      p_district: customer.district || null,
      p_note: customer.note || null,
      p_language: document.documentElement.lang || 'fr',
      p_coupon_code: promo || null,
      p_items: items.map(itemPayload),
      p_visitor_id: window.MBBackend.visitor(),
      p_session_id: window.MBBackend.session()
    });

    try {
      localStorage.setItem(LAST, JSON.stringify(order));
    } catch {}

    window.trackEvent?.('purchase', {
      order_id: order.order_number || order.id,
      value: Number(order.total_amount || 0),
      currency: 'MAD'
    });

    return order;
  }

  const last = () => {
    try {
      const raw = localStorage.getItem(LAST) || localStorage.getItem(LEGACY_LAST);
      const order = JSON.parse(raw || 'null');
      return order?.offline ? null : order;
    } catch {
      return null;
    }
  };

  window.OrderService = { submit, last, normPhone, validPhone, itemPayload };
})();
