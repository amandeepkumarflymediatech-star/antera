/* ANTERA — Main JS */
'use strict';

// === PAGE LOADER ===
(function initPageLoader() {
  const loader = document.getElementById('page-loader');
  if (!loader) return;
  let hidden = false;
  const hideLoader = () => {
    if (hidden) return;
    hidden = true;
    loader.classList.add('hidden');
  };
  document.addEventListener('DOMContentLoaded', () => setTimeout(hideLoader, 300));
  window.addEventListener('load', () => setTimeout(hideLoader, 300));
  setTimeout(hideLoader, 2500);
})();

// === SCROLL REVEAL ===
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
}

// === COUNTER ANIMATION ===
function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  let count = 0;
  const duration = 1600;
  const steps = 60;
  const increment = target / steps;
  const timer = setInterval(() => {
    count += increment;
    if (count >= target) {
      count = target;
      clearInterval(timer);
    }
    el.textContent = Math.floor(count) + suffix;
  }, duration / steps);
}

function initCounters() {
  const counters = document.querySelectorAll('.counter-num');
  if (!counters.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting && !e.target.classList.contains('counted')) {
        e.target.classList.add('counted');
        animateCounter(e.target);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(el => io.observe(el));
}

// === STICKY HEADER ===
function initStickyHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;
  const menuTrigger = header.querySelector('.menu-nav-item');
  const updateMegaMenuPosition = () => {
    const headerRect = header.getBoundingClientRect();
    const headerBottom = Math.ceil(headerRect.bottom + 1);
    document.documentElement.style.setProperty('--mega-menu-top', `${headerBottom}px`);
    if (menuTrigger) {
      const triggerBottom = menuTrigger.getBoundingClientRect().bottom;
      const bridgeHeight = Math.max(14, Math.ceil(headerBottom - triggerBottom + 3));
      document.documentElement.style.setProperty('--mega-menu-bridge-height', `${bridgeHeight}px`);
    }
  };
  const onScroll = () => {
    if (window.scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    requestAnimationFrame(updateMegaMenuPosition);
  };
  updateMegaMenuPosition();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateMegaMenuPosition, { passive: true });
  if ('ResizeObserver' in window) {
    new ResizeObserver(updateMegaMenuPosition).observe(header);
  }
  onScroll();
}

// === HERO PARALLAX ===
function initParallax() {
  const heroBg = document.querySelector('.hero-bg');
  if (!heroBg) return;
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (scrollY < window.innerHeight) {
      heroBg.style.transform = `translateY(${scrollY * 0.4}px)`;
    }
  }, { passive: true });
}

// === SIMPLE NAV DROPDOWNS (Our Story, Events) ===
function initSimpleDropdowns() {
  document.querySelectorAll('.nav-has-dropdown').forEach(item => {
    const dropdown = item.querySelector('.nav-dropdown');
    if (!dropdown) return;
    let closeTimer = null;

    const open = () => {
      clearTimeout(closeTimer);
      // Close any other open dropdown first
      document.querySelectorAll('.nav-dropdown.is-open').forEach(d => {
        if (d !== dropdown) d.classList.remove('is-open');
      });
      dropdown.classList.add('is-open');
    };

    const close = (delay = 120) => {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => dropdown.classList.remove('is-open'), delay);
    };

    item.addEventListener('mouseenter', open);
    item.addEventListener('mouseleave', () => close());
    dropdown.addEventListener('mouseenter', () => clearTimeout(closeTimer));
    dropdown.addEventListener('mouseleave', () => close());
  });

  // Close all dropdowns on outside click
  document.addEventListener('click', e => {
    if (!e.target.closest('.nav-has-dropdown')) {
      document.querySelectorAll('.nav-dropdown.is-open').forEach(d => d.classList.remove('is-open'));
    }
  });
}

// === HAMBURGER / MOBILE MENU ===
function initMobileMenu() {
  const btn = document.getElementById('hamburger-btn');
  const menu = document.getElementById('mobile-menu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    btn.classList.toggle('open');
    menu.classList.toggle('open');
    document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
  });

  // Close on outside click
  menu.addEventListener('click', (e) => {
    if (e.target === menu) {
      btn.classList.remove('open');
      menu.classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  // Accordion in mobile menu
  document.querySelectorAll('.mobile-nav-toggle').forEach(tog => {
    tog.addEventListener('click', () => {
      const sub = tog.nextElementSibling;
      if (sub) sub.classList.toggle('open');
      const icon = tog.querySelector('.mobile-chevron');
      if (icon) icon.style.transform = sub.classList.contains('open') ? 'rotate(180deg)' : '';
    });
  });
}

// === MEGA MENU IMAGE PREVIEW ===
function initMegaMenu() {
  const megaMenu = document.querySelector('.mega-menu');
  if (!megaMenu) return;

  // Collect all image URLs from cat items
  const allImgs = [...document.querySelectorAll('.mega-cat-item[data-img]')]
    .map(el => el.dataset.img).filter(Boolean);

  // Preload everything immediately so first hover is instant
  const preloadCache = {};
  allImgs.forEach(src => {
    const i = new Image();
    i.src = src;
    preloadCache[src] = i;
  });

  const preview = megaMenu.querySelector('.mega-preview img');
  const previewName = megaMenu.querySelector('.mega-preview-name');

  document.querySelectorAll('.mega-cat-item').forEach(item => {
    item.addEventListener('mouseenter', () => {
      const img = item.dataset.img;
      const name = item.dataset.name;

      if (preview && img && preview.src !== new URL(img, location.href).href) {
        // Instant swap — image is already preloaded/cached
        preview.src = img;
      }
      if (previewName && name) previewName.textContent = name;

      megaMenu.querySelectorAll('.mega-cat-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  });
}

// === GALLERY LIGHTBOX ===
function initLightbox() {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  const lbImg = lb.querySelector('.lightbox-img');
  const lbClose = lb.querySelector('.lightbox-close');
  const lbPrev = lb.querySelector('.lightbox-prev');
  const lbNext = lb.querySelector('.lightbox-next');
  let currentIndex = 0;
  let items = [];

  document.querySelectorAll('[data-lightbox]').forEach((el, i) => {
    el.addEventListener('click', () => {
      items = Array.from(document.querySelectorAll('[data-lightbox]'));
      currentIndex = i;
      openLightbox(items[currentIndex].dataset.lightbox);
    });
  });

  function openLightbox(src) {
    lbImg.src = src;
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
  }
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
  if (lbPrev) lbPrev.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + items.length) % items.length;
    openLightbox(items[currentIndex].dataset.lightbox);
  });
  if (lbNext) lbNext.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % items.length;
    openLightbox(items[currentIndex].dataset.lightbox);
  });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft' && lbPrev) lbPrev.click();
    if (e.key === 'ArrowRight' && lbNext) lbNext.click();
  });
}

// === GALLERY FILTER ===
function initGalleryFilter() {
  document.querySelectorAll('.gallery-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.gallery-filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      document.querySelectorAll('.gallery-item').forEach(item => {
        if (filter === 'all' || item.dataset.type === filter) {
          item.style.display = '';
          item.style.animation = 'slide-in-bottom 0.4s ease';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });
}

// === MENU FILTER & SEARCH ===
function initMenuFilter() {
    const search = document.getElementById('menu-search');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.menu-item-card');

    if (!filterButtons.length) return;

    // Search (client side)
    if (search && cards.length) {
        search.addEventListener('input', function () {
            const q = this.value.trim().toLowerCase();

            cards.forEach(card => {
                const name = card.dataset.name || '';
                const desc = card.dataset.desc || '';

                const match =
                    name.includes(q) ||
                    desc.includes(q);

                card.style.display = match ? '' : 'none';
            });

            document.querySelectorAll('.menu-category-section').forEach(section => {
                const visible = [...section.querySelectorAll('.menu-item-card')]
                    .some(card => card.style.display !== 'none');

                section.style.display = visible ? '' : 'none';
            });
        });
    }

    // Filter Buttons (Server Side)
    filterButtons.forEach(button => {

        button.addEventListener('click', function () {

            const filter = this.dataset.filter;
            const url = new URL(window.location.origin + window.location.pathname);

            // Preserve category if selected
            const params = new URLSearchParams(window.location.search);

            if (params.has('category')) {
                url.searchParams.set('category', params.get('category'));
            }

            if (filter !== 'all') {
                url.searchParams.set('filter', filter);
            }

            // Scroll to menu after reload
            window.location.href = url.toString() + "#menu";
        });

    });
}
// === ACCORDION ===
function initAccordion() {
  document.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const isActive = header.classList.contains('active');
      document.querySelectorAll('.accordion-header').forEach(h => {
        h.classList.remove('active');
        const body = h.nextElementSibling;
        if (body?.classList.contains('accordion-body')) body.style.display = 'none';
      });
      if (!isActive) {
        header.classList.add('active');
        const body = header.nextElementSibling;
        if (body?.classList.contains('accordion-body')) body.style.display = 'block';
      }
    });
  });
}

// === TOAST NOTIFICATIONS ===
window.showToast = function(msg, type = 'success') {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.className = `toast toast-${type} show`;
  toast.innerHTML = `<span>${type === 'success' ? '✓' : '✕'}</span> ${msg}`;
  setTimeout(() => toast.classList.remove('show'), 4000);
};

// === FORM AJAX SUBMIT ===
function initForms() {
  document.querySelectorAll('.ajax-form').forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('[type=submit]');
      const origText = btn.textContent;
      btn.textContent = 'Sending...';
      btn.disabled = true;

      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
        });
        const data = await res.json();
        if (data.success) {
          showToast(data.message || 'Submitted successfully!', 'success');
          form.reset();
          const successEl = form.closest('.form-wrap')?.querySelector('.form-success-msg');
          if (successEl) { successEl.style.display = 'flex'; setTimeout(() => successEl.style.display = 'none', 6000); }
        } else {
          showToast(data.message || 'Something went wrong.', 'error');
        }
      } catch {
        showToast('Network error. Please try again.', 'error');
      } finally {
        btn.textContent = origText;
        btn.disabled = false;
      }
    });
  });
}

// === NEWSLETTER ===
function initNewsletter() {
  document.querySelectorAll('.newsletter-form').forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = form.querySelector('input[type=email]').value;
      if (!email) return;
      try {
        const base = window.BASE_URL || '';
        const res = await fetch(base + '/ajax/subscribe.php', {
          method: 'POST',
          body: new FormData(form)
        });
        const d = await res.json();
        showToast(d.message || 'Subscribed!', d.success ? 'success' : 'error');
        if (d.success) form.reset();
      } catch { showToast('Please try again.', 'error'); }
    });
  });
}

// === CATERING MODAL ===
function initCateringModal() {
  const modal = document.getElementById('catering-modal');
  if (!modal) return;
  document.querySelectorAll('[data-catering-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }
  });
}

// === SPOTLIGHT EFFECT ===
function initSpotlight() {
  document.querySelectorAll('.spotlight').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', x + '%');
      card.style.setProperty('--my', y + '%');
    });
  });
}

// === MENU SIDEBAR SCROLL ===
function initMenuSidebar() {
  document.querySelectorAll('.sidebar-cat-link').forEach(link => {
    link.addEventListener('click', () => {
      const target = document.getElementById('cat-' + link.dataset.slug);
      if (target) {
        const offset = 160;
        const y = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
      document.querySelectorAll('.sidebar-cat-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  // Highlight active sidebar on scroll
  const sections = document.querySelectorAll('.menu-category-section');
  if (!sections.length) return;
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 200) {
        current = s.id.replace('cat-', '');
      }
    });
    document.querySelectorAll('.sidebar-cat-link').forEach(link => {
      link.classList.toggle('active', link.dataset.slug === current);
    });
  }, { passive: true });
}

// === INIT ALL ===
document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  initCounters();
  initStickyHeader();
  initParallax();
  initMobileMenu();
  initSimpleDropdowns();
  initMegaMenu();
  initLightbox();
  initGalleryFilter();
  initMenuFilter();
  initAccordion();
  initForms();
  initNewsletter();
  initCateringModal();
  initSpotlight();
  initMenuSidebar();
});
