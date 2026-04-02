/* ===== FILTER & SEARCH SYSTEM ===== */
(function() {
  const priceRange = document.querySelector('#price-range');
  const priceDisplay = document.querySelector('#price-display');
  const destFilter = document.querySelector('#dest-filter');
  const sortSelect = document.querySelector('#sort-select');
  const filterTags = document.querySelectorAll('.filter-tag');
  const starCheckboxes = document.querySelectorAll('.star-option input[type="checkbox"]');
  const resultsGrid = document.querySelector('.results-grid');
  const resultsCount = document.querySelector('#results-count');
  const filterApplyBtn = document.querySelector('.filter-apply-btn');

  // Mobile filter
  const mobileFilterBtn = document.querySelector('.mobile-filter-btn');
  const filterSidebar = document.querySelector('.filter-sidebar');
  const filterOverlay = document.querySelector('.filter-overlay');

  if (mobileFilterBtn) {
    mobileFilterBtn.addEventListener('click', () => {
      filterSidebar?.classList.add('open');
      filterOverlay?.classList.add('show');
      document.body.style.overflow = 'hidden';
    });
  }

  if (filterOverlay) {
    filterOverlay.addEventListener('click', closeFilterSidebar);
  }

  function closeFilterSidebar() {
    filterSidebar?.classList.remove('open');
    filterOverlay?.classList.remove('show');
    document.body.style.overflow = '';
  }

  // Price range
  if (priceRange && priceDisplay) {
    priceRange.addEventListener('input', () => {
      const val = parseInt(priceRange.value);
      priceDisplay.textContent = `$${val.toLocaleString()}`;
      const pct = ((val - priceRange.min) / (priceRange.max - priceRange.min)) * 100;
      priceRange.style.background = `linear-gradient(to right, #0ea5e9 0%, #0ea5e9 ${pct}%, #e2e8f0 ${pct}%)`;
      debounceFilter();
    });
  }

  // Filter tags (travel type)
  filterTags.forEach(tag => {
    tag.addEventListener('click', () => {
      tag.classList.toggle('active');
      debounceFilter();
    });
  });

  // Star checkboxes
  starCheckboxes.forEach(cb => {
    cb.addEventListener('change', debounceFilter);
  });

  // Destination input
  if (destFilter) {
    destFilter.addEventListener('input', debounceFilter);
  }

  // Sort
  if (sortSelect) {
    sortSelect.addEventListener('change', applyFilter);
  }

  // Apply button
  if (filterApplyBtn) {
    filterApplyBtn.addEventListener('click', () => {
      applyFilter();
      closeFilterSidebar();
    });
  }

  let debounceTimer;
  function debounceFilter() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(applyFilter, 300);
  }

  function applyFilter() {
    if (!resultsGrid) return;

    const cards = resultsGrid.querySelectorAll('.result-card');
    const maxPrice = priceRange ? parseInt(priceRange.value) : Infinity;
    const destQuery = destFilter ? destFilter.value.toLowerCase().trim() : '';
    const activeTags = [...filterTags].filter(t => t.classList.contains('active')).map(t => t.dataset.type);
    const activeStars = [...starCheckboxes].filter(cb => cb.checked).map(cb => parseInt(cb.value));
    const sortVal = sortSelect ? sortSelect.value : 'default';

    let visibleCards = [];

    cards.forEach(card => {
      const cardPrice = parseInt(card.dataset.price || 0);
      const cardDest = (card.dataset.dest || '').toLowerCase();
      const cardType = card.dataset.type || '';
      const cardRating = parseInt(card.dataset.rating || 5);

      const priceOk = cardPrice <= maxPrice;
      const destOk = !destQuery || cardDest.includes(destQuery);
      const typeOk = activeTags.length === 0 || activeTags.includes(cardType);
      const starOk = activeStars.length === 0 || activeStars.includes(cardRating);

      const visible = priceOk && destOk && typeOk && starOk;
      card.style.display = visible ? '' : 'none';
      if (visible) visibleCards.push(card);
    });

    // Sort
    if (sortVal !== 'default' && visibleCards.length > 0) {
      visibleCards.sort((a, b) => {
        if (sortVal === 'price-asc') return parseInt(a.dataset.price) - parseInt(b.dataset.price);
        if (sortVal === 'price-desc') return parseInt(b.dataset.price) - parseInt(a.dataset.price);
        if (sortVal === 'rating') return parseInt(b.dataset.rating) - parseInt(a.dataset.rating);
        return 0;
      });
      visibleCards.forEach(card => resultsGrid.appendChild(card));
    }

    if (resultsCount) {
      resultsCount.textContent = `${visibleCards.length} result${visibleCards.length !== 1 ? 's' : ''} found`;
    }

    // Animate visible cards
    visibleCards.forEach((card, i) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(20px)';
      setTimeout(() => {
        card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, i * 60);
    });
  }
})();
