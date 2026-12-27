(() => {
  'use strict';

  const page = document.body?.dataset?.page || '';
  // Never run editorial scroll choreography on transactional pages
  if (['cart', 'checkout', 'confirmation'].includes(page)) return;

  // Mobile sticky CTA after hero leaves viewport (home page only, works even without GSAP)
  function initMobileStickyCta() {
    const hero = document.querySelector('[data-hero-section]');
    const sticky = document.querySelector('[data-mobile-sticky-cta]');
    if (!hero || !sticky || typeof IntersectionObserver === 'undefined') return;
    const link = sticky.querySelector('a');

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const show = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
        sticky.classList.toggle('is-visible', show);
        sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
        if (link) link.setAttribute('tabindex', show ? '0' : '-1');
      },
      { threshold: 0 }
    );

    observer.observe(hero);
  }

  initMobileStickyCta();

  // Fail-safe: respect prefers-reduced-motion and stay visible if GSAP fails to load
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || !window.gsap || !window.ScrollTrigger) return;

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  // 1. Hero load choreography (600ms, power3.out, total < 1.2s; animates wrapper so RTL img mirror stays intact)
  function initHeroEntrance() {
    const hero = document.querySelector('[data-hero-section]');
    if (!hero) return;

    const bgWrap = hero.querySelector('[data-hero-bg]');
    const lines = hero.querySelectorAll('.hero-line');
    const lead = hero.querySelector('.hero-lead');
    const actions = hero.querySelector('.hero-actions');

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    if (bgWrap) {
      tl.fromTo(
        bgWrap,
        { scale: 1.06 },
        { scale: 1, duration: 1.05, ease: 'power3.out', clearProps: 'transform' },
        0
      );
    }

    if (lines.length) {
      tl.from(
        lines,
        { yPercent: 22, opacity: 0, duration: 0.55, stagger: 0.08, clearProps: 'transform,opacity,willChange' },
        0
      );
    }

    if (lead) {
      tl.from(
        lead,
        { y: 14, opacity: 0, duration: 0.55, clearProps: 'transform,opacity,willChange' },
        0.18
      );
    }

    if (actions) {
      tl.from(
        actions,
        { y: 12, opacity: 0, duration: 0.55, clearProps: 'transform,opacity,willChange' },
        0.3
      );
    }

    const reassurance = hero.querySelector('.hero-reassurance');
    if (reassurance) {
      tl.from(
        reassurance,
        { opacity: 0, duration: 0.45, clearProps: 'opacity,willChange' },
        0.4
      );
    }
  }

  // 2. Gentle desktop-only parallax on the hero picture container (no pinning, no scroll-jacking)
  function initHeroParallax(isDesktop) {
    if (!isDesktop) return null;
    const hero = document.querySelector('[data-hero-section]');
    const picture = hero?.querySelector('.hero-bg-picture');
    if (!hero || !picture) return null;

    return gsap.fromTo(
      picture,
      { yPercent: 0 },
      {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          invalidateOnRefresh: true
        }
      }
    );
  }

  // 3. Trust strip: 80ms stagger rise + fade + one-time SVG stroke draw per icon
  function initTrustStrip() {
    const strip = document.querySelector('[data-trust-strip]');
    if (!strip) return;

    // Ensure Lucide has rendered SVGs before reading stroke lengths
    if (window.UI?.refreshIcons) window.UI.refreshIcons();

    const items = [...strip.querySelectorAll('.trust-item')];
    if (!items.length) return;

    const iconGroups = items.map((item) => {
      const shapes = [...item.querySelectorAll('.trust-icon svg path, .trust-icon svg circle, .trust-icon svg rect, .trust-icon svg line, .trust-icon svg polyline, .trust-icon svg polygon')];
      const prepared = [];
      shapes.forEach((shape) => {
        try {
          const length = typeof shape.getTotalLength === 'function' ? shape.getTotalLength() : 0;
          if (length > 0 && Number.isFinite(length)) {
            shape.style.strokeDasharray = `${length}`;
            shape.style.strokeDashoffset = `${length}`;
            prepared.push(shape);
          }
        } catch {
          // Ignore non-measurable SVG nodes
        }
      });
      return prepared;
    });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: strip,
        start: 'top 90%',
        once: true
      }
    });

    tl.from(
      items,
      {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      },
      0
    );

    iconGroups.forEach((shapes, idx) => {
      if (!shapes.length) return;
      tl.to(
        shapes,
        {
          strokeDashoffset: 0,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'strokeDasharray,strokeDashoffset'
        },
        0.08 * idx + 0.1
      );
    });
  }

  // 4. Product cards stagger reveal (works with async Supabase load)
  function animateProductCards(isDesktop) {
    const grids = document.querySelectorAll('[data-product-showcase], [data-shop-grid]');
    grids.forEach((grid) => {
      const cards = [...grid.querySelectorAll('.product-card:not([data-motion-done])')].slice(0, 12);
      if (!cards.length) return;
      cards.forEach((card) => {
        card.dataset.motionDone = '1';
      });
      gsap.from(cards, {
        opacity: 0,
        y: isDesktop ? 20 : 14,
        duration: 0.55,
        stagger: isDesktop ? 0.07 : 0.05,
        ease: 'power3.out',
        clearProps: 'transform,opacity,willChange',
        scrollTrigger: {
          trigger: grid,
          start: 'top 88%',
          once: true
        }
      });
    });
  }

  // 5. Consistent scroll reveal for page sections
  function initSectionReveals(isDesktop) {
    const yOffset = isDesktop ? 20 : 14;

    document.querySelectorAll('.section-head').forEach((head) => {
      gsap.from(head, {
        opacity: 0,
        y: yOffset,
        duration: 0.55,
        ease: 'power3.out',
        clearProps: 'transform,opacity,willChange',
        scrollTrigger: {
          trigger: head,
          start: 'top 99%',
          once: true
        }
      });
    });

    const groupSelectors = [
      '.artist-home-grid',
      '.about-bio-layout',
      '.policy-grid',
      '.newsletter',
      '.faq'
    ];

    groupSelectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((container) => {
        const items = [...container.children].filter((el) => el.offsetParent !== null).slice(0, 8);
        if (!items.length) return;
        gsap.from(items, {
          opacity: 0,
          y: yOffset,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity,willChange',
          scrollTrigger: {
            trigger: container,
            start: 'top 88%',
            once: true
          }
        });
      });
    });
  }

  let heroEntered = false;
  let trustInitialized = false;

  const mm = gsap.matchMedia();

  mm.add(
    {
      isDesktop: '(prefers-reduced-motion: no-preference) and (min-width: 1024px)',
      isMobile: '(prefers-reduced-motion: no-preference) and (max-width: 1023px)'
    },
    (context) => {
      const { isDesktop } = context.conditions;

      if (!heroEntered) {
        heroEntered = true;
        initHeroEntrance();
      }
      const parallaxTween = initHeroParallax(isDesktop);
      if (!trustInitialized) {
        trustInitialized = true;
        initTrustStrip();
      }
      initSectionReveals(isDesktop);

      if (window.PRODUCTS_READY) animateProductCards(isDesktop);

      const onProductsLoaded = () => {
        requestAnimationFrame(() => {
          animateProductCards(isDesktop);
          ScrollTrigger.refresh();
        });
      };

      document.addEventListener('products:loaded', onProductsLoaded);

      return () => {
        document.removeEventListener('products:loaded', onProductsLoaded);
        if (parallaxTween) {
          parallaxTween.scrollTrigger?.kill();
          parallaxTween.kill();
        }
      };
    }
  );
})();
