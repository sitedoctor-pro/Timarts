(() => {
  'use strict';

  const KEY = 'timarts_cart_v1';
  const LEGACY_KEY = 'atelier_nasma_cart_v1';

  const key = (item) => String(item?.productId || item || '');

  // Original paintings are unique works: quantity is always fixed at 1, no size or frame options.
  const normalize = (item) => ({
    productId: String(item?.productId || item || '').trim(),
    qty: 1
  });

  function read() {
    try {
      let raw = localStorage.getItem(KEY);
      if (!raw && localStorage.getItem(LEGACY_KEY)) {
        raw = localStorage.getItem(LEGACY_KEY);
        localStorage.removeItem(LEGACY_KEY);
      }
      const parsed = JSON.parse(raw || '[]');
      if (!Array.isArray(parsed)) return [];
      const seen = new Set();
      const cleaned = [];
      for (const entry of parsed) {
        const n = normalize(entry);
        if (!n.productId || seen.has(n.productId)) continue;
        seen.add(n.productId);
        cleaned.push(n);
      }
      return cleaned;
    } catch {
      return [];
    }
  }

  function save(items) {
    const seen = new Set();
    const cleaned = [];
    for (const entry of items || []) {
      const n = normalize(entry);
      if (!n.productId || seen.has(n.productId)) continue;
      seen.add(n.productId);
      cleaned.push(n);
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(cleaned));
    } catch {}
    document.dispatchEvent(new CustomEvent('cart:change', { detail: cleaned }));
    return cleaned;
  }

  const product = (id) => window.getProduct?.(id);
  const has = (productId) => read().some((x) => key(x) === String(productId));

  function add(item) {
    const n = normalize(item);
    if (!n.productId) return read();
    const items = read();
    if (!items.some((x) => key(x) === n.productId)) {
      items.push(n);
      save(items);
      window.trackEvent?.('add_to_cart', { product_id: n.productId, quantity: 1 });
    }
    return items;
  }

  function remove(k) {
    const id = String(k || '');
    const items = read();
    const before = items.find((i) => key(i) === id);
    const next = items.filter((i) => key(i) !== id);
    save(next);
    if (before) window.trackEvent?.('remove_from_cart', { product_id: before.productId });
    return next;
  }

  function update(k, qty) {
    if (Number(qty) <= 0) return remove(k);
    return read();
  }

  const clear = () => save([]);
  const count = () => read().length;
  const linePrice = (i) => {
    const p = product(i?.productId || i);
    return p ? Number(p.basePrice || 0) : 0;
  };
  const subtotal = () => read().reduce((sum, i) => sum + linePrice(i), 0);

  window.Cart = { read, save, add, has, update, remove, clear, count, key, linePrice, subtotal };
})();
