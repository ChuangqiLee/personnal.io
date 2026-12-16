// Side projects (兴趣开发): category tabs, card counts and the video pop-up player.
// Cards and categories are plain HTML in side-projects.html; this script only reads them.
(() => {
  'use strict';
  const categories = [...document.querySelectorAll('.sp-category')];
  const tabs = [...document.querySelectorAll('.sp-tab')];
  if (!categories.length) return;
  const isZh = () => document.documentElement.lang.startsWith('zh');

  // Counts. The labels carry data-en / data-zh so the site's language switch keeps them in step.
  function label(el, n) {
    el.dataset.en = n === 1 ? '1 project' : `${n} projects`;
    el.dataset.zh = `${n} 个项目`;
    el.textContent = isZh() ? el.dataset.zh : el.dataset.en;
  }
  let total = 0;
  const counts = {};
  categories.forEach(cat => {
    const n = cat.querySelectorAll('.sp-card').length;
    counts[cat.id] = n;
    total += n;
    const head = cat.querySelector('[data-count]');
    if (head) label(head, n);
  });
  tabs.forEach(tab => {
    const id = tab.dataset.filter;
    const n = id === 'all' ? total : (counts[id] || 0);
    const badge = tab.querySelector('.sp-tab-count');
    if (badge) badge.textContent = String(n);
    if (id !== 'all' && !n) tab.hidden = true;
  });
  const bar = document.querySelector('.sp-tabs-bar');

  // Filtering. "All" shows every category with cards; a category tab shows only that one.
  function show(id, scroll) {
    if (id !== 'all' && !counts[id]) id = 'all';
    categories.forEach(cat => { cat.hidden = id !== 'all' && cat.id !== id; });
    tabs.forEach(tab => {
      const on = tab.dataset.filter === id;
      tab.classList.toggle('is-active', on);
      if (on) tab.setAttribute('aria-current', 'true'); else tab.removeAttribute('aria-current');
    });
    if (scroll && bar && !bar.hidden) {
      const top = bar.getBoundingClientRect().top + scrollY - 80;
      if (scrollY > top) scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }
  tabs.forEach(tab => tab.addEventListener('click', e => {
    e.preventDefault();
    const id = tab.dataset.filter;
    show(id, true);
    history.replaceState(null, '', id === 'all' ? location.pathname : `#${id}`);
  }));
  const start = location.hash.slice(1);
  if (start && counts[start]) show(start, false);

  // Video cards open in a pop-up player; without this script their links open the file.
  const dialog = document.querySelector('.sp-player');
  const video = dialog?.querySelector('video');
  if (dialog && video && typeof dialog.showModal === 'function') {
    document.querySelectorAll('[data-video]').forEach(link => link.addEventListener('click', e => {
      e.preventDefault();
      video.src = link.dataset.video;
      if (link.dataset.poster) video.poster = link.dataset.poster; else video.removeAttribute('poster');
      dialog.showModal();
      video.play().catch(() => {});
    }));
    const close = () => dialog.close();
    dialog.querySelector('.sp-player-close')?.addEventListener('click', close);
    dialog.addEventListener('click', e => { if (e.target === dialog) close(); });
    dialog.addEventListener('close', () => { video.pause(); video.removeAttribute('src'); video.load(); });
  }
})();
