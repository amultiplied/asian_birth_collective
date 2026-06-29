(function () {
  const grid = document.getElementById('directory-grid');
  const searchInput = document.getElementById('directory-search');
  const pills = document.querySelectorAll('.filter-pill[data-filter]');
  const noResultsMsg = document.getElementById('no-results-msg');
  const resultCount = document.getElementById('result-count');

  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll('.directory-card'));

  // Build Fuse index over card data attributes
  const items = cards.map((card, i) => ({
    index: i,
    name: card.dataset.name || '',
    section: card.dataset.section || '',
    category: card.dataset.category || '',
    location: card.dataset.location || '',
    services: card.dataset.services || '',
  }));

  const fuse = new Fuse(items, {
    keys: ['name', 'location', 'services', 'category'],
    threshold: 0.35,
    minMatchCharLength: 2,
  });

  let activeFilter = 'all';
  let activeSearch = '';

  function update() {
    let visibleIndices;

    if (activeSearch.length >= 2) {
      visibleIndices = new Set(fuse.search(activeSearch).map(r => r.item.index));
    } else {
      visibleIndices = new Set(items.map(item => item.index));
    }

    let count = 0;

    cards.forEach((card, i) => {
      const matchesSearch = visibleIndices.has(i);
      const matchesFilter = activeFilter === 'all' || card.dataset.section === activeFilter;
      const visible = matchesSearch && matchesFilter;
      card.hidden = !visible;
      if (visible) count++;
    });

    const hasResults = count > 0;
    if (noResultsMsg) noResultsMsg.hidden = hasResults;
    if (resultCount) {
      resultCount.textContent = hasResults
        ? `Showing ${count} provider${count !== 1 ? 's' : ''}`
        : '';
    }
  }

  // Search input
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      activeSearch = e.target.value.trim().toLowerCase();
      update();
    });
  }

  // Filter pills
  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('is-active'));
      pill.classList.add('is-active');
      activeFilter = pill.dataset.filter;
      update();
    });
  });

  // Handle URL hash on load (e.g. /directory/#doulas)
  function applyHashFilter() {
    const hash = window.location.hash.slice(1);
    if (hash) {
      const matchingPill = document.querySelector(`.filter-pill[data-filter="${hash}"]`);
      if (matchingPill) {
        matchingPill.click();
      }
    }
  }

  applyHashFilter();
  window.addEventListener('hashchange', applyHashFilter);
})();
