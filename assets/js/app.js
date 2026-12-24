(function () {
  'use strict';

  const grid = document.getElementById('product-grid');
  const cards = Array.from(grid ? grid.querySelectorAll('.product') : []);
  const catButtons = Array.from(document.querySelectorAll('.motion-categories button[data-cat]'));
  const onlyAvailBtn = document.getElementById('only-available');
  const sortSelect = document.getElementById('sort-select');
  const countEl = document.getElementById('catalog-count');
  const emptyEl = document.getElementById('empty-state');
  const dialog = document.getElementById('product-dialog');
  const toastEl = document.getElementById('toast');

  let activeCat = 'all';
  let onlyAvailable = false;
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2200);
  }

  function applyFilterAndSort() {
    const mode = sortSelect ? sortSelect.value : 'default';
    const sorted = [...cards].sort((a, b) => {
      if (mode === 'price-asc') return Number(a.dataset.price) - Number(b.dataset.price);
      if (mode === 'price-desc') return Number(b.dataset.price) - Number(a.dataset.price);
      return Number(a.dataset.index) - Number(b.dataset.index);
    });
    let visible = 0;
    for (const card of sorted) {
      grid.appendChild(card);
      const matchCat = activeCat === 'all' || card.dataset.category === activeCat;
      const matchAvail = !onlyAvailable || card.dataset.available === 'true';
      const show = matchCat && matchAvail;
      card.hidden = !show;
      if (show) visible++;
    }
    if (countEl) countEl.textContent = visible + ' 款服务';
    if (emptyEl) emptyEl.hidden = visible > 0;
  }

  catButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat || 'all';
      catButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      applyFilterAndSort();
    });
  });

  if (onlyAvailBtn) {
    onlyAvailBtn.addEventListener('click', () => {
      onlyAvailable = !onlyAvailable;
      onlyAvailBtn.setAttribute('aria-pressed', String(onlyAvailable));
      applyFilterAndSort();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', applyFilterAndSort);
  }

  // Product detail dialog
  function openProductDialog(card) {
    if (!dialog) return;
    const title = card.dataset.title || '';
    const cat = card.dataset.category || '';
    const badge = card.dataset.badge || '';
    const priceText = card.dataset.priceText || '';
    const desc = card.dataset.desc || '';
    const href = card.dataset.href || '';
    const available = card.dataset.available === 'true';
    const tags = (card.dataset.tags || '').split('|').filter(Boolean);

    document.getElementById('dlg-eyebrow').textContent = cat + (badge ? ' · ' + badge : '');
    document.getElementById('dlg-title').textContent = title;
    document.getElementById('dlg-note').textContent = desc;
    document.getElementById('dlg-price').firstChild.textContent = priceText + ' ';
    document.getElementById('dlg-status').textContent = available ? '现货可购 · 安全下单' : '当前暂时售罄，可联系客服咨询补货';

    const tagsWrap = document.getElementById('dlg-tags');
    tagsWrap.innerHTML = '';
    tags.forEach((t) => {
      const s = document.createElement('span');
      s.textContent = t;
      tagsWrap.appendChild(s);
    });

    const cta = document.getElementById('dlg-cta');
    if (available && href) {
      cta.href = href;
      cta.textContent = '前往安全下单 →';
      cta.style.pointerEvents = 'auto';
      cta.style.opacity = '1';
    } else {
      cta.removeAttribute('href');
      cta.textContent = '暂不可购买';
      cta.style.pointerEvents = 'none';
      cta.style.opacity = '0.5';
    }

    if (typeof dialog.showModal === 'function') dialog.showModal();
  }

  cards.forEach((card) => {
    const det = card.querySelector('.details-btn');
    if (det) det.addEventListener('click', () => openProductDialog(card));
  });

  const closeBtn = document.getElementById('dlg-close');
  if (closeBtn && dialog) {
    closeBtn.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  // Copy QQ buttons
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy') || '';
      try {
        await navigator.clipboard.writeText(text);
        showToast('已复制：' + text);
      } catch {
        showToast('客服 QQ：' + text);
      }
    });
  });

  // Floating support popover
  const floatToggle = document.getElementById('support-toggle');
  const floatPop = document.getElementById('support-popover');
  if (floatToggle && floatPop) {
    floatToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = floatPop.hidden;
      floatPop.hidden = !willOpen;
      floatToggle.setAttribute('aria-expanded', String(willOpen));
    });
    document.addEventListener('click', (e) => {
      if (!floatPop.hidden && !floatPop.contains(e.target) && e.target !== floatToggle) {
        floatPop.hidden = true;
        floatToggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !floatPop.hidden) {
        floatPop.hidden = true;
        floatToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }
})();
