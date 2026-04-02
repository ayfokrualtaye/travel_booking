/* ===== WANDERLUX — CORE APP ===== */

/* ── PAGE LOAD PROGRESS BAR ── */
(function() {
  const bar = document.getElementById('page-progress');
  if (!bar) return;
  let w = 0;
  const iv = setInterval(() => {
    w += Math.random() * 18;
    if (w >= 90) { clearInterval(iv); w = 90; }
    bar.style.width = w + '%';
  }, 120);
  window.addEventListener('load', () => {
    clearInterval(iv);
    bar.style.width = '100%';
    setTimeout(() => { bar.style.opacity = '0'; }, 400);
  });
})();

/* ── THEME PICKER (6 themes) ── */
const THEMES = {
  light:  { icon: '☀️',  label: 'Light'  },
  dark:   { icon: '🌙',  label: 'Dark'   },
  neon:   { icon: '⚡',  label: 'Neon'   },
  sun:    { icon: '🌅',  label: 'Sun'    },
  forest: { icon: '🌿',  label: 'Forest' },
  ocean:  { icon: '🌊',  label: 'Ocean'  },
};

const themeToggle  = document.getElementById('themeToggleBtn');
const themePanel   = document.getElementById('themePanel');
const themeOptions = document.querySelectorAll('.theme-option[data-theme]');

// Flash overlay for smooth transition
const overlay = document.createElement('div');
overlay.className = 'theme-transition-overlay';
document.body.appendChild(overlay);

function applyTheme(theme) {
  if (!THEMES[theme]) theme = 'light';
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('wl-theme', theme);

  // Update button icon
  if (themeToggle) themeToggle.textContent = THEMES[theme].icon;

  // Update active state in panel
  themeOptions.forEach(opt => {
    opt.classList.toggle('active', opt.dataset.theme === theme);
  });
}

function togglePanel() {
  const open = themePanel?.classList.toggle('open');
  themeToggle?.setAttribute('aria-expanded', open);
}

function closePanel() {
  themePanel?.classList.remove('open');
  themeToggle?.setAttribute('aria-expanded', 'false');
}

// Init
const savedTheme = localStorage.getItem('wl-theme') ||
  (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
applyTheme(savedTheme);

// Toggle panel on button click
themeToggle?.addEventListener('click', (e) => {
  e.stopPropagation();
  togglePanel();
});

// Select theme from panel
themeOptions.forEach(opt => {
  const select = () => {
    const theme = opt.dataset.theme;
    overlay.classList.add('flash');
    setTimeout(() => overlay.classList.remove('flash'), 300);
    applyTheme(theme);
    closePanel();
    showToast(`${THEMES[theme].icon} ${THEMES[theme].label} theme applied`, 'info');
  };
  opt.addEventListener('click', select);
  opt.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(); } });
});

// Close panel on outside click
document.addEventListener('click', (e) => {
  if (!e.target.closest('.theme-picker-wrap')) closePanel();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePanel(); });


/* ── NAVBAR ── */
const navbar = document.querySelector('.navbar');
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const navOverlay = document.querySelector('.nav-overlay');

window.addEventListener('scroll', () => {
  navbar?.classList.toggle('scrolled', window.scrollY > 50);
  updateBackToTop();
  updateFloatingCTA();
  updateScrollProgress();
});

if (hamburger) {
  hamburger.addEventListener('click', () => {
    const open = navMenu.classList.toggle('open');
    hamburger.classList.toggle('active', open);
    navOverlay.classList.toggle('show', open);
    hamburger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
}
navOverlay?.addEventListener('click', closeNav);

function closeNav() {
  hamburger?.classList.remove('active');
  navMenu?.classList.remove('open');
  navOverlay?.classList.remove('show');
  hamburger?.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

/* ── SCROLL PROGRESS (reading indicator) ── */
function updateScrollProgress() {
  const docH = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docH > 0 ? (window.scrollY / docH) * 100 : 0;
  const bar = document.getElementById('scroll-progress-bar');
  if (bar) bar.style.width = pct + '%';
}

/* ── HERO PARALLAX ── */
const heroBg = document.querySelector('.hero-bg');
window.addEventListener('scroll', () => {
  if (heroBg) heroBg.style.transform = `scale(1.05) translateY(${window.scrollY * 0.3}px)`;
});

/* ── COUNTER ANIMATION ── */
function animateCounter(el, target, duration = 2000) {
  let start = 0;
  const step = target / (duration / 16);
  const timer = setInterval(() => {
    start += step;
    if (start >= target) {
      el.textContent = target.toLocaleString() + (el.dataset.suffix || '');
      clearInterval(timer);
    } else {
      el.textContent = Math.floor(start).toLocaleString() + (el.dataset.suffix || '');
    }
  }, 16);
}

/* ── SCROLL REVEAL ── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      entry.target.querySelectorAll('.counter[data-target]').forEach(c => {
        animateCounter(c, parseInt(c.dataset.target));
      });
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(el => {
  revealObserver.observe(el);
});

const heroStats = document.querySelector('.hero-stats');
if (heroStats) {
  const statsObs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      entries[0].target.querySelectorAll('.counter').forEach(c => animateCounter(c, parseInt(c.dataset.target)));
      statsObs.unobserve(entries[0].target);
    }
  }, { threshold: 0.5 });
  statsObs.observe(heroStats);
}

/* ── SMOOTH SCROLL ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) { e.preventDefault(); closeNav(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});

/* ── TOAST NOTIFICATION ── */
function showToast(message, type = 'info') {
  document.querySelector('.toast')?.remove();
  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || icons.info}</span><span>${message}</span>`;
  document.body.appendChild(toast);
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 400); }, 3500);
}
window.showToast = showToast;

/* ── LAZY LOAD IMAGES ── */
const imageObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const img = entry.target;
      if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); img.classList.add('loaded'); }
      imageObserver.unobserve(img);
    }
  });
}, { rootMargin: '200px' });
document.querySelectorAll('img[data-src]').forEach(img => imageObserver.observe(img));

/* ── NEWSLETTER ── */
document.querySelectorAll('.newsletter-form').forEach(form => {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const input = form.querySelector('input');
    if (input?.value.trim()) {
      showToast('Subscribed successfully! Welcome aboard 🎉', 'success');
      input.value = '';
    } else {
      showToast('Please enter a valid email address', 'error');
    }
  });
});

/* ── DESTINATION CARDS ── */
document.querySelectorAll('.dest-card').forEach(card => {
  card.addEventListener('click', e => {
    if (e.target.closest('.wishlist-btn')) return;
    const name = card.querySelector('.dest-name')?.textContent;
    if (name) showToast(`Exploring ${name}...`, 'info');
  });
});

/* ── PACKAGE BOOK BUTTONS ── */
document.querySelectorAll('.pkg-book-btn').forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const title = btn.closest('.pkg-card')?.querySelector('.pkg-title')?.textContent;
    if (title) {
      showToast(`Booking ${title}...`, 'success');
      setTimeout(() => document.querySelector('#booking')?.scrollIntoView({ behavior: 'smooth' }), 1000);
    }
  });
});

/* ── BACK TO TOP ── */
const backToTop = document.querySelector('.back-to-top');
function updateBackToTop() {
  backToTop?.classList.toggle('show', window.scrollY > 400);
}
backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ── FLOATING CTA ── */
const floatingCTA = document.querySelector('.floating-cta');
function updateFloatingCTA() {
  if (!floatingCTA) return;
  floatingCTA.classList.toggle('show', window.scrollY > 600);
}
floatingCTA?.addEventListener('click', () => {
  document.querySelector('#booking')?.scrollIntoView({ behavior: 'smooth' });
});

/* ── WISHLIST SYSTEM ── */
let wishlist = JSON.parse(localStorage.getItem('wl-wishlist') || '[]');

function saveWishlist() { localStorage.setItem('wl-wishlist', JSON.stringify(wishlist)); }

function updateWishlistCount() {
  const badge = document.querySelector('.wishlist-count');
  if (!badge) return;
  badge.textContent = wishlist.length;
  badge.classList.toggle('show', wishlist.length > 0);
}

function renderWishlistPanel() {
  const container = document.querySelector('.wishlist-items');
  if (!container) return;
  if (wishlist.length === 0) {
    container.innerHTML = `<div class="wishlist-empty"><div class="empty-icon">💔</div><p>Your wishlist is empty.<br>Start exploring destinations!</p></div>`;
    return;
  }
  container.innerHTML = wishlist.map(item => `
    <div class="wishlist-item" data-id="${item.id}">
      <img src="${item.img}" alt="${item.name}" loading="lazy" />
      <div class="wishlist-item-info">
        <div class="wishlist-item-name">${item.name}</div>
        <div class="wishlist-item-price">${item.price}</div>
      </div>
      <button class="wishlist-item-remove" data-id="${item.id}" aria-label="Remove ${item.name}">
        <i class="fas fa-times"></i>
      </button>
    </div>
  `).join('');

  container.querySelectorAll('.wishlist-item-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      wishlist = wishlist.filter(i => i.id !== id);
      saveWishlist();
      updateWishlistCount();
      renderWishlistPanel();
      // Sync heart buttons
      document.querySelectorAll(`.wishlist-btn[data-id="${id}"]`).forEach(b => b.classList.remove('active'));
      showToast('Removed from wishlist', 'info');
    });
  });
}

// Wishlist panel open/close
const wishlistPanel = document.querySelector('.wishlist-panel');
const wishlistOverlay = document.querySelector('.wishlist-overlay');
const navWishlist = document.querySelector('.nav-wishlist');
const wishlistClose = document.querySelector('.wishlist-close');

function openWishlistPanel() {
  wishlistPanel?.classList.add('open');
  wishlistOverlay?.classList.add('show');
  document.body.style.overflow = 'hidden';
  renderWishlistPanel();
}
function closeWishlistPanel() {
  wishlistPanel?.classList.remove('open');
  wishlistOverlay?.classList.remove('show');
  document.body.style.overflow = '';
}

navWishlist?.addEventListener('click', openWishlistPanel);
wishlistClose?.addEventListener('click', closeWishlistPanel);
wishlistOverlay?.addEventListener('click', closeWishlistPanel);

// Wishlist heart buttons on cards
document.querySelectorAll('.wishlist-btn').forEach(btn => {
  const id = btn.dataset.id;
  if (wishlist.find(i => i.id === id)) btn.classList.add('active');

  btn.addEventListener('click', e => {
    e.stopPropagation();
    const card = btn.closest('[data-dest], .dest-card, .pkg-card, .result-card');
    const name = card?.querySelector('.dest-name, .pkg-title, .result-title')?.textContent || 'Destination';
    const price = card?.querySelector('.dest-price, .pkg-price .amount, .result-price')?.textContent || '';
    const img = card?.querySelector('img')?.src || '';

    if (wishlist.find(i => i.id === id)) {
      wishlist = wishlist.filter(i => i.id !== id);
      btn.classList.remove('active');
      showToast(`Removed from wishlist`, 'info');
    } else {
      wishlist.push({ id, name, price, img });
      btn.classList.add('active');
      showToast(`❤️ Added to wishlist!`, 'success');
    }
    saveWishlist();
    updateWishlistCount();
  });
});

updateWishlistCount();

/* ── SEARCH AUTOCOMPLETE ── */
const destinations = [
  'Bali, Indonesia', 'Santorini, Greece', 'Tokyo, Japan', 'Maldives',
  'Dubai, UAE', 'Paris, France', 'New York, USA', 'Swiss Alps, Switzerland',
  'Bangkok, Thailand', 'Rio de Janeiro, Brazil', 'Venice, Italy', 'Petra, Jordan',
  'Barcelona, Spain', 'Sydney, Australia', 'Cape Town, South Africa', 'Kyoto, Japan',
  'Amalfi Coast, Italy', 'Machu Picchu, Peru', 'Iceland', 'Bora Bora, French Polynesia'
];

document.querySelectorAll('.autocomplete-input').forEach(input => {
  const list = input.parentElement.querySelector('.autocomplete-list');
  if (!list) return;

  input.addEventListener('input', () => {
    const q = input.value.toLowerCase().trim();
    if (!q) { list.classList.remove('show'); return; }
    const matches = destinations.filter(d => d.toLowerCase().includes(q)).slice(0, 6);
    if (!matches.length) { list.classList.remove('show'); return; }
    list.innerHTML = matches.map(d => `
      <div class="autocomplete-item">
        <i class="fas fa-map-marker-alt"></i>${d}
      </div>`).join('');
    list.classList.add('show');
    list.querySelectorAll('.autocomplete-item').forEach(item => {
      item.addEventListener('click', () => {
        input.value = item.textContent.trim();
        list.classList.remove('show');
      });
    });
  });

  document.addEventListener('click', e => {
    if (!input.parentElement.contains(e.target)) list.classList.remove('show');
  });
});

/* ── CURRENCY CONVERTER ── */
const rates = { USD: 1, EUR: 0.92, GBP: 0.79, JPY: 149.5, AED: 3.67, INR: 83.1, AUD: 1.53, CAD: 1.36, SGD: 1.34, THB: 35.2 };

function convertCurrency() {
  const amountEl = document.getElementById('currency-amount');
  const fromEl = document.getElementById('currency-from');
  const toEl = document.getElementById('currency-to');
  const resultEl = document.getElementById('currency-result');
  if (!amountEl || !fromEl || !toEl || !resultEl) return;

  const amount = parseFloat(amountEl.value) || 0;
  const from = fromEl.value;
  const to = toEl.value;
  const result = (amount / rates[from]) * rates[to];
  resultEl.textContent = `${result.toFixed(2)} ${to}`;
}

document.getElementById('currency-amount')?.addEventListener('input', convertCurrency);
document.getElementById('currency-from')?.addEventListener('change', convertCurrency);
document.getElementById('currency-to')?.addEventListener('change', convertCurrency);

const currencyToggle = document.querySelector('.currency-toggle-btn');
const currencyWidget = document.querySelector('.currency-widget');
currencyToggle?.addEventListener('click', () => {
  currencyWidget?.classList.toggle('open');
  convertCurrency();
});

/* ── COOKIE BANNER ── */
if (!localStorage.getItem('wl-cookies')) {
  setTimeout(() => document.querySelector('.cookie-banner')?.classList.add('show'), 2000);
}
document.querySelector('.cookie-accept')?.addEventListener('click', () => {
  localStorage.setItem('wl-cookies', '1');
  document.querySelector('.cookie-banner')?.classList.remove('show');
  showToast('Preferences saved 🍪', 'success');
});
document.querySelector('.cookie-decline')?.addEventListener('click', () => {
  document.querySelector('.cookie-banner')?.classList.remove('show');
});

/* ── HERO SEARCH BUTTON ── */
document.querySelector('.search-btn')?.addEventListener('click', () => {
  const dest = document.getElementById('hero-destination')?.value.trim();
  if (!dest) { showToast('Please enter a destination', 'warning'); return; }
  showToast(`Searching for trips to ${dest}...`, 'info');
  setTimeout(() => document.querySelector('#explore, #destinations')?.scrollIntoView({ behavior: 'smooth' }), 800);
});
