(function () {
  const grid = document.getElementById('posts-grid');
  const pills = document.querySelectorAll('.filter-pill[data-tag]');
  const noResults = document.getElementById('posts-no-results');

  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll('.post-card'));

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('is-active'));
      pill.classList.add('is-active');

      const tag = pill.dataset.tag;
      let count = 0;

      cards.forEach((card) => {
        const tags = (card.dataset.tags || '').split(',');
        const visible = tag === 'all' || tags.includes(tag);
        card.hidden = !visible;
        if (visible) count++;
      });

      if (noResults) noResults.hidden = count > 0;

      // Update URL hash without scrolling
      history.replaceState(null, '', tag === 'all' ? '/posts/' : `/posts/?tag=${tag}`);
    });
  });

  // Apply tag from URL on load
  const params = new URLSearchParams(window.location.search);
  const tagParam = params.get('tag');
  if (tagParam) {
    const matchingPill = document.querySelector(`.filter-pill[data-tag="${tagParam}"]`);
    if (matchingPill) matchingPill.click();
  }
})();
