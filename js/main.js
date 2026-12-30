/* ==========================================================================
   Clínica Veterinaria de Perros y Gatos — Oaxaca de Juárez
   Pure Vanilla JS (no external dependencies)
   ========================================================================== */

(() => {
  'use strict';

  /* 1. Sticky Navbar Elevation on Scroll */
  const navbar = document.getElementById('navbar');
  if (navbar) {
    const updateNavbarScroll = () => {
      navbar.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    updateNavbarScroll();
    window.addEventListener('scroll', updateNavbarScroll, { passive: true });
  }

  /* 2. Accessible Mobile Navigation Menu */
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');

  if (navToggle && navMenu) {
    const updateMenuHeight = () => {
      if (navbar && navToggle.getAttribute('aria-expanded') === 'true') {
        navMenu.style.setProperty('--nav-menu-top', `${Math.ceil(navbar.getBoundingClientRect().bottom)}px`);
      }
    };

    const setMenuOpen = (isOpen) => {
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute(
        'aria-label',
        isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
      );
      navMenu.classList.toggle('is-open', isOpen);
      if (isOpen) updateMenuHeight();
    };

    window.addEventListener('resize', updateMenuHeight);
    window.addEventListener('scroll', updateMenuHeight, { passive: true });

    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        navToggle.getAttribute('aria-expanded') === 'true' &&
        !navMenu.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  /* 3. Accessible FAQ Accordion */
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));

  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');

      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        const otherTrigger = other.querySelector('.faq-trigger');
        if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* 4. Live Clinic Status Indicator (Oaxaca / America/Mexico_City) */
  const statusElements = document.querySelectorAll('[data-clinic-status]');

  const getClinicStatus = () => {
    try {
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Mexico_City',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });

      const parts = formatter.formatToParts(new Date());
      const weekday = parts.find((p) => p.type === 'weekday')?.value || '';
      const rawHour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
      const hour = rawHour === 24 ? 0 : rawHour;
      const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
      const minutesNow = hour * 60 + minute;

      const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      const day = dayMap[weekday];
      if (day === undefined) return null;

      const openMinutes = 12 * 60; // 12:00 PM
      const closeMonFri = 20 * 60; // 8:00 PM
      const closeSat = 18 * 60;    // 6:00 PM

      if (day >= 1 && day <= 5) {
        if (minutesNow >= openMinutes && minutesNow < closeMonFri) {
          return { open: true, text: 'Abierto ahora · Cierra 8:00 PM' };
        }
        if (minutesNow < openMinutes) {
          return { open: false, text: 'Abre hoy a las 12:00 PM' };
        }
        return {
          open: false,
          text: day === 5 ? 'Abre mañana (sáb) 12:00 PM' : 'Abre mañana a las 12:00 PM',
        };
      }

      if (day === 6) {
        if (minutesNow >= openMinutes && minutesNow < closeSat) {
          return { open: true, text: 'Abierto ahora · Cierra 6:00 PM' };
        }
        if (minutesNow < openMinutes) {
          return { open: false, text: 'Abre hoy a las 12:00 PM' };
        }
        return { open: false, text: 'Abre el lunes a las 12:00 PM' };
      }

      return { open: false, text: 'Cerrado · Abre lunes 12:00 PM' };
    } catch {
      return null;
    }
  };

  if (statusElements.length > 0) {
    const status = getClinicStatus();
    if (status) {
      statusElements.forEach((el) => {
        el.textContent = status.text;
        el.classList.toggle('is-open', status.open);
        el.classList.toggle('is-closed', !status.open);
      });
    }
  }

  /* 5. Gentle Scroll Reveal via IntersectionObserver */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = document.querySelectorAll('.reveal');

  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealItems.length > 0) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* 6. Current Year in Footer */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
