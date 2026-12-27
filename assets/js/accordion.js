(() => {
  const running = new WeakMap();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  document.addEventListener('click', e => {
    const summary = e.target.closest('.faq summary, .accordions summary');
    if (!summary || reduce.matches) return;
    const box = summary.parentElement;
    if (!box.animate) return;
    e.preventDefault();
    const from = box.offsetHeight;
    const opening = !box.open || box.classList.contains('is-closing');
    running.get(box)?.cancel();
    box.classList.toggle('is-closing', !opening);
    box.open = opening;
    const to = box.offsetHeight;
    box.open = true;
    box.style.overflow = 'hidden';
    const anim = box.animate({ height: [from + 'px', to + 'px'] }, { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
    running.set(box, anim);
    anim.onfinish = () => {
      box.open = opening;
      box.classList.remove('is-closing');
      box.style.overflow = '';
    };
  });
})();
