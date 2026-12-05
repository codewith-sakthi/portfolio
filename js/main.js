/* ==========================================================================
   SAKTHIVADIVELAN N — Portfolio Interactions (Vanilla JavaScript)
   ========================================================================== */

(function () {
  'use strict';

  const TARGET_EMAIL = 'sakthivadivelann@gmail.com';
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const THEME_STORAGE_KEY = 'portfolio-theme';

  document.documentElement.classList.add('js-enabled');

  /* ------------------------------------------------------------------------
     1. Theme Toggle (Light / Dark)
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }

    const toggles = document.querySelectorAll('[data-theme-toggle]');
    toggles.forEach((btn) => {
      const isDark = theme === 'dark';
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    });
  }

  function initTheme() {
    let savedTheme = 'light';
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'dark' || stored === 'light') {
        savedTheme = stored;
      }
    } catch (err) {
      savedTheme = 'light';
    }

    applyTheme(savedTheme);

    const toggles = document.querySelectorAll('[data-theme-toggle]');
    toggles.forEach((btn) => {
      btn.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const nextTheme = isDark ? 'light' : 'dark';
        applyTheme(nextTheme);
        try {
          localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        } catch (err) {
          // Ignore storage restrictions
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Footer Year
     ------------------------------------------------------------------------ */
  function initCurrentYear() {
    const yearNodes = document.querySelectorAll('[data-current-year]');
    const year = String(new Date().getFullYear());
    yearNodes.forEach((node) => {
      node.textContent = year;
    });
  }

  /* ------------------------------------------------------------------------
     3. Sticky Header, Mobile Navigation Menu & Scroll-Spy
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
      if (window.innerWidth > 860 && nav.classList.contains('is-open')) {
        closeMenu();
      }
    });

    // Scroll-spy for single-page section links (#home, #about, etc.)
    const sectionLinks = Array.from(nav.querySelectorAll('a[href^="#"]'));
    if (sectionLinks.length && 'IntersectionObserver' in window) {
      const sections = sectionLinks
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

      if (sections.length) {
        const setActiveLink = (id) => {
          sectionLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('is-active', matches);
            if (matches) {
              link.setAttribute('aria-current', 'page');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        };

        const spyObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                setActiveLink(entry.target.id);
              }
            });
          },
          {
            rootMargin: '-35% 0px -55% 0px',
            threshold: 0
          }
        );

        sections.forEach((sec) => spyObserver.observe(sec));
      }
    }
  }

  /* ------------------------------------------------------------------------
     4. Intersection Observer Scroll Reveal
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
     5. Contact Form Frontend Validation & Email-Client Submission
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
      const formPanel = form.closest('.contact-form-panel') || form.parentElement;
      const topicChips = formPanel ? Array.from(formPanel.querySelectorAll('[data-topic-chip]')) : [];
      const charCountEl = form.querySelector('[data-char-count]');
      const messageInput = form.elements.message;
      const subjectInput = form.elements.subject;

      topicChips.forEach((chip) => {
        chip.addEventListener('click', () => {
          topicChips.forEach((c) => {
            c.classList.remove('is-selected');
            c.setAttribute('aria-pressed', 'false');
          });
          chip.classList.add('is-selected');
          chip.setAttribute('aria-pressed', 'true');

          if (subjectInput) {
            subjectInput.value = chip.getAttribute('data-topic-chip') || chip.textContent.trim();
            setFieldError(form, subjectInput, '');
          }
        });
      });

      if (messageInput && charCountEl) {
        const updateCount = () => {
          const len = messageInput.value.trim().length;
          charCountEl.textContent = len < 10 ? `${len} chars (min 10)` : `${len} chars`;
        };
        updateCount();
        messageInput.addEventListener('input', updateCount);
      }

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
     6. Live GitHub Profile & Top 4 Repositories
     ------------------------------------------------------------------------ */
  async function initGitHubProfile() {
    const containers = document.querySelectorAll('[data-github-username]');
    if (!containers.length) return;

    const username = containers[0].getAttribute('data-github-username');
    if (!username) return;

    const cacheKey = `gh-profile-${username}`;
    const cacheMaxAgeMs = 6 * 60 * 60 * 1000;

    const applyUserAndRepos = (userData, reposData) => {
      if (!userData) return;
      containers.forEach((root) => {
        const avatarWrap = root.querySelector('[data-gh-avatar]');
        const nameEl = root.querySelector('[data-gh-name]');
        const bioEl = root.querySelector('[data-gh-bio]');
        const reposCountEl = root.querySelector('[data-gh-repos-count]');
        const followersEl = root.querySelector('[data-gh-followers]');
        const followingEl = root.querySelector('[data-gh-following]');
        const reposListEl = root.querySelector('[data-gh-repos-list]');

        if (avatarWrap && userData.avatar_url) {
          const img = document.createElement('img');
          img.src = userData.avatar_url;
          img.alt = `${userData.name || username} GitHub avatar`;
          img.loading = 'lazy';
          avatarWrap.replaceChildren(img);
        }

        if (nameEl && userData.name) nameEl.textContent = userData.name;
        if (bioEl && userData.bio) bioEl.textContent = userData.bio;

        if (reposCountEl && typeof userData.public_repos === 'number') {
          reposCountEl.textContent = String(userData.public_repos);
        }
        if (followersEl && typeof userData.followers === 'number') {
          followersEl.textContent = String(userData.followers);
        }
        if (followingEl && typeof userData.following === 'number') {
          followingEl.textContent = String(userData.following);
        }

        if (reposListEl && Array.isArray(reposData) && reposData.length) {
          reposListEl.replaceChildren();
          reposData.slice(0, 4).forEach((repo) => {
            const card = document.createElement('a');
            card.className = 'github-repo-card';
            card.href = repo.html_url;
            card.target = '_blank';
            card.rel = 'noopener noreferrer';

            const title = document.createElement('div');
            title.className = 'github-repo-name';
            title.textContent = repo.name;

            const desc = document.createElement('p');
            desc.className = 'github-repo-desc';
            desc.textContent = repo.description || 'Public repository on GitHub.';

            const meta = document.createElement('div');
            meta.className = 'github-repo-meta';

            const lang = document.createElement('span');
            lang.textContent = repo.language || 'Repository';

            const stars = document.createElement('span');
            stars.textContent = `Stars: ${repo.stargazers_count ?? 0}`;

            meta.append(lang, stars);
            card.append(title, desc, meta);
            reposListEl.appendChild(card);
          });
        }
      });
    };

    try {
      const cachedRaw = localStorage.getItem(cacheKey);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && cached.user) applyUserAndRepos(cached.user, cached.repos || []);
        if (cached && Date.now() - cached.ts < cacheMaxAgeMs) {
          return;
        }
      }
    } catch (err) {
      // Ignore storage parsing errors
    }

    if (typeof window.fetch !== 'function') return;

    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}`),
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=4`)
      ]);
      if (userRes.ok) {
        const liveUser = await userRes.json();
        const liveRepos = reposRes.ok ? await reposRes.json() : [];
        applyUserAndRepos(liveUser, liveRepos);
        try {
          localStorage.setItem(
            cacheKey,
            JSON.stringify({
              ts: Date.now(),
              user: liveUser,
              repos: liveRepos
            })
          );
        } catch (err) {
          // Ignore storage quota errors
        }
      }
    } catch (err) {
      // GitHub REST API rate-limited or offline: keep verified static baseline
    }
  }

  /* ------------------------------------------------------------------------
     7. Certifications Carousel & Lightbox Preview
     ------------------------------------------------------------------------ */
  function initCertificationCarousels() {
    const carousels = document.querySelectorAll('[data-cert-carousel]');
    carousels.forEach((carousel) => {
      const track = carousel.querySelector('[data-cert-track]');
      const progressFill = carousel.querySelector('[data-cert-progress]');
      const prevBtn = carousel.querySelector('[data-cert-prev]');
      const nextBtn = carousel.querySelector('[data-cert-next]');
      if (!track) return;

      const updateProgress = () => {
        if (!progressFill) return;
        const maxScroll = track.scrollWidth - track.clientWidth;
        if (maxScroll <= 2) {
          progressFill.style.width = '100%';
          return;
        }
        const visibleRatio = track.clientWidth / track.scrollWidth;
        const scrollRatio = track.scrollLeft / maxScroll;
        const fillPct = Math.min(100, Math.max(25, (visibleRatio + scrollRatio * (1 - visibleRatio)) * 100));
        progressFill.style.width = `${fillPct.toFixed(1)}%`;
      };

      updateProgress();
      track.addEventListener('scroll', updateProgress, { passive: true });
      window.addEventListener('resize', updateProgress);

      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          track.scrollBy({ left: -310, behavior: 'smooth' });
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          track.scrollBy({ left: 310, behavior: 'smooth' });
        });
      }
    });

    const modal = document.querySelector('[data-cert-modal]');
    if (!modal) return;

    const modalImg = modal.querySelector('[data-cert-modal-img]');
    const modalTitle = modal.querySelector('[data-cert-modal-title]');
    const modalMeta = modal.querySelector('[data-cert-modal-meta]');
    const closeBtn = modal.querySelector('[data-cert-close]');
    let lastTrigger = null;

    const closeModal = () => {
      modal.hidden = true;
      if (lastTrigger) lastTrigger.focus();
    };

    document.querySelectorAll('[data-cert-card]').forEach((card) => {
      card.addEventListener('click', () => {
        lastTrigger = card;
        if (modalImg) {
          modalImg.src = card.getAttribute('data-cert-src') || '';
          modalImg.alt = card.getAttribute('data-cert-title') || 'Certificate preview';
        }
        if (modalTitle) {
          modalTitle.textContent = card.getAttribute('data-cert-title') || '';
        }
        if (modalMeta) {
          modalMeta.textContent = card.getAttribute('data-cert-meta') || '';
        }
        modal.hidden = false;
        if (closeBtn) closeBtn.focus();
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }

    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Cursor-Interactive 3D Tilt Profile Card
     ------------------------------------------------------------------------ */
  function initProfileTilt() {
    const cards = document.querySelectorAll('[data-tilt-card]');
    if (!cards.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (prefersReducedMotion || !supportsHover) return;

    cards.forEach((card) => {
      let frameId = null;

      const resetCard = () => {
        if (frameId) {
          cancelAnimationFrame(frameId);
          frameId = null;
        }
        card.classList.remove('is-tilting');
        card.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
      };

      card.addEventListener('mousemove', (event) => {
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const relX = (event.clientX - rect.left) / rect.width;
        const relY = (event.clientY - rect.top) / rect.height;
        const rotateY = (relX - 0.5) * 16;
        const rotateX = (0.5 - relY) * 14;

        if (frameId) cancelAnimationFrame(frameId);
        frameId = requestAnimationFrame(() => {
          card.classList.add('is-tilting');
          card.style.setProperty('--pointer-x', `${(relX * 100).toFixed(1)}%`);
          card.style.setProperty('--pointer-y', `${(relY * 100).toFixed(1)}%`);
          card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.02)`;
        });
      });

      card.addEventListener('mouseleave', resetCard);
      card.addEventListener('blur', resetCard);
    });
  }

  /* ------------------------------------------------------------------------
     Initialize
     ------------------------------------------------------------------------ */
  initTheme();

  document.addEventListener('DOMContentLoaded', () => {
    initCurrentYear();
    initNavigation();
    initScrollReveal();
    initContactForms();
    initGitHubProfile();
    initCertificationCarousels();
    initProfileTilt();
  });
})();
