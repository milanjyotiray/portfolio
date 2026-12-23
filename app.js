/* Milanjyoti Ray — Essential Interactions Only (no heavy animations)
   Mobile nav, active nav tracking, project filter, inquiry topic selector,
   raga guitar audio player, and EXACT unchanged Google Sheets Apps Script backend */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Navigation
  const nav = document.getElementById('site-nav');
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');

  const closeMenu = () => {
    if (!nav || !toggle || !menu) return;
    nav.classList.remove('menu-open');
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  };

  if (nav && toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('is-open');
      nav.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
  }

  // 2. Active nav highlight
  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const id = e.target.getAttribute('id');
        navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`));
      }
    }, { rootMargin: '-30% 0px -55% 0px', threshold: 0 });
    sections.forEach((s) => spy.observe(s));
  }

  // 3. Works Category Filter
  const filterBtns = [...document.querySelectorAll('.pill')];
  const workCards = [...document.querySelectorAll('.work-card')];
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      workCards.forEach((card) => {
        const show = target === 'all' || card.dataset.category === target;
        card.hidden = !show;
      });
    });
  });

  // 4. Nature of Inquiry topic selector (prefixes message cleanly without altering sheet columns)
  let selectedTopic = 'Defence / AI';
  const topicChips = [...document.querySelectorAll('.topic-chip')];
  topicChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      selectedTopic = chip.dataset.topic || 'General';
      topicChips.forEach((c) => c.classList.toggle('is-active', c === chip));
    });
  });

  // 5. Raga Guitar Audio Toggle (synced between navbar & book spotlight)
  const audio = document.getElementById('bg-audio');
  const audioToggle = document.getElementById('audio-toggle');
  const audioLabel = document.getElementById('audio-label');
  const bookAudioBtn = document.getElementById('book-audio-btn');
  let isPlaying = false;

  const syncAudio = (playing) => {
    isPlaying = playing;
    if (audioToggle) {
      audioToggle.classList.toggle('is-playing', playing);
      audioToggle.setAttribute('aria-pressed', String(playing));
    }
    if (audioLabel) audioLabel.textContent = playing ? 'On' : 'Raga';
    if (bookAudioBtn) bookAudioBtn.textContent = playing ? 'Pause Raga Guitar' : 'Play Raga Guitar';
  };

  const toggleAudio = () => {
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      syncAudio(false);
    } else {
      audio.play().then(() => syncAudio(true)).catch(() => {
        if (audioLabel) audioLabel.textContent = 'Err';
      });
    }
  };
  if (audioToggle) audioToggle.addEventListener('click', toggleAudio);
  if (bookAudioBtn) bookAudioBtn.addEventListener('click', toggleAudio);

  // 6. Google Sheets Contact Form (EXACT unchanged Apps Script URL & field names)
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

      const formData = new FormData(form);
      const rawMsg = formData.get('message') || '';
      formData.set('message', `[${selectedTopic}] ${rawMsg}`);

      fetch(scriptURL, { method: 'POST', body: formData })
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
            submitBtn.textContent = 'Send Message';
            submitBtn.disabled = false;
          }, 1200);
        });
    });
  }
});
