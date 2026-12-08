/**
 * Mohammed Ajmal A — Portfolio Interactions & 3D Motion
 * Respects prefers-reduced-motion and fine-pointer capabilities.
 */

(function () {
  'use strict';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(pointer: fine)');

  const canAnimateMotion = () => !reducedMotionQuery.matches && finePointerQuery.matches;

  /* ------------------------------------------------------------------------
     1. Sticky Header State & Mobile Drawer Navigation
     ------------------------------------------------------------------------ */
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  const updateHeaderOnScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
  updateHeaderOnScroll();

  const closeMobileDrawer = () => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
    mobileDrawer.hidden = true;
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isExpanded));
      menuToggle.setAttribute('aria-label', isExpanded ? 'Open navigation menu' : 'Close navigation menu');
      mobileDrawer.hidden = isExpanded;
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', closeMobileDrawer);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileDrawer.hidden) {
        closeMobileDrawer();
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Active Nav Link Highlighting (Scroll Spy)
     ------------------------------------------------------------------------ */
  const navSections = document.querySelectorAll('main section[id]');
  const allNavLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');

  const setActiveNav = (id) => {
    allNavLinks.forEach((link) => {
      const href = link.getAttribute('href');
      const matches = href === `#${id}`;
      link.classList.toggle('is-active', matches);
      if (matches) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  if ('IntersectionObserver' in window && navSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-38% 0px -52% 0px',
        threshold: 0
      }
    );

    navSections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     3. Scroll-Reveal Entrances
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('.reveal');

  const showAllReveals = () => {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  };

  if (reducedMotionQuery.matches || !('IntersectionObserver' in window)) {
    showAllReveals();
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -60px 0px',
        threshold: 0.08
      }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     3b. Scroll-Driven 3D Motion (Hero Parallax + Viewport Depth Tilt)
     ------------------------------------------------------------------------ */
  const heroWatermark = document.querySelector('.hero-watermark');
  const heroVisual = document.querySelector('.hero-visual');
  const scroll3DItems = document.querySelectorAll(
    '.about-editorial, .highlight-card, .skill-card, .timeline-item, .case-card, .tools-group, .edu-card'
  );

  let scrollRafId = null;

  const resetScroll3D = () => {
    if (heroWatermark) heroWatermark.style.transform = '';
    if (heroVisual) heroVisual.style.transform = '';
    scroll3DItems.forEach((el) => {
      el.style.removeProperty('--scroll-ty');
      el.style.removeProperty('--scroll-tz');
      el.style.removeProperty('--scroll-rx');
      el.style.removeProperty('--scroll-scale');
    });
  };

  const applyScroll3D = () => {
    scrollRafId = null;
    if (reducedMotionQuery.matches) {
      resetScroll3D();
      return;
    }

    const scrollY = window.scrollY;
    const vh = window.innerHeight || 800;

    if (heroWatermark) {
      const wmY = Math.min(scrollY * 0.22, 160);
      const wmScale = Math.max(0.92, 1 - scrollY * 0.00018);
      heroWatermark.style.transform = `translate3d(-50%, ${wmY.toFixed(1)}px, -40px) scale(${wmScale.toFixed(3)})`;
    }

    if (heroVisual && scrollY < vh * 1.2) {
      const progress = Math.min(scrollY / vh, 1);
      const visY = progress * 28;
      const visRx = progress * 4.5;
      const visRy = progress * -3.5;
      heroVisual.style.transform = `perspective(1200px) translate3d(0, ${visY.toFixed(1)}px, ${(-progress * 18).toFixed(1)}px) rotateX(${visRx.toFixed(2)}deg) rotateY(${visRy.toFixed(2)}deg)`;
    } else if (heroVisual) {
      heroVisual.style.transform = '';
    }

    scroll3DItems.forEach((el) => {
      if (!el.classList.contains('is-visible')) return;
      // Skip modifying transform if card is actively hovered on desktop
      if (el.matches(':hover') && canAnimateMotion()) return;

      const rect = el.getBoundingClientRect();
      if (rect.bottom < -60 || rect.top > vh + 60) return;

      const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / (vh * 0.65);
      const clamped = Math.max(-1, Math.min(1, centerOffset));

      const rx = (-clamped * 3.8).toFixed(2);
      const ty = (clamped * 10).toFixed(2);
      const tz = ((1 - Math.abs(clamped)) * 12 - 6).toFixed(2);
      const sc = (1 - Math.abs(clamped) * 0.014).toFixed(4);

      el.style.setProperty('--scroll-rx', `${rx}deg`);
      el.style.setProperty('--scroll-ty', `${ty}px`);
      el.style.setProperty('--scroll-tz', `${tz}px`);
      el.style.setProperty('--scroll-scale', sc);
    });
  };

  const requestScroll3D = () => {
    if (scrollRafId) return;
    scrollRafId = requestAnimationFrame(applyScroll3D);
  };

  window.addEventListener('scroll', requestScroll3D, { passive: true });
  window.addEventListener('resize', requestScroll3D, { passive: true });
  reducedMotionQuery.addEventListener('change', () => {
    if (reducedMotionQuery.matches) {
      resetScroll3D();
    } else {
      requestScroll3D();
    }
  });
  requestScroll3D();

  /* ------------------------------------------------------------------------
     4. Hero Layered 3D Portrait Parallax
     ------------------------------------------------------------------------ */
  const portraitStage = document.querySelector('[data-parallax-stage]');

  if (portraitStage) {
    const layers = portraitStage.querySelectorAll('[data-depth]');
    let rafId = null;

    const resetPortrait = () => {
      portraitStage.style.transform = '';
      layers.forEach((layer) => {
        layer.style.transform = '';
      });
    };

    portraitStage.addEventListener('mousemove', (event) => {
      if (!canAnimateMotion()) return;

      const rect = portraitStage.getBoundingClientRect();
      const normX = (event.clientX - rect.left) / rect.width - 0.5;
      const normY = (event.clientY - rect.top) / rect.height - 0.5;

      if (rafId) cancelAnimationFrame(rafId);

      rafId = requestAnimationFrame(() => {
        const rotateY = (normX * 10).toFixed(2);
        const rotateX = (-normY * 9).toFixed(2);
        portraitStage.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

        layers.forEach((layer) => {
          const depth = Number(layer.getAttribute('data-depth')) || 0;
          const moveX = (normX * depth * 0.48).toFixed(2);
          const moveY = (normY * depth * 0.48).toFixed(2);
          layer.style.transform = `translate3d(${moveX}px, ${moveY}px, ${depth}px)`;
        });
      });
    });

    portraitStage.addEventListener('mouseleave', () => {
      if (rafId) cancelAnimationFrame(rafId);
      resetPortrait();
    });

    reducedMotionQuery.addEventListener('change', () => {
      if (reducedMotionQuery.matches) {
        resetPortrait();
        showAllReveals();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Gentle 3D Card Tilt on Hover (Skills, Work, Highlights, Education)
     ------------------------------------------------------------------------ */
  const tiltCards = document.querySelectorAll('.tilt-card');

  tiltCards.forEach((card) => {
    let cardRaf = null;

    card.addEventListener('mousemove', (event) => {
      if (!canAnimateMotion()) return;

      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const normX = x / rect.width - 0.5;
      const normY = y / rect.height - 0.5;

      if (cardRaf) cancelAnimationFrame(cardRaf);

      cardRaf = requestAnimationFrame(() => {
        const rotateY = (normX * 6.5).toFixed(2);
        const rotateX = (-normY * 6.5).toFixed(2);
        card.style.setProperty('--mouse-x', `${((x / rect.width) * 100).toFixed(1)}%`);
        card.style.setProperty('--mouse-y', `${((y / rect.height) * 100).toFixed(1)}%`);
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
      });
    });

    card.addEventListener('mouseleave', () => {
      if (cardRaf) cancelAnimationFrame(cardRaf);
      card.style.transform = '';
    });
  });

  /* ------------------------------------------------------------------------
     6. Case Study Placeholder Template Drawers
     ------------------------------------------------------------------------ */
  const briefButtons = document.querySelectorAll('[data-case-toggle]');

  briefButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-case-toggle');
      const drawer = targetId ? document.getElementById(targetId) : null;
      if (!drawer) return;

      const isExpanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!isExpanded));
      drawer.hidden = isExpanded;
    });
  });

  /* ------------------------------------------------------------------------
     7. Copy Email Button
     ------------------------------------------------------------------------ */
  const copyButtons = document.querySelectorAll('[data-copy]');

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy');
      if (!text) return;

      try {
        await navigator.clipboard.writeText(text);
        const original = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(() => {
          btn.textContent = original;
        }, 2000);
      } catch {
        btn.textContent = text;
      }
    });
  });

  /* ------------------------------------------------------------------------
     8. Contact Form Validation & Submission
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');

  if (contactForm) {
    const nameInput = document.getElementById('sender-name');
    const emailInput = document.getElementById('sender-email');
    const topicInput = document.getElementById('enquiry-topic');
    const messageInput = document.getElementById('sender-message');

    const errorName = document.getElementById('error-name');
    const errorEmail = document.getElementById('error-email');
    const errorMessage = document.getElementById('error-message');
    const formStatus = document.getElementById('form-status');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const clearErrors = () => {
      errorName.textContent = '';
      errorEmail.textContent = '';
      errorMessage.textContent = '';
      nameInput.removeAttribute('aria-invalid');
      emailInput.removeAttribute('aria-invalid');
      messageInput.removeAttribute('aria-invalid');
    };

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      clearErrors();
      formStatus.hidden = true;

      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const topicVal = topicInput.value;
      const messageVal = messageInput.value.trim();

      let firstInvalid = null;

      if (!nameVal) {
        errorName.textContent = 'Please enter your name.';
        nameInput.setAttribute('aria-invalid', 'true');
        firstInvalid = firstInvalid || nameInput;
      }

      if (!emailVal || !emailRegex.test(emailVal)) {
        errorEmail.textContent = 'Please enter a valid email address.';
        emailInput.setAttribute('aria-invalid', 'true');
        firstInvalid = firstInvalid || emailInput;
      }

      if (!messageVal || messageVal.length < 10) {
        errorMessage.textContent = 'Please share a brief message (at least 10 characters).';
        messageInput.setAttribute('aria-invalid', 'true');
        firstInvalid = firstInvalid || messageInput;
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const subject = encodeURIComponent(`[Portfolio Enquiry] ${topicVal} — ${nameVal}`);
      const body = encodeURIComponent(
        `Name: ${nameVal}\nEmail: ${emailVal}\nTopic: ${topicVal}\n\nMessage:\n${messageVal}`
      );
      const mailtoHref = `mailto:Dajmal942@gmail.com?subject=${subject}&body=${body}`;

      formStatus.hidden = false;
      formStatus.innerHTML = '';

      const msgText = document.createElement('span');
      msgText.textContent = `Thank you, ${nameVal}. Your enquiry is ready — opening your email client to send to Dajmal942@gmail.com. `;

      const fallbackLink = document.createElement('a');
      fallbackLink.href = mailtoHref;
      fallbackLink.textContent = 'Click here if it did not open automatically.';
      fallbackLink.style.color = '#f2ae66';
      fallbackLink.style.textDecoration = 'underline';

      formStatus.appendChild(msgText);
      formStatus.appendChild(fallbackLink);

      window.location.href = mailtoHref;
      contactForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     9. Dynamic Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(Math.max(2026, new Date().getFullYear()));
  }
})();
