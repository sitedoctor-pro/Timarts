(() => {
  'use strict';

  const TECHNIQUE_LABELS = {
    acrylic: { fr: 'Acrylique sur toile', ar: 'أكريليك على القماش', en: 'Acrylic on canvas' },
    oil: { fr: 'Huile sur toile', ar: 'صباغة زيتية على القماش', en: 'Oil on canvas' },
    mixed: { fr: 'Technique mixte sur toile', ar: 'تقنية مختلطة على القماش', en: 'Mixed media on canvas' }
  };

  function imgUrl(v) {
    const s = String(v || '').trim();
    if (!s) return '';
    if (/^(?:javascript|vbscript|file):/i.test(s)) return '';
    if (/^https?:\/\//i.test(s) || /^data:image\/(?:png|jpeg|webp|avif|gif|svg\+xml)[;,]/i.test(s)) return s;
    if (/^data:/i.test(s)) return '';
    return window.sitePath ? window.sitePath(s) : s;
  }

  function normalizeTechniqueKey(raw) {
    const s = String(raw || '').toLowerCase();
    if (!s) return '';
    if (s.includes('mix') || s.includes('مختلط')) return 'mixed';
    if (s.includes('oil') || s.includes('huile') || s.includes('زيت')) return 'oil';
    if (s.includes('acryl') || s.includes('أكريليك')) return 'acrylic';
    return s;
  }

  function mapRow(r) {
    const secondary = (r.product_images || []).map((x) => x.image_url).filter(Boolean);
    const imgs = [r.main_image_url, ...secondary].filter(Boolean).map(imgUrl);
    const widthCm = r.width_cm != null && Number(r.width_cm) > 0 ? Number(r.width_cm) : null;
    const heightCm = r.height_cm != null && Number(r.height_cm) > 0 ? Number(r.height_cm) : null;
    const year = r.year != null && Number(r.year) > 0 ? Number(r.year) : null;
    const technique = r.technique ? String(r.technique).trim() : '';
    const stockQty = Number(r.stock_qty ?? 1);
    const rawAvail = String(r.availability || '').toLowerCase();
    const availability = ['available', 'reserved', 'sold', 'unavailable'].includes(rawAvail)
      ? rawAvail
      : (stockQty > 0 ? 'available' : 'unavailable');
    const isAvailable = availability === 'available';

    return {
      id: r.legacy_key || r.slug || r.id,
      dbId: r.id,
      dynamic: true,
      sku: r.sku || '',
      category: r.category || '',
      basePrice: Number(r.price_new || 0),
      compareAt: Number(r.price_old || 0),
      orientation: r.orientation || 'portrait',
      widthCm,
      heightCm,
      technique,
      techniqueKey: normalizeTechniqueKey(technique),
      year,
      stockQty,
      availability,
      isAvailable,
      stock: isAvailable,
      featured: !!r.featured,
      new: !!r.is_new,
      slug: {
        fr: r.slug_fr || r.slug || r.id,
        en: r.slug_en || r.slug || r.id,
        ar: r.slug_ar || r.slug || r.id
      },
      locale: {
        fr: {
          name: r.name_fr || '',
          category: r.category_fr || r.category || '',
          short: r.short_description_fr || '',
          long: r.description_fr || ''
        },
        ar: {
          name: r.name_ar || '',
          category: r.category_ar || r.category || '',
          short: r.short_description_ar || '',
          long: r.description_ar || ''
        },
        en: {
          name: r.name_en || '',
          category: r.category_en || r.category || '',
          short: r.short_description_en || '',
          long: r.description_en || ''
        }
      },
      images: imgs,
      related: Array.isArray(r.related_keys) ? r.related_keys : [],
      status: r.status
    };
  }

  const AVAILABILITY_LABELS = {
    available: { fr: 'Disponible', ar: 'متوفرة', en: 'Available' },
    reserved: { fr: 'Réservée', ar: 'محجوزة', en: 'Reserved' },
    sold: { fr: 'Vendue', ar: 'مباعة', en: 'Sold' },
    unavailable: { fr: 'Indisponible', ar: 'غير متوفرة', en: 'Unavailable' }
  };

  window.artworkAvailability = function (p) {
    if (!p) return 'unavailable';
    if (['available', 'reserved', 'sold', 'unavailable'].includes(p.availability)) return p.availability;
    return p.stock ? 'available' : 'unavailable';
  };

  window.artworkAvailabilityLabel = function (p, lang = document.documentElement.lang || 'fr') {
    const state = window.artworkAvailability(p);
    return AVAILABILITY_LABELS[state]?.[lang] || AVAILABILITY_LABELS[state]?.fr || '';
  };

  window.formatArtworkTechnique = function (p, lang = document.documentElement.lang || 'fr') {
    if (!p?.technique) return '';
    return TECHNIQUE_LABELS[p.techniqueKey]?.[lang] || p.technique;
  };

  window.formatArtworkDimensions = function (p, lang = document.documentElement.lang || 'fr') {
    if (!p?.widthCm || !p?.heightCm) return '';
    const unit = lang === 'ar' ? 'سم' : 'cm';
    return `${p.widthCm} × ${p.heightCm} ${unit}`;
  };

  window.formatArtworkMeta = function (p, lang = document.documentElement.lang || 'fr') {
    if (!p) return '';
    const parts = [];
    const dim = window.formatArtworkDimensions(p, lang);
    if (dim) parts.push(dim);
    const tech = window.formatArtworkTechnique(p, lang);
    if (tech) parts.push(tech);
    if (p.year) parts.push(String(p.year));
    return parts.join(' · ');
  };

  window.artworkTransitionName = function (p) {
    const raw = String(p?.dbId || p?.id || '').replace(/[^a-zA-Z0-9]+/g, '');
    return raw ? `artwork-${raw}` : '';
  };

  window.productUrl = function (p, lang = document.documentElement.lang || 'fr') {
    const base = lang === 'fr' ? '/product.html' : lang === 'ar' ? '/ar/product.html' : '/en/product.html';
    return window.sitePath(`${base}?id=${encodeURIComponent(p.dbId || p.id)}`);
  };

  const CACHE_KEY = 'timarts_products_cache_v1';
  const CACHE_TTL_MS = 5 * 60 * 1000;

  function readCache() {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.rows)) return null;
      if (Date.now() - Number(parsed.ts || 0) > CACHE_TTL_MS) return null;
      return parsed.rows;
    } catch {
      return null;
    }
  }

  function writeCache(rows) {
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), rows }));
    } catch {}
  }

  function clearCache() {
    try {
      sessionStorage.removeItem(CACHE_KEY);
    } catch {}
  }

  function publish(rows, error = null, fromCache = false) {
    window.PRODUCTS = (rows || []).map(mapRow);
    window.PRODUCTS_READY = true;
    window.PRODUCTS_ERROR = error;
    window.getProduct = (id) => window.PRODUCTS.find((p) => p.id === id || p.dbId === id);
    window.getProductBySlug = (slug, lang = 'fr') =>
      window.PRODUCTS.find((p) => p.slug?.[lang] === slug || p.id === slug);
    document.dispatchEvent(
      new CustomEvent('products:loaded', {
        detail: { count: window.PRODUCTS.length, error, fromCache }
      })
    );
    return window.PRODUCTS;
  }

  async function sync({ bypassCache = false } = {}) {
    window.PRODUCTS_ERROR = null;
    if (!window.MBBackend?.ready?.()) {
      return publish([], null);
    }

    // Stale-while-revalidate: hydrate immediately from session cache when available
    let hydratedFromCache = false;
    if (!bypassCache) {
      const cached = readCache();
      if (cached) {
        publish(cached, null, true);
        hydratedFromCache = true;
      }
    } else {
      window.PRODUCTS_READY = false;
      clearCache();
    }

    try {
      const rows = await window.MBBackend.fetchProducts();
      const safeRows = Array.isArray(rows) ? rows : [];
      writeCache(safeRows);
      return publish(safeRows, null, false);
    } catch (e) {
      console.warn('[timarts products] Supabase:', e.message);
      if (hydratedFromCache) return window.PRODUCTS;
      return publish([], e, false);
    }
  }

  window.reloadProducts = function () {
    window.PRODUCTS_PROMISE = sync({ bypassCache: true });
    return window.PRODUCTS_PROMISE;
  };
  window.clearProductsCache = clearCache;

  window.PRODUCTS_READY = false;
  window.PRODUCTS_ERROR = null;

  // Hydrate synchronously from cache if fresh so skeletons don't flash on fast navigations
  const initialCache = readCache();
  if (initialCache) {
    window.PRODUCTS = initialCache.map(mapRow);
    window.PRODUCTS_READY = true;
    window.getProduct = (id) => window.PRODUCTS.find((p) => p.id === id || p.dbId === id);
    window.getProductBySlug = (slug, lang = 'fr') =>
      window.PRODUCTS.find((p) => p.slug?.[lang] === slug || p.id === slug);
  }

  if (document.readyState === 'loading') {
    window.PRODUCTS_PROMISE = new Promise((resolve) => {
      document.addEventListener(
        'DOMContentLoaded',
        () => {
          sync().then(resolve);
        },
        { once: true }
      );
    });
  } else {
    window.PRODUCTS_PROMISE = sync();
  }
})();
