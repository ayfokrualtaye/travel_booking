/* ===== ADVANCED ANIMATIONS ===== */

// Parallax on mouse move (hero section)
const hero = document.querySelector('.hero');
if (hero) {
  hero.addEventListener('mousemove', (e) => {
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    const x = (clientX / innerWidth - 0.5) * 20;
    const y = (clientY / innerHeight - 0.5) * 10;
    document.querySelectorAll('.floating-el').forEach((el, i) => {
      const depth = (i + 1) * 0.5;
      el.style.transform = `translate(${x * depth}px, ${y * depth}px)`;
    });
  });
}

// 3D Tilt effect on cards
document.querySelectorAll('.dest-card, .pkg-card, .testi-card, .feature-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rotX = ((y - cy) / cy) * -5;
    const rotY = ((x - cx) / cx) * 5;
    card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform 0.5s ease';
    setTimeout(() => card.style.transition = '', 500);
  });
});

// Ripple effect on buttons
document.querySelectorAll('.btn, .search-btn, .pkg-book-btn, .btn-next, .btn-confirm, .filter-apply-btn').forEach(btn => {
  btn.addEventListener('click', function(e) {
    const rect = this.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ripple = document.createElement('span');
    ripple.style.cssText = `
      position:absolute;border-radius:50%;background:rgba(255,255,255,0.35);
      width:10px;height:10px;left:${x-5}px;top:${y-5}px;
      transform:scale(0);animation:rippleAnim 0.6s ease-out forwards;pointer-events:none;
    `;
    if (!this.style.position || this.style.position === 'static') this.style.position = 'relative';
    this.style.overflow = 'hidden';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});

// Stagger grid animations
document.querySelectorAll('.destinations-grid, .packages-slider, .testimonials-slider, .blog-grid, .features-grid').forEach(grid => {
  const obs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      const children = grid.querySelectorAll(':scope > *');
      children.forEach((child, i) => {
        child.style.opacity = '0';
        child.style.transform = 'translateY(30px)';
        setTimeout(() => {
          child.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
          child.style.opacity = '1';
          child.style.transform = 'translateY(0)';
        }, i * 120);
      });
      obs.unobserve(grid);
    }
  }, { threshold: 0.1 });
  obs.observe(grid);
});

// Number ticker for hero stats
function startCounters() {
  document.querySelectorAll('.counter[data-target]').forEach(counter => {
    const target = parseInt(counter.dataset.target);
    const suffix = counter.dataset.suffix || '';
    let current = 0;
    const increment = target / 80;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) { counter.textContent = target.toLocaleString() + suffix; clearInterval(timer); }
      else counter.textContent = Math.floor(current).toLocaleString() + suffix;
    }, 20);
  });
}

const heroStats = document.querySelector('.hero-stats');
if (heroStats) {
  const obs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) { startCounters(); obs.disconnect(); }
  }, { threshold: 0.5 });
  obs.observe(heroStats);
}

// Feature icon hover glow
document.querySelectorAll('.feature-icon').forEach(icon => {
  icon.closest('.feature-card')?.addEventListener('mouseenter', () => {
    icon.style.boxShadow = '0 0 30px rgba(14,165,233,0.6)';
  });
  icon.closest('.feature-card')?.addEventListener('mouseleave', () => {
    icon.style.boxShadow = '';
  });
});

// Smooth section transitions
document.querySelectorAll('section').forEach(section => {
  new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) entries[0].target.style.opacity = '1';
  }, { threshold: 0.05 }).observe(section);
});
