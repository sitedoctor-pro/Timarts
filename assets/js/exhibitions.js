(() => {
  const box = document.querySelector('.artist-exhibitions');
  const btn = box && box.querySelector('.exhibitions-more');
  if (!btn) return;
  const set = open => {
    box.classList.toggle('is-collapsed', !open);
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? btn.dataset.less : btn.dataset.more;
  };
  btn.hidden = false;
  set(false);
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    set(open);
    if (!open) box.scrollIntoView({ block: 'nearest' });
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  });
})();
