(() => {
  'use strict';

  const host = document.querySelector('[data-home-reviews]');
  const triggers = document.querySelectorAll('[data-review-open]');
  if (!host && !triggers.length) return;

  const lang = document.documentElement.lang || 'fr';
  const T = {
    fr: {
      eyebrow: 'Retours',
      title: 'Avis de collectionneurs',
      lead: 'Publiés après vérification. Vous pouvez partager votre retour après réception.',
      add: 'Laisser un avis',
      name: 'Votre nom',
      review: 'Votre avis',
      rating: 'Votre note',
      send: 'Envoyer l’avis',
      sending: 'Envoi…',
      success: 'Merci. Votre avis a été envoyé et apparaîtra après vérification.',
      error: 'Veuillez renseigner tous les champs et choisir une note.',
      networkError: 'Envoi impossible pour le moment. Réessayez plus tard.',
      close: 'Fermer',
      published: 'avis publiés'
    },
    ar: {
      eyebrow: 'آراء المقتنين',
      title: 'شهادات المقتنين',
      lead: 'تُنشر الآراء بعد مراجعتها، ويمكنك مشاركة تجربتك بعد استلام عملك.',
      add: 'شارك رأيك',
      name: 'الاسم',
      review: 'رأيك',
      rating: 'تقييمك',
      send: 'إرسال الرأي',
      sending: 'جارٍ الإرسال…',
      success: 'شكراً لك. تم إرسال رأيك وسيظهر بعد المراجعة.',
      error: 'يرجى ملء جميع الحقول واختيار تقييم.',
      networkError: 'تعذر إرسال رأيك حالياً. حاول لاحقاً.',
      close: 'إغلاق',
      published: 'آراء منشورة'
    },
    en: {
      eyebrow: 'Feedback',
      title: 'Collector notes',
      lead: 'Published after review. You can share your note after receiving a painting.',
      add: 'Write a review',
      name: 'Your name',
      review: 'Your review',
      rating: 'Your rating',
      send: 'Send review',
      sending: 'Sending…',
      success: 'Thank you. Your review was submitted and will appear after moderation.',
      error: 'Please fill in all fields and choose a rating.',
      networkError: 'Could not submit your review right now. Please try again later.',
      close: 'Close',
      published: 'published reviews'
    }
  }[lang];

  if (!T) return;

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let dialog = null;

  function ensureDialog() {
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.className = 'review-dialog';
    dialog.innerHTML = `
      <div class="review-dialog-card">
        <div class="review-dialog-head">
          <div>
            <h2>${esc(T.add)}</h2>
          </div>
          <button type="button" class="icon-btn review-dialog-close" aria-label="${esc(T.close)}" data-review-close>
            <i data-lucide="x" aria-hidden="true"></i>
          </button>
        </div>
        <form class="review-form" data-review-form novalidate>
          <label>${esc(T.name)}
            <input name="customer_name" maxlength="80" autocomplete="name" required>
          </label>
          <label>${esc(T.rating)}
            <input type="hidden" name="rating" value="0">
            <span class="review-stars-input" role="group" aria-label="${esc(T.rating)}">
              ${[1, 2, 3, 4, 5]
                .map(
                  (n) =>
                    `<button type="button" data-star="${n}" aria-label="${n}/5" aria-pressed="false"><i data-lucide="star" aria-hidden="true"></i></button>`
                )
                .join('')}
            </span>
          </label>
          <label>${esc(T.review)}
            <textarea name="review_text" rows="5" maxlength="1200" required></textarea>
          </label>
          <label class="hp" aria-hidden="true">Website
            <input name="website" tabindex="-1" autocomplete="off">
          </label>
          <button class="btn btn-primary" type="submit">${esc(T.send)}</button>
          <p class="review-form-status" aria-live="polite"></p>
        </form>
      </div>
    `;
    document.body.append(dialog);
    window.UI?.refreshIcons?.();

    const close = () => {
      if (window.MicroUI?.closeDialog) window.MicroUI.closeDialog(dialog);
      else if (dialog.close) dialog.close();
      else dialog.removeAttribute('open');
    };
    dialog.querySelector('[data-review-close]')?.addEventListener('click', close);
    dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      close();
    });
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) close();
    });

    const form = dialog.querySelector('[data-review-form]');
    const stars = [...dialog.querySelectorAll('[data-star]')];
    const ratingInput = form.elements.rating;

    stars.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.dataset.star);
        ratingInput.value = String(val);
        stars.forEach((s) => {
          const on = Number(s.dataset.star) <= val;
          s.classList.toggle('active', on);
          s.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const status = form.querySelector('.review-form-status');
      const btn = form.querySelector('[type="submit"]');
      if (form.elements.website.value) return;

      const submittedRating = Number(ratingInput.value);
      const nameVal = form.elements.customer_name.value.trim();
      const textVal = form.elements.review_text.value.trim();

      if (nameVal.length < 2 || textVal.length < 3 || submittedRating < 1 || submittedRating > 5) {
        status.className = 'review-form-status error';
        status.textContent = T.error;
        window.MicroUI?.shake?.(btn);
        return;
      }

      window.MicroUI?.setSubmit?.(btn, 'loading', T.sending);

      try {
        if (!window.MBBackend?.ready?.()) throw new Error('SUPABASE_NOT_CONFIGURED');
        await window.MBBackend.submitReview({
          p_customer_name: nameVal,
          p_rating: submittedRating,
          p_review_text: textVal,
          p_language: lang,
          p_product_key: null,
          p_visitor_id: window.MBBackend.visitor(),
          p_session_id: window.MBBackend.session()
        });
        window.trackEvent?.('review_submit', { rating: submittedRating });
        status.className = 'review-form-status ok';
        status.textContent = T.success;
        window.MicroUI?.setSubmit?.(btn, 'success', T.send);
        setTimeout(() => window.MicroUI?.setSubmit?.(btn, 'idle'), 1600);
        form.reset();
        ratingInput.value = '0';
        stars.forEach((s) => {
          s.classList.remove('active');
          s.setAttribute('aria-pressed', 'false');
        });
      } catch (err) {
        status.className = 'review-form-status error';
        status.textContent = T.networkError;
        window.MicroUI?.setSubmit?.(btn, 'error');
        console.warn('[timarts reviews]', err.message);
      }
    });

    return dialog;
  }

  function openDialog(e) {
    const d = ensureDialog();
    if (window.MicroUI?.openDialog) window.MicroUI.openDialog(d, e?.currentTarget);
    else if (d.showModal) d.showModal();
    else d.setAttribute('open', '');
  }

  triggers.forEach((btn) => btn.addEventListener('click', openDialog));

  function reviewCard(r) {
    const d = new Date(r.created_at);
    const date = isNaN(d)
      ? ''
      : new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : lang === 'fr' ? 'fr-MA' : 'en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        }).format(d);
    const rating = Math.max(1, Math.min(5, Number(r.rating) || 0));
    const initial = esc((r.customer_name || '?').trim().charAt(0).toUpperCase());
    const starsHtml = Array.from({ length: 5 }, (_, i) =>
      `<i data-lucide="star" class="${i < rating ? 'star-filled' : 'star-empty'}" aria-hidden="true"></i>`
    ).join('');

    return `
      <article class="live-review-card">
        <div class="live-review-head">
          <div class="live-review-person">
            <span class="live-review-avatar" aria-hidden="true">${initial}</span>
            <span class="live-review-meta">
              <strong>${esc(r.customer_name)}</strong>
              ${date ? `<small>${esc(date)}</small>` : ''}
            </span>
          </div>
        </div>
        <div class="live-review-stars" aria-label="${rating}/5">${starsHtml}</div>
        <p>${esc(r.review_text)}</p>
      </article>
    `;
  }

  async function loadApprovedReviews() {
    if (!host) return;
    // Stay hidden until real approved reviews are returned from Supabase.
    host.hidden = true;
    if (!window.MBBackend?.ready?.()) return;

    try {
      const data = await window.MBBackend.fetchReviews(lang, 12, 0);
      const rows = Array.isArray(data?.rows) ? data.rows : [];
      if (!rows.length) {
        host.hidden = true;
        host.innerHTML = '';
        return;
      }

      const total = Number(data?.total || rows.length);
      host.innerHTML = `
        <div class="container">
          <div class="section-head">
            <div>
              <h2>${esc(T.title)}</h2>
            </div>
            <p>${esc(T.lead)}</p>
          </div>
          <div class="reviews-toolbar">
            <div class="reviews-summary">
              <strong data-review-count>${total}</strong>
              <small>${esc(T.published)}</small>
            </div>
            <button type="button" class="btn btn-light" data-review-open>${esc(T.add)}</button>
          </div>
          <div class="reviews-live-grid" data-reviews-grid>
            ${rows.map(reviewCard).join('')}
          </div>
        </div>
      `;
      host.hidden = false;
      host.querySelector('[data-review-open]')?.addEventListener('click', openDialog);
      window.UI?.refreshIcons?.();
    } catch (e) {
      console.warn('[timarts reviews]', e.message);
      host.hidden = true;
    }
  }

  loadApprovedReviews();
})();
