/* ==========================================================================
   Adhin Hanif Anadi — Architecture & Spatial Design Portfolio
   Minimal Vanilla JavaScript (zero dependencies)
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Reading Progress Hairline & Sticky Header Elevation
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('reading-progress');
  const siteHeader = document.getElementById('site-header');
  let scrollTicking = false;

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(Math.max(scrollTop / maxScroll, 0), 1) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollTop > 16);
    }
    scrollTicking = false;
  }

  window.addEventListener(
    'scroll',
    function () {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateScrollUI);
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  window.addEventListener('resize', updateScrollUI, { passive: true });
  updateScrollUI();

  /* ------------------------------------------------------------------------
     2. Active Section Highlighting in Navigation
     ------------------------------------------------------------------------ */
  const sectionIds = ['work', 'case-study', 'about', 'contact'];
  const navLinks = Array.from(document.querySelectorAll('.nav-link, .mobile-nav-link'));

  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      const isMatch = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window) {
    const sections = sectionIds
      .map(function (id) {
        return document.getElementById(id);
      })
      .filter(Boolean);

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-25% 0px -60% 0px',
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* ------------------------------------------------------------------------
     3. Accessible Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  function setMobileNavOpen(open) {
    if (!navToggle || !mobileNav) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileNav.hidden = !open;
  }

  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', function () {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMobileNavOpen(!isOpen);
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMobileNavOpen(false);
      });
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 768) {
        setMobileNavOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMobileNavOpen(false);
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Accessible Lightbox Viewer for Zoomable Figures & Drawings
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxStage = document.getElementById('lightbox-stage');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxMeta = document.getElementById('lightbox-meta');
  const lightboxClose = document.getElementById('lightbox-close');
  let lastTrigger = null;

  function openLightbox(trigger) {
    if (!lightbox || !lightboxImg) return;

    const img = trigger.matches('img') ? trigger : trigger.querySelector('img');
    const src = trigger.dataset.lightboxSrc || (img ? img.getAttribute('src') : '');
    if (!src) return;

    const alt = trigger.dataset.lightboxAlt || (img ? img.getAttribute('alt') : '');
    const caption = trigger.dataset.lightboxCaption || alt;
    const meta = trigger.dataset.lightboxMeta || '';
    const isDrawing = src.toLowerCase().endsWith('.svg');

    lastTrigger = trigger;
    lightboxImg.setAttribute('src', src);
    lightboxImg.setAttribute('alt', alt);
    if (lightboxStage) {
      lightboxStage.classList.toggle('is-drawing', isDrawing);
    }
    if (lightboxCaption) {
      lightboxCaption.textContent = caption;
    }
    if (lightboxMeta) {
      lightboxMeta.textContent = meta;
    }

    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    if (lightboxClose) {
      lightboxClose.focus();
    }
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('lightbox-open');
    if (lightboxImg) {
      lightboxImg.removeAttribute('src');
      lightboxImg.setAttribute('alt', '');
    }
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  if (lightbox) {
    const triggers = document.querySelectorAll('.zoomable-figure .figure-trigger');
    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        openLightbox(trigger);
      });
    });

    // Fallback: support any plain .zoomable-figure img without a button wrapper
    document.querySelectorAll('.zoomable-figure img').forEach(function (img) {
      if (img.closest('.figure-trigger')) return;
      img.setAttribute('tabindex', '0');
      img.addEventListener('click', function () {
        openLightbox(img);
      });
      img.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openLightbox(img);
        }
      });
    });

    lightbox.querySelectorAll('[data-lightbox-close]').forEach(function (el) {
      el.addEventListener('click', closeLightbox);
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    document.addEventListener('keydown', function (event) {
      if (lightbox.hidden) return;

      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'Tab' && lightboxClose) {
        // Keep keyboard focus anchored inside the modal dialog
        event.preventDefault();
        lightboxClose.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Copy Email Address with Accessible Status Feedback
     ------------------------------------------------------------------------ */
  const copyBtn = document.getElementById('copy-email-btn');
  const copyStatus = document.getElementById('copy-status');
  let copyTimer = null;

  function fallbackCopy(text) {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    temp.style.pointerEvents = 'none';
    document.body.appendChild(temp);
    temp.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_err) {
      ok = false;
    }
    document.body.removeChild(temp);
    return ok;
  }

  function showCopyFeedback(success, email) {
    if (copyBtn) {
      copyBtn.textContent = success ? 'Copied' : 'Copy';
      copyBtn.classList.toggle('is-copied', success);
    }
    if (copyStatus) {
      copyStatus.textContent = success ? 'Email copied' : `Copy manually: ${email}`;
    }

    if (copyTimer) {
      window.clearTimeout(copyTimer);
    }
    copyTimer = window.setTimeout(function () {
      if (copyBtn) {
        copyBtn.textContent = 'Copy';
        copyBtn.classList.remove('is-copied');
      }
      if (copyStatus) {
        copyStatus.textContent = '';
      }
    }, 2600);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      const email = copyBtn.dataset.email || '';
      if (!email) return;

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard
          .writeText(email)
          .then(function () {
            showCopyFeedback(true, email);
          })
          .catch(function () {
            showCopyFeedback(fallbackCopy(email), email);
          });
      } else {
        showCopyFeedback(fallbackCopy(email), email);
      }
    });
  }
})();
