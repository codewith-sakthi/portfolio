/* ==========================================================================
   SAKTHIVADIVELAN N — Portfolio Interactions (Vanilla JavaScript)
   ========================================================================== */

(function () {
  'use strict';

  const TARGET_EMAIL = 'sakthivadivelann@gmail.com';
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  document.documentElement.classList.add('js-enabled');

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  function initCurrentYear() {
    const yearNodes = document.querySelectorAll('[data-current-year]');
    const year = String(new Date().getFullYear());
    yearNodes.forEach((node) => {
      node.textContent = year;
    });
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header Scroll State & Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const header = document.getElementById('site-header');
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.getElementById('primary-nav');

    if (header) {
      const updateHeaderScroll = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 8);
      };
      updateHeaderScroll();
      window.addEventListener('scroll', updateHeaderScroll, { passive: true });
    }

    if (!toggle || !nav) return;

    const closeMenu = () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        nav.classList.contains('is-open') &&
        header &&
        !header.contains(event.target)
      ) {
        closeMenu();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && nav.classList.contains('is-open')) {
        closeMenu();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Intersection Observer Scroll Reveal
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const revealItems = document.querySelectorAll('[data-reveal]');
    if (!revealItems.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -30px 0px'
      }
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     4. Contact Form Frontend Validation & Email-Client Submission
     ------------------------------------------------------------------------ */
  function setFieldError(form, input, message) {
    const errorEl = form.querySelector(`[data-error-for="${input.id}"]`);
    if (message) {
      input.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
      if (errorEl) errorEl.textContent = message;
    } else {
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
      if (errorEl) errorEl.textContent = '';
    }
  }

  function validateField(input) {
    const value = input.value.trim();

    if (input.name === 'name') {
      if (!value) return 'Please enter your name.';
      if (value.length < 2) return 'Name must be at least 2 characters.';
    }

    if (input.name === 'email') {
      if (!value) return 'Please enter your email address.';
      if (!EMAIL_PATTERN.test(value)) return 'Please enter a valid email address.';
    }

    if (input.name === 'subject') {
      if (!value) return 'Please enter a subject.';
      if (value.length < 3) return 'Subject must be at least 3 characters.';
    }

    if (input.name === 'message') {
      if (!value) return 'Please enter a message.';
      if (value.length < 10) return 'Message must be at least 10 characters.';
    }

    return '';
  }

  function initContactForms() {
    const forms = document.querySelectorAll('[data-contact-form]');
    forms.forEach((form) => {
      const inputs = Array.from(form.querySelectorAll('input, textarea'));
      const statusBox = form.querySelector('[data-form-status]');

      inputs.forEach((input) => {
        input.addEventListener('input', () => {
          if (input.classList.contains('is-invalid')) {
            setFieldError(form, input, validateField(input));
          }
        });
      });

      form.addEventListener('submit', (event) => {
        event.preventDefault();

        let firstInvalid = null;
        inputs.forEach((input) => {
          const error = validateField(input);
          setFieldError(form, input, error);
          if (error && !firstInvalid) {
            firstInvalid = input;
          }
        });

        if (firstInvalid) {
          if (statusBox) statusBox.hidden = true;
          firstInvalid.focus();
          return;
        }

        const nameVal = form.elements.name.value.trim();
        const emailVal = form.elements.email.value.trim();
        const subjectVal = form.elements.subject.value.trim();
        const messageVal = form.elements.message.value.trim();

        const emailBody = [
          `Name: ${nameVal}`,
          `Reply-To: ${emailVal}`,
          '',
          messageVal
        ].join('\n');

        const mailtoUri =
          `mailto:${TARGET_EMAIL}` +
          `?subject=${encodeURIComponent(subjectVal)}` +
          `&body=${encodeURIComponent(emailBody)}`;

        if (statusBox) {
          statusBox.textContent =
            `Validation passed. Opening your email client to send this message to ${TARGET_EMAIL}.`;
          statusBox.hidden = false;
        }

        window.location.href = mailtoUri;
      });
    });

    const copyButtons = document.querySelectorAll('[data-copy-email]');
    copyButtons.forEach((button) => {
      button.addEventListener('click', async () => {
        const email = button.getAttribute('data-copy-email') || TARGET_EMAIL;
        const originalText = button.textContent;

        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(email);
          } else {
            const tempInput = document.createElement('input');
            tempInput.value = email;
            document.body.appendChild(tempInput);
            tempInput.select();
            document.execCommand('copy');
            document.body.removeChild(tempInput);
          }
          button.textContent = 'Email Copied';
          setTimeout(() => {
            button.textContent = originalText;
          }, 2200);
        } catch (err) {
          button.textContent = email;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Initialize
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initCurrentYear();
    initNavigation();
    initScrollReveal();
    initContactForms();
  });
})();
