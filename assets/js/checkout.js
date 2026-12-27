(() => {
  'use strict';

  const form = document.querySelector('[data-checkout-form]');
  if (!form) return;

  const lang = document.documentElement.lang || 'fr';
  const DRAFT_KEY = 'timarts_checkout_draft_v1';
  const OTHER_CITY_VALUE = '__other__';

  const T = {
    fr: {
      empty: 'Votre panier est vide. Sélectionnez une œuvre avant de commander.',
      browse: 'Voir les œuvres',
      sub: 'Sous-total',
      delivery: 'Livraison',
      discount: 'Remise',
      total: 'Total à payer à la livraison',
      free: 'Offerte',
      otherCity: 'Autre ville',
      noCityMatch: 'Aucune ville trouvée · choisissez « Autre ville »',
      nameRequired: 'Indiquez votre nom complet (au moins 2 caractères).',
      phoneRequired: 'Indiquez votre numéro de téléphone.',
      phoneInvalid: 'Numéro marocain invalide (accepte 06, 07 ou +212).',
      cityRequired: 'Choisissez votre ville de livraison.',
      cityOtherRequired: 'Indiquez le nom de votre ville.',
      addressRequired: 'Indiquez votre adresse de livraison (au moins 5 caractères).',
      emailInvalid: 'Adresse e-mail invalide.',
      consentRequired: 'Veuillez confirmer que vos coordonnées sont exactes.',
      placing: 'Enregistrement de la commande…',
      stockError: 'Une des œuvres sélectionnées vient d’être vendue et n’est plus disponible.',
      unavailableError: 'Une œuvre de votre panier n’est plus disponible.',
      serverError: 'Impossible d’enregistrer la commande pour le moment. Vos informations sont conservées, vous pouvez réessayer.',
      loadingSummary: 'Chargement du récapitulatif…'
    },
    ar: {
      empty: 'سلة التسوق فارغة. اختر لوحة قبل تأكيد الطلب.',
      browse: 'تصفح الأعمال',
      sub: 'المجموع الفرعي',
      delivery: 'التوصيل',
      discount: 'التخفيض',
      total: 'الإجمالي عند الاستلام',
      free: 'مجاني',
      otherCity: 'مدينة أخرى',
      noCityMatch: 'لم نجد هذه المدينة · اختر «مدينة أخرى»',
      nameRequired: 'أدخل اسمك الكامل (حرفان على الأقل).',
      phoneRequired: 'أدخل رقم هاتفك.',
      phoneInvalid: 'رقم الهاتف المغربي غير صحيح (يقبل 06 أو 07 أو +212).',
      cityRequired: 'اختر مدينة التوصيل.',
      cityOtherRequired: 'اكتب اسم مدينتك.',
      addressRequired: 'أدخل عنوان التوصيل (5 أحرف على الأقل).',
      emailInvalid: 'البريد الإلكتروني غير صحيح.',
      consentRequired: 'يرجى تأكيد صحة بياناتك.',
      placing: 'جارٍ تسجيل الطلب…',
      stockError: 'أحد الأعمال المختارة تم بيعه للتو ولم يعد متاحاً.',
      unavailableError: 'أحد الأعمال في سلتك لم يعد متاحاً.',
      serverError: 'تعذر تسجيل الطلب حالياً. بياناتك محفوظة كما هي، يمكنك المحاولة من جديد.',
      loadingSummary: 'جارٍ تحميل ملخص الطلب…'
    },
    en: {
      empty: 'Your cart is empty. Select a painting before ordering.',
      browse: 'Browse works',
      sub: 'Subtotal',
      delivery: 'Delivery',
      discount: 'Discount',
      total: 'Total payable on delivery',
      free: 'Free',
      otherCity: 'Other city',
      noCityMatch: 'No city matched · choose "Other city"',
      nameRequired: 'Enter your full name (at least 2 characters).',
      phoneRequired: 'Enter your phone number.',
      phoneInvalid: 'Enter a valid Moroccan number (06, 07 or +212).',
      cityRequired: 'Select your delivery city.',
      cityOtherRequired: 'Enter your city name.',
      addressRequired: 'Enter your delivery address (at least 5 characters).',
      emailInvalid: 'Enter a valid email address.',
      consentRequired: 'Please confirm your details are accurate.',
      placing: 'Submitting your order…',
      stockError: 'One of the selected paintings was just sold and is no longer available.',
      unavailableError: 'A painting in your cart is no longer available.',
      serverError: 'Could not submit your order right now. Everything you typed is kept so you can try again.',
      loadingSummary: 'Loading summary…'
    }
  }[lang];

  const esc = (v) => window.UI?.esc ? window.UI.esc(v) : String(v ?? '');
  const money = (v) => window.UI?.moneyHtml ? window.UI.moneyHtml(v) : `<bdi dir="ltr">${Math.round(Number(v || 0))} MAD</bdi>`;
  const shopHref = window.sitePath(lang === 'fr' ? '/boutique.html' : lang === 'ar' ? '/ar/boutique.html' : '/en/shop.html');

  const promo =
    sessionStorage.getItem('timarts_promo') ||
    sessionStorage.getItem('mbart_promo') ||
    sessionStorage.getItem('atelier_nasma_promo') ||
    '';

  const DEFAULT_CITIES_AR = {
    Casablanca: 'الدار البيضاء', Rabat: 'الرباط', 'Salé': 'سلا', 'El Jadida': 'الجديدة',
    Essaouira: 'الصويرة', Marrakech: 'مراكش', 'Fès': 'فاس', Tanger: 'طنجة',
    Agadir: 'أكادير', 'Meknès': 'مكناس', 'Kénitra': 'القنيطرة', 'Tétouan': 'تطوان',
    Oujda: 'وجدة', Mohammedia: 'المحمدية', 'Béni Mellal': 'بني ملال', Safi: 'آسفي',
    Nador: 'الناظور', Khouribga: 'خريبكة', Settat: 'سطات', Ifrane: 'إفران'
  };
  const citiesAr = { ...DEFAULT_CITIES_AR, ...(window.SITE_CONFIG?.citiesAr || {}) };
  const cities = (Array.isArray(window.SITE_CONFIG?.cities) ? window.SITE_CONFIG.cities : []).map((latin) => ({
    value: latin,
    latin,
    ar: citiesAr[latin] || latin,
    label: lang === 'ar' ? (citiesAr[latin] || latin) : latin
  }));

  const summaryBox = document.querySelector('[data-checkout-summary]');
  const summaryCard = document.querySelector('[data-checkout-summary-card]');
  const mobileTotalEl = document.querySelector('[data-mobile-total]');
  const mobileToggleBtn = document.querySelector('[data-toggle-summary]');
  const serverStatusEl = document.querySelector('[data-checkout-status]');
  const errorSummaryEl = document.querySelector('[data-error-summary]');
  const errorSummaryListEl = document.querySelector('[data-error-summary-list]');
  const submitBtn = form.querySelector('[data-checkout-submit]');
  const submitLabelEl = form.querySelector('[data-submit-label]');
  const cityInput = form.querySelector('#co-city-input');
  const cityHidden = form.querySelector('#co-city-value');
  const cityList = form.querySelector('[data-city-list]');
  const cityOtherWrap = form.querySelector('[data-city-other-wrap]');
  const cityOtherInput = form.querySelector('#co-city-other');
  const optionalDetails = form.querySelector('[data-optional-details]');

  let isSubmitting = false;
  let activeCityIdx = -1;
  const touchedWithError = new Set();

  // Mobile sticky summary toggle
  mobileToggleBtn?.addEventListener('click', () => {
    const expanded = mobileToggleBtn.getAttribute('aria-expanded') === 'true';
    mobileToggleBtn.setAttribute('aria-expanded', String(!expanded));
    summaryCard?.classList.toggle('is-open-mobile', !expanded);
    if (!expanded) {
      summaryCard?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  // Searchable city combobox (matches Latin and Arabic city names)
  function getCityMatches(query) {
    const q = String(query || '').trim().toLowerCase();
    const list = q
      ? cities.filter(
          (c) =>
            c.latin.toLowerCase().includes(q) ||
            c.ar.toLowerCase().includes(q) ||
            c.label.toLowerCase().includes(q)
        )
      : cities;
    return [...list, { value: OTHER_CITY_VALUE, label: T.otherCity }];
  }

  function renderCityOptions(query = '') {
    if (!cityList) return;
    const matches = getCityMatches(query);
    activeCityIdx = -1;
    cityList.innerHTML = matches
      .map((item, idx) => {
        const val = item.value;
        const label = item.label;
        const isOther = val === OTHER_CITY_VALUE;
        return `<li role="option" id="city-opt-${idx}" data-city-opt="${esc(val)}" class="${isOther ? 'city-opt-other' : ''}" aria-selected="${cityHidden.value === val ? 'true' : 'false'}">${esc(label)}</li>`;
      })
      .join('');
    if (matches.length === 1 && query.trim()) {
      cityList.insertAdjacentHTML('afterbegin', `<li class="city-opt-empty" aria-disabled="true">${esc(T.noCityMatch)}</li>`);
    }
    cityList.querySelectorAll('[data-city-opt]').forEach((li) => {
      li.addEventListener('mousedown', (e) => {
        e.preventDefault();
        selectCity(li.dataset.cityOpt);
      });
    });
  }

  function findCity(val) {
    const q = String(val || '').trim().toLowerCase();
    return cities.find((c) => c.latin.toLowerCase() === q || c.ar.toLowerCase() === q || c.label.toLowerCase() === q);
  }

  function openCityList() {
    if (!cityList) return;
    renderCityOptions(cityInput.value === T.otherCity ? '' : cityInput.value);
    cityList.hidden = false;
    cityInput.setAttribute('aria-expanded', 'true');
  }

  function closeCityList() {
    if (!cityList) return;
    cityList.hidden = true;
    cityInput.setAttribute('aria-expanded', 'false');
    activeCityIdx = -1;
  }

  function selectCity(val) {
    if (val === OTHER_CITY_VALUE) {
      cityHidden.value = OTHER_CITY_VALUE;
      cityInput.value = T.otherCity;
      if (cityOtherWrap) cityOtherWrap.hidden = false;
      cityOtherInput?.setAttribute('required', '');
      closeCityList();
      validateField('city');
      saveDraft();
      cityOtherInput?.focus();
    } else {
      const matched = findCity(val);
      cityHidden.value = matched ? matched.value : val;
      cityInput.value = matched ? matched.label : val;
      if (cityOtherWrap) cityOtherWrap.hidden = true;
      cityOtherInput?.removeAttribute('required');
      if (cityOtherInput) cityOtherInput.value = '';
      clearFieldState('city_other');
      closeCityList();
      validateField('city');
      saveDraft();
    }
    updateSteps();
  }

  cityInput?.addEventListener('focus', openCityList);
  cityInput?.addEventListener('input', () => {
    const val = cityInput.value.trim();
    const exact = findCity(val);
    if (exact) {
      cityHidden.value = exact.value;
      if (cityOtherWrap) cityOtherWrap.hidden = true;
      cityOtherInput?.removeAttribute('required');
    } else if (val.toLowerCase() === T.otherCity.toLowerCase()) {
      cityHidden.value = OTHER_CITY_VALUE;
      if (cityOtherWrap) cityOtherWrap.hidden = false;
      cityOtherInput?.setAttribute('required', '');
    } else {
      cityHidden.value = val;
    }
    openCityList();
    if (touchedWithError.has('city')) validateField('city');
    saveDraft();
    updateSteps();
  });

  cityInput?.addEventListener('keydown', (e) => {
    const opts = [...(cityList?.querySelectorAll('[data-city-opt]') || [])];
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cityList.hidden) openCityList();
      activeCityIdx = Math.min(opts.length - 1, activeCityIdx + 1);
      opts.forEach((o, i) => o.classList.toggle('is-highlighted', i === activeCityIdx));
      opts[activeCityIdx]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeCityIdx = Math.max(0, activeCityIdx - 1);
      opts.forEach((o, i) => o.classList.toggle('is-highlighted', i === activeCityIdx));
      opts[activeCityIdx]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && !cityList.hidden && activeCityIdx >= 0) {
      e.preventDefault();
      selectCity(opts[activeCityIdx].dataset.cityOpt);
    } else if (e.key === 'Escape') {
      closeCityList();
    }
  });

  cityInput?.addEventListener('blur', () => {
    setTimeout(() => {
      closeCityList();
      if (cityInput.value.trim() || touchedWithError.has('city')) {
        validateField('city');
      }
      updateSteps();
    }, 120);
  });

  // Field validation rules
  function getFieldInput(name) {
    if (name === 'city') return cityInput;
    return form.elements[name] || null;
  }

  function getResolvedCity() {
    if (cityHidden.value === OTHER_CITY_VALUE) return cityOtherInput?.value.trim() || '';
    return (cityHidden.value || cityInput?.value || '').trim();
  }

  function checkField(name) {
    switch (name) {
      case 'name': {
        const v = form.elements.name.value.trim();
        return v.length >= 2 ? '' : T.nameRequired;
      }
      case 'phone': {
        const v = form.elements.phone.value.trim();
        if (!v) return T.phoneRequired;
        return window.OrderService.validPhone(v) ? '' : T.phoneInvalid;
      }
      case 'city': {
        const v = (cityHidden.value || cityInput.value || '').trim();
        if (!v) return T.cityRequired;
        if (v === OTHER_CITY_VALUE) return '';
        return v.length >= 2 ? '' : T.cityRequired;
      }
      case 'city_other': {
        if (cityHidden.value !== OTHER_CITY_VALUE) return '';
        const v = cityOtherInput.value.trim();
        return v.length >= 2 ? '' : T.cityOtherRequired;
      }
      case 'address': {
        const v = form.elements.address.value.trim();
        return v.length >= 5 ? '' : T.addressRequired;
      }
      case 'email': {
        const v = form.elements.email?.value.trim() || '';
        if (!v) return '';
        return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? '' : T.emailInvalid;
      }
      case 'consent': {
        return form.elements.consent.checked ? '' : T.consentRequired;
      }
      default:
        return '';
    }
  }

  function clearFieldState(name) {
    const wrap = form.querySelector(`[data-field="${name}"]`);
    const input = getFieldInput(name);
    const errBox = form.querySelector(`[data-error-for="${name}"]`);
    const iconBox = wrap?.querySelector('.field-status-icon');
    wrap?.classList.remove('is-invalid', 'is-valid');
    input?.removeAttribute('aria-invalid');
    if (errBox) errBox.innerHTML = '';
    if (iconBox) iconBox.innerHTML = '';
    touchedWithError.delete(name);
  }

  function setFieldState(name, errorMsg) {
    const wrap = form.querySelector(`[data-field="${name}"]`);
    const input = getFieldInput(name);
    const errBox = form.querySelector(`[data-error-for="${name}"]`);
    const iconBox = wrap?.querySelector('.field-status-icon');

    if (errorMsg) {
      touchedWithError.add(name);
      wrap?.classList.add('is-invalid');
      wrap?.classList.remove('is-valid');
      input?.setAttribute('aria-invalid', 'true');
      if (errBox) {
        errBox.innerHTML = `<i data-lucide="alert-circle" aria-hidden="true"></i><span>${esc(errorMsg)}</span>`;
      }
      if (iconBox) {
        iconBox.innerHTML = `<i data-lucide="alert-circle" aria-hidden="true"></i>`;
      }
    } else {
      const val = name === 'consent' ? form.elements.consent.checked : (input?.value || '').trim();
      wrap?.classList.remove('is-invalid');
      input?.setAttribute('aria-invalid', 'false');
      if (errBox) errBox.innerHTML = '';
      if (val) {
        wrap?.classList.add('is-valid');
        if (iconBox) {
          iconBox.innerHTML = `<i data-lucide="check-circle-2" aria-hidden="true"></i>`;
        }
      } else {
        wrap?.classList.remove('is-valid');
        if (iconBox) iconBox.innerHTML = '';
      }
    }
    window.UI?.refreshIcons?.();
  }

  function validateField(name) {
    const msg = checkField(name);
    setFieldState(name, msg);
    return !msg;
  }

  // Progress steps: 1 Contact -> 2 Address -> 3 Confirm
  function updateSteps() {
    const step1Done = !checkField('name') && !checkField('phone');
    const step2Done = !checkField('city') && !checkField('city_other') && !checkField('address');
    const step3Done = step1Done && step2Done && !checkField('consent');

    const states = [
      { n: 1, done: step1Done, active: !step1Done },
      { n: 2, done: step2Done, active: step1Done && !step2Done },
      { n: 3, done: step3Done, active: step1Done && step2Done && !step3Done }
    ];

    states.forEach((st) => {
      const li = form.querySelector(`[data-step="${st.n}"]`);
      const badge = form.querySelector(`[data-step-badge="${st.n}"]`);
      if (!li || !badge) return;
      li.classList.toggle('is-done', st.done);
      li.classList.toggle('is-active', st.active);
      badge.innerHTML = st.done ? `<i data-lucide="check" aria-hidden="true"></i>` : String(st.n);
    });
    window.UI?.refreshIcons?.();
  }

  // Local draft persistence
  function saveDraft() {
    try {
      const draft = {
        name: form.elements.name?.value || '',
        phone: form.elements.phone?.value || '',
        city: cityHidden?.value || '',
        city_search: cityInput?.value || '',
        city_other: cityOtherInput?.value || '',
        address: form.elements.address?.value || '',
        district: form.elements.district?.value || '',
        email: form.elements.email?.value || '',
        note: form.elements.note?.value || ''
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {}
  }

  function restoreDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return;
      if (d.name) form.elements.name.value = d.name;
      if (d.phone) form.elements.phone.value = d.phone;
      if (d.city === OTHER_CITY_VALUE) {
        cityHidden.value = OTHER_CITY_VALUE;
        cityInput.value = T.otherCity;
        if (cityOtherWrap) cityOtherWrap.hidden = false;
        cityOtherInput?.setAttribute('required', '');
        if (d.city_other) cityOtherInput.value = d.city_other;
      } else if (d.city || d.city_search) {
        const matched = findCity(d.city || d.city_search);
        cityHidden.value = matched ? matched.value : (d.city || d.city_search);
        cityInput.value = matched ? matched.label : (d.city_search || d.city);
      }
      if (d.address) form.elements.address.value = d.address;
      if (d.district) form.elements.district.value = d.district;
      if (d.email) form.elements.email.value = d.email;
      if (d.note) form.elements.note.value = d.note;
      if ((d.district || d.email || d.note) && optionalDetails) {
        optionalDetails.open = true;
      }
      ['name', 'phone', 'city', 'city_other', 'address', 'email'].forEach((f) => {
        const el = getFieldInput(f);
        if (el?.value?.trim() && !checkField(f)) {
          setFieldState(f, '');
        }
      });
    } catch {}
  }

  function clearDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {}
  }

  // Wire blur + live-after-error validation on all fields
  ['name', 'phone', 'city_other', 'address', 'email'].forEach((name) => {
    const el = getFieldInput(name);
    if (!el) return;
    el.addEventListener('blur', () => {
      if (el.value.trim() !== '' || touchedWithError.has(name)) {
        validateField(name);
      }
      updateSteps();
    });
    el.addEventListener('input', () => {
      saveDraft();
      if (touchedWithError.has(name) || el.closest('.field-wrap')?.classList.contains('is-valid')) {
        validateField(name);
      }
      updateSteps();
    });
  });

  ['district', 'note'].forEach((name) => {
    form.elements[name]?.addEventListener('input', saveDraft);
  });

  form.elements.consent?.addEventListener('change', () => {
    if (touchedWithError.has('consent') || form.elements.consent.checked) {
      validateField('consent');
    }
    updateSteps();
  });

  // Render order summary (desktop + mobile sticky bar)
  async function renderSummary() {
    if (!summaryBox) return;
    const items = window.Cart.read();

    if (!items.length) {
      summaryBox.innerHTML = `
        <div class="checkout-empty-summary">
          <p>${esc(T.empty)}</p>
          <a class="btn btn-secondary btn-sm" href="${esc(shopHref)}">${esc(T.browse)}</a>
        </div>
      `;
      if (mobileTotalEl) mobileTotalEl.innerHTML = money(0);
      if (submitBtn) submitBtn.disabled = true;
      return;
    }

    if (!window.PRODUCTS_READY) {
      summaryBox.innerHTML = `
        <div class="summary-skeleton" aria-busy="true">
          <div class="sk-summary-row"><div class="sk-line sk-summary-label"></div><div class="sk-line sk-summary-val"></div></div>
          <div class="sk-summary-row"><div class="sk-line sk-summary-label"></div><div class="sk-line sk-summary-val"></div></div>
          <div class="sk-summary-row sk-summary-total"><div class="sk-line sk-summary-label"></div><div class="sk-line sk-summary-val"></div></div>
        </div>
      `;
      return;
    }

    if (submitBtn && !isSubmitting) submitBtn.disabled = false;

    const sub = window.Cart.subtotal();
    const delivery = sub >= window.SITE_CONFIG.freeDeliveryThreshold || sub === 0 ? 0 : window.SITE_CONFIG.deliveryFee;
    let discount = 0;

    if (promo && window.MBBackend?.ready?.()) {
      try {
        const v = await window.MBBackend.validateCoupon(promo, items.map(window.OrderService.itemPayload));
        if (v?.valid) discount = Number(v.discount_amount || 0);
      } catch {}
    }

    const total = Math.max(0, sub - discount + delivery);
    if (mobileTotalEl) mobileTotalEl.innerHTML = money(total);

    const itemRows = items
      .map((i) => {
        const p = window.getProduct?.(i.productId);
        if (!p) return '';
        const loc = p.locale?.[lang] || p.locale?.fr || {};
        const meta = window.formatArtworkMeta ? window.formatArtworkMeta(p, lang) : '';
        return `
          <div class="summary-item-row">
            <span>
              ${esc(loc.name || '')}
              ${meta ? `<small>${esc(meta)}</small>` : ''}
            </span>
            <strong>${money(window.Cart.linePrice(i))}</strong>
          </div>
        `;
      })
      .join('');

    summaryBox.innerHTML = `
      ${itemRows}
      <div><span>${esc(T.sub)}</span><strong>${money(sub)}</strong></div>
      <div><span>${esc(T.delivery)}</span><strong>${delivery ? money(delivery) : esc(T.free)}</strong></div>
      ${discount ? `<div><span>${esc(T.discount)}${promo ? ' ' + esc(promo) : ''}</span><strong>−${money(discount)}</strong></div>` : ''}
      <div class="summary-total"><span>${esc(T.total)}</span><strong>${money(total)}</strong></div>
    `;
  }

  function showErrorSummary(errors) {
    if (!errorSummaryEl || !errorSummaryListEl) return;
    if (!errors.length) {
      errorSummaryEl.hidden = true;
      errorSummaryListEl.innerHTML = '';
      return;
    }
    errorSummaryListEl.innerHTML = errors
      .map((err) => `<li><a href="#${esc(err.id)}">${esc(err.message)}</a></li>`)
      .join('');
    errorSummaryEl.hidden = false;
    errorSummaryEl.focus({ preventScroll: false });
    errorSummaryEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.UI?.refreshIcons?.();
  }

  function showServerError(msg) {
    if (!serverStatusEl) return;
    if (!msg) {
      serverStatusEl.hidden = true;
      serverStatusEl.innerHTML = '';
      return;
    }
    serverStatusEl.innerHTML = `<i data-lucide="alert-circle" aria-hidden="true"></i><span>${esc(msg)}</span>`;
    serverStatusEl.hidden = false;
    serverStatusEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    window.UI?.refreshIcons?.();
  }

  function translateServerError(err) {
    const raw = String(err?.message || '').toLowerCase();
    if (raw.includes('insufficient_stock')) return T.stockError;
    if (raw.includes('product_unavailable')) return T.unavailableError;
    if (raw.includes('invalid_phone')) return T.phoneInvalid;
    return T.serverError;
  }

  // Submit handler
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    showServerError('');

    const items = window.Cart.read();
    if (!items.length) {
      showServerError(T.empty);
      return;
    }

    const fieldsToCheck = ['name', 'phone', 'city', 'city_other', 'address', 'email', 'consent'];
    const errors = [];

    for (const name of fieldsToCheck) {
      const msg = checkField(name);
      setFieldState(name, msg);
      if (msg) {
        const input = getFieldInput(name);
        if (name === 'email' && optionalDetails) optionalDetails.open = true;
        errors.push({ name, id: input?.id || 'co-name', message: msg });
      }
    }

    updateSteps();

    if (errors.length) {
      showErrorSummary(errors);
      window.MicroUI?.shake?.(submitBtn);
      return;
    }

    showErrorSummary([]);
    isSubmitting = true;
    const prevLabel = submitLabelEl?.textContent || '';
    if (window.MicroUI?.setSubmit && submitBtn) {
      window.MicroUI.setSubmit(submitBtn, 'loading', T.placing);
    } else {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add('is-loading');
      }
      if (submitLabelEl) submitLabelEl.textContent = T.placing;
    }

    try {
      const order = await window.OrderService.submit({
        customer: {
          name: form.elements.name.value.trim(),
          phone: form.elements.phone.value.trim(),
          email: form.elements.email?.value.trim() || '',
          city: getResolvedCity(),
          address: form.elements.address.value.trim(),
          district: form.elements.district?.value.trim() || '',
          note: form.elements.note?.value.trim() || ''
        },
        items,
        promo
      });

      window.Cart.clear();
      window.clearProductsCache?.();
      clearDraft();
      sessionStorage.removeItem('timarts_promo');
      sessionStorage.removeItem('mbart_promo');
      sessionStorage.removeItem('atelier_nasma_promo');

      const ref = encodeURIComponent(order.order_number || order.id);
      location.href = window.sitePath(
        lang === 'fr'
          ? `/confirmation.html?order=${ref}`
          : lang === 'ar'
          ? `/ar/confirmation.html?order=${ref}`
          : `/en/confirmation.html?order=${ref}`
      );
    } catch (ex) {
      console.error('[timarts checkout]', ex);
      isSubmitting = false;
      if (window.MicroUI?.setSubmit && submitBtn) {
        window.MicroUI.setSubmit(submitBtn, 'error');
      } else {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.classList.remove('is-loading');
        }
        if (submitLabelEl) submitLabelEl.textContent = prevLabel;
      }
      showServerError(translateServerError(ex));
    }
  });

  // Boot
  restoreDraft();
  updateSteps();
  renderSummary();
  document.addEventListener('products:loaded', renderSummary);
  document.addEventListener('cart:change', renderSummary);
  window.trackEvent?.('begin_checkout', { items: window.Cart.count(), value: window.Cart.subtotal() });
})();
