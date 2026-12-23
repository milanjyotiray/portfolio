/* Milanjyoti Ray — Core site interactions
   Nav contrast switch, mobile menu, work ledger preview, scroll reveals, ink fill, audio toggle, Google Sheets form */

document.addEventListener('DOMContentLoaded', () => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile navigation toggle
  const nav = document.getElementById('site-nav');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');

  const closeMenu = () => {
    if (!navMenu || !navToggle || !nav) return;
    navMenu.classList.remove('is-open');
    nav.classList.remove('menu-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
  };

  if (navToggle && navMenu && nav) {
    navToggle.addEventListener('click', () => {
      const open = navMenu.classList.toggle('is-open');
      nav.classList.toggle('menu-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  // 2. Header ink adapts when scrolling off the warm paper hero top
  const hero = document.querySelector('.hero');
  if (nav && hero) {
    const syncNav = () => {
      const pastPaper = window.scrollY > hero.offsetHeight * 0.44;
      nav.classList.toggle('is-dark', pastPaper);
    };
    window.addEventListener('scroll', syncNav, { passive: true });
    window.addEventListener('resize', syncNav, { passive: true });
    syncNav();
  }

  // 3. Staggered reveal on scroll (once) — generous margin + scroll fallback so nothing ever stays hidden
  const revealEls = [...document.querySelectorAll('[data-reveal]')];
  const revealVisible = () => {
    const cutoff = window.innerHeight * 1.15;
    revealEls.forEach((el) => {
      if (el.classList.contains('is-in')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < cutoff) el.classList.add('is-in');
    });
  };
  if (revealEls.length && !reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px 15% 0px', threshold: 0 });
    revealEls.forEach((el) => io.observe(el));
    window.addEventListener('scroll', revealVisible, { passive: true });
    revealVisible();
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  // 4. Ink fill on the display stats sentence
  document.querySelectorAll('[data-fill]').forEach((el) => {
    if (reduced || !CSS.supports('animation-timeline: view()')) return;
    const nodes = [...el.childNodes];
    const frag = document.createDocumentFragment();
    nodes.forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE && node.classList.contains('stat-num')) {
        const span = document.createElement('span');
        span.className = 'is-num';
        span.textContent = node.textContent;
        frag.appendChild(span);
      } else {
        const parts = node.textContent.split(/(\s+)/);
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
          } else {
            const span = document.createElement('span');
            span.textContent = part;
            frag.appendChild(span);
          }
        });
      }
    });
    el.replaceChildren(frag);
    el.classList.add('is-filling');
  });

  // 5. Work ledger interactive side preview (desktop) + accordion (mobile)
  const items = [...document.querySelectorAll('.ledger-item')];
  const previewImg = document.getElementById('preview-img');
  const previewTitle = document.getElementById('preview-title');
  const previewDesc = document.getElementById('preview-desc');
  const previewTech = document.getElementById('preview-tech');
  const previewLive = document.getElementById('preview-live');
  const previewRepo = document.getElementById('preview-repo');
  let swapTimer = null;

  const selectProject = (item) => {
    items.forEach((el) => {
      const active = el === item;
      el.classList.toggle('is-selected', active);
      const btn = el.querySelector('.ledger-row');
      if (btn) btn.setAttribute('aria-expanded', String(active));
    });

    if (!previewImg) return;
    const nextSrc = item.dataset.img;
    if (previewTitle) previewTitle.textContent = item.querySelector('.ledger-name').textContent;
    if (previewDesc) previewDesc.textContent = item.dataset.desc || '';
    if (previewTech) previewTech.textContent = item.dataset.tech || '';
    if (previewLive) {
      previewLive.href = item.dataset.live || '#';
      previewLive.textContent = item.dataset.liveLabel || 'Live demo';
    }
    if (previewRepo) previewRepo.href = item.dataset.repo || '#';

    if (nextSrc && previewImg.getAttribute('src') !== nextSrc) {
      clearTimeout(swapTimer);
      previewImg.classList.add('is-swapping');
      swapTimer = setTimeout(() => {
        previewImg.src = nextSrc;
        previewImg.alt = item.dataset.alt || '';
        previewImg.classList.remove('is-swapping');
      }, 110);
    }
  };

  items.forEach((item) => {
    const btn = item.querySelector('.ledger-row');
    if (!btn) return;
    btn.addEventListener('pointerenter', () => {
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        selectProject(item);
      }
    });
    btn.addEventListener('focus', () => selectProject(item));
    btn.addEventListener('click', () => selectProject(item));
  });

  // 6. Raga Guitar Audio Toggle (shared state across hero wave & footer button)
  const audio = document.getElementById('bg-audio');
  const audioToggle = document.getElementById('audio-toggle');
  const audioLabel = document.getElementById('audio-label');
  const footerAudioBtn = document.getElementById('footer-audio-btn');
  window.__ragaPlaying = false;

  const syncAudioUI = (playing) => {
    window.__ragaPlaying = playing;
    if (audioToggle) {
      audioToggle.classList.toggle('is-playing', playing);
      audioToggle.setAttribute('aria-pressed', String(playing));
    }
    if (audioLabel) audioLabel.textContent = playing ? 'Playing' : 'Raga';
    if (footerAudioBtn) footerAudioBtn.textContent = playing ? 'Pause raga guitar' : 'Play raga guitar';
  };

  const toggleAudio = () => {
    if (!audio) return;
    if (window.__ragaPlaying) {
      audio.pause();
      syncAudioUI(false);
    } else {
      audio.play().then(() => {
        syncAudioUI(true);
      }).catch(() => {
        if (audioLabel) audioLabel.textContent = 'Unavailable';
      });
    }
  };

  if (audioToggle) audioToggle.addEventListener('click', toggleAudio);
  if (footerAudioBtn) footerAudioBtn.addEventListener('click', toggleAudio);

  // 7. Google Sheets Contact Form Submission (preserved endpoint & fields)
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const formStatus = document.getElementById('form-status');
  const scriptURL = 'https://script.google.com/macros/s/AKfycbzwHCinWDfBkGdFe5l9U0ew7AjqnDNBL13bG67I3ir4rfpG0fGVmswndepOjUO-MW6U/exec';

  if (contactForm && submitBtn && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      submitBtn.textContent = 'Sending…';
      submitBtn.disabled = true;
      formStatus.className = 'form-status';
      formStatus.textContent = 'Submitting your message…';

      const formData = new FormData(contactForm);
      fetch(scriptURL, { method: 'POST', body: formData })
        .then((response) => response.text())
        .then(() => {
          formStatus.textContent = 'Message sent. Thank you for reaching out.';
          formStatus.className = 'form-status is-ok';
          contactForm.reset();
        })
        .catch(() => {
          formStatus.textContent = 'Could not send right now. Please email milanjyoti@astranexdefence.com.';
          formStatus.className = 'form-status is-err';
        })
        .finally(() => {
          setTimeout(() => {
            submitBtn.textContent = 'Send message';
            submitBtn.disabled = false;
          }, 1200);
        });
    });
  }
});
