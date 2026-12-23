/* Milanjyoti Ray — Core Interactions
   Nav toggle, active nav, Focus switcher, project filter, raga audio, unchanged Google Sheets form */

document.addEventListener('DOMContentLoaded', () => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile navigation
  const header = document.getElementById('header');
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');

  const closeMenu = () => {
    if (!header || !toggle || !menu) return;
    header.classList.remove('menu-open');
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  };

  if (header && toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('is-open');
      header.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
  }

  // 2. Active nav highlight on scroll
  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = entry.target.getAttribute('id');
        navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`));
      }
    }, { rootMargin: '-30% 0px -55% 0px', threshold: 0 });
    sections.forEach((s) => spy.observe(s));
  }

  // 3. Scroll reveals with instant fallback
  const revealEls = [...document.querySelectorAll('[data-reveal]')];
  const checkReveal = () => {
    const limit = window.innerHeight * 1.15;
    revealEls.forEach((el) => {
      if (!el.classList.contains('is-in') && el.getBoundingClientRect().top < limit) {
        el.classList.add('is-in');
      }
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
    window.addEventListener('scroll', checkReveal, { passive: true });
    checkReveal();
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  // 4. About Focus Switcher
  const focusData = {
    defence: {
      title: 'Autonomous systems & AI architecture',
      text: 'Leading product vision, AI architecture, and mission control strategy at AstraNex Defence across land, air, and maritime unmanned platforms aligned with Atmanirbhar Bharat.',
      items: ['Autonomous Systems Strategy', 'Computer Vision & TensorFlow / Keras', 'Multi-tool LLM Agent Orchestration']
    },
    web: {
      title: 'Full-stack platforms & WebOps',
      text: 'Building reliable web applications, REST APIs, and event telemetry portals across Flask, SQLAlchemy, JavaScript, React, Node.js, and AVASYA Society infrastructure.',
      items: ['HTML5, CSS3, JavaScript, React, Node.js', 'Flask, SQLAlchemy & Cybersecurity', 'Cloud & telemetry portals for AVASYA']
    },
    writing: {
      title: 'Author & student reflection',
      text: 'Sharing grounded perspectives on high-stakes academic pressure and identity beyond exams through my published book on Notion Press.',
      items: ['Competitive Exams: Life Beyond The Challenge', 'Published through Notion Press', 'Classical raga guitar player']
    }
  };

  const focusTabs = [...document.querySelectorAll('.focus-tab')];
  const focusBody = document.getElementById('focus-body');
  if (focusTabs.length && focusBody) {
    focusTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const d = focusData[tab.dataset.tab];
        if (!d) return;
        focusTabs.forEach((t) => {
          const on = t === tab;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', String(on));
        });
        focusBody.innerHTML = `
          <h3 class="focus-title">${d.title}</h3>
          <p class="focus-text">${d.text}</p>
          <ul class="focus-list">${d.items.map((item) => `<li>${item}</li>`).join('')}</ul>
        `;
      });
    });
  }

  // 5. Project Category Filter
  const filterBtns = [...document.querySelectorAll('.pill-btn')];
  const cards = [...document.querySelectorAll('.proj-card')];
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      cards.forEach((card) => {
        const show = target === 'all' || card.dataset.category === target;
        card.hidden = !show;
        if (show) card.classList.add('is-in');
      });
    });
  });

  // 6. Raga Guitar Audio Toggle
  const audio = document.getElementById('bg-audio');
  const audioToggle = document.getElementById('audio-toggle');
  const audioLabel = document.getElementById('audio-label');
  const footerAudio = document.getElementById('footer-audio-btn');
  window.__ragaPlaying = false;

  const syncAudio = (playing) => {
    window.__ragaPlaying = playing;
    if (audioToggle) {
      audioToggle.classList.toggle('is-playing', playing);
      audioToggle.setAttribute('aria-pressed', String(playing));
    }
    if (audioLabel) audioLabel.textContent = playing ? 'Playing' : 'Raga';
    if (footerAudio) footerAudio.textContent = playing ? 'Pause raga guitar' : 'Play raga guitar';
  };

  const toggleAudio = () => {
    if (!audio) return;
    if (window.__ragaPlaying) {
      audio.pause();
      syncAudio(false);
    } else {
      audio.play().then(() => syncAudio(true)).catch(() => {
        if (audioLabel) audioLabel.textContent = 'Unavailable';
      });
    }
  };
  if (audioToggle) audioToggle.addEventListener('click', toggleAudio);
  if (footerAudio) footerAudio.addEventListener('click', toggleAudio);

  // 7. Google Sheets Contact Form (EXACT unchanged Apps Script URL & fields)
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const statusEl = document.getElementById('form-status');
  const scriptURL = 'https://script.google.com/macros/s/AKfycbzwHCinWDfBkGdFe5l9U0ew7AjqnDNBL13bG67I3ir4rfpG0fGVmswndepOjUO-MW6U/exec';

  if (form && submitBtn && statusEl) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submitBtn.textContent = 'Sending…';
      submitBtn.disabled = true;
      statusEl.className = 'form-status';
      statusEl.textContent = 'Submitting your message…';

      fetch(scriptURL, { method: 'POST', body: new FormData(form) })
        .then((res) => res.text())
        .then(() => {
          statusEl.textContent = 'Message sent. Thank you for reaching out.';
          statusEl.className = 'form-status is-ok';
          form.reset();
        })
        .catch(() => {
          statusEl.textContent = 'Could not send right now. Please email milanjyoti@astranexdefence.com.';
          statusEl.className = 'form-status is-err';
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
