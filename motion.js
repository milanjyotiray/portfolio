/* Milanjyoti Ray — Original Avionics & AI Motion Graphics
   1. Hero interactive coordinate grid & cursor-tracking amber ring
   2. AstraNex Defence interactive multi-domain radar (clickable Air / Land / Maritime filter)
   3. CrashLab live black-box amber telemetry strip
   4. Interactive MNIST center-of-mass preprocessor */

(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

  /* -------------------------------------------------------------
     1. HERO COORDINATE GRID & ALTITUDE RING
     ------------------------------------------------------------- */
  const heroCanvas = document.getElementById('hero-grid-canvas');
  if (heroCanvas) {
    const ctx = heroCanvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, t = 0;
    let mx = 0.72, my = 0.45;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = heroCanvas.clientWidth;
      h = heroCanvas.clientHeight;
      heroCanvas.width = Math.max(1, Math.floor(w * dpr));
      heroCanvas.height = Math.max(1, Math.floor(h * dpr));
    };

    window.addEventListener('pointermove', (e) => {
      mx = e.clientX / Math.max(window.innerWidth, 1);
      my = e.clientY / Math.max(window.innerHeight, 1);
    }, { passive: true });

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Subtle dot coordinate field
      const step = 48;
      ctx.fillStyle = 'rgba(243, 241, 236, 0.06)';
      for (let x = step / 2; x < w; x += step) {
        for (let y = step / 2; y < h; y += step) {
          ctx.fillRect(x, y, 1.5, 1.5);
        }
      }

      // Gentle cursor-responsive amber compass ring behind portrait
      const cx = w * (0.72 + (mx - 0.5) * 0.03);
      const cy = h * (0.44 + (my - 0.5) * 0.03);
      const r = Math.min(w, h) * 0.34;

      ctx.strokeStyle = 'rgba(232, 168, 56, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, t * 0.15, t * 0.15 + Math.PI * 1.4);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(232, 168, 56, 0.08)';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.24, -t * 0.1, -t * 0.1 + Math.PI * 1.1);
      ctx.stroke();

      // Small amber orbiting marker
      const ax = cx + Math.cos(t * 0.25) * r;
      const ay = cy + Math.sin(t * 0.25) * r;
      ctx.fillStyle = 'rgba(232, 168, 56, 0.72)';
      ctx.beginPath();
      ctx.arc(ax, ay, 3, 0, Math.PI * 2);
      ctx.fill();

      if (!reduced) {
        t += window.__ragaPlaying ? 0.022 : 0.01;
        requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    draw();
  }

  /* -------------------------------------------------------------
     2. ASTRANEX DEFENCE — INTERACTIVE MULTI-DOMAIN RADAR
     ------------------------------------------------------------- */
  const radar = document.getElementById('astranex-radar');
  if (radar) {
    const ctx = radar.getContext('2d');
    const w = radar.width;
    const h = radar.height;
    let angle = 0;
    let selectedDomain = 'all';

    document.querySelectorAll('.dom-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedDomain = btn.dataset.domain || 'all';
        document.querySelectorAll('.dom-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });

    const targets = [
      { id: 'air', a: 0.65, r: 0.48, label: 'AIR' },
      { id: 'land', a: 2.35, r: 0.68, label: 'LAND' },
      { id: 'maritime', a: 4.3, r: 0.56, label: 'MARITIME' }
    ];

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxR = Math.min(w, h) * 0.42;

      for (let i = 1; i <= 3; i++) {
        ctx.strokeStyle = i === 3 ? 'rgba(232, 168, 56, 0.3)' : 'rgba(243, 241, 236, 0.09)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, (maxR / 3) * i, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Cross axis
      ctx.strokeStyle = 'rgba(243, 241, 236, 0.07)';
      ctx.beginPath();
      ctx.moveTo(cx - maxR - 14, cy);
      ctx.lineTo(cx + maxR + 14, cy);
      ctx.moveTo(cx, cy - maxR - 14);
      ctx.lineTo(cx, cy + maxR + 14);
      ctx.stroke();

      // Sweep line & wake
      ctx.strokeStyle = '#e8a838';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(232, 168, 56, 0.22)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * 0.86, angle - 0.52, angle);
      ctx.stroke();

      // Targets
      ctx.font = '700 12px Manrope, sans-serif';
      targets.forEach((tg) => {
        const active = selectedDomain === 'all' || selectedDomain === tg.id;
        const diff = Math.abs(Math.atan2(Math.sin(angle - tg.a), Math.cos(angle - tg.a)));
        const ping = active ? Math.max(0.45, 1 - diff * 0.7) : 0.14;
        const bx = cx + Math.cos(tg.a) * (maxR * tg.r);
        const by = cy + Math.sin(tg.a) * (maxR * tg.r);
        ctx.fillStyle = `rgba(232, 168, 56, ${ping.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(bx, by, active && selectedDomain !== 'all' ? 6 : 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(243, 241, 236, ${(active ? 0.95 : 0.28).toFixed(2)})`;
        ctx.fillText(tg.label, bx + 11, by + 4);
      });

      if (!reduced) {
        angle += 0.015;
        requestAnimationFrame(draw);
      }
    };
    draw();
  }

  /* -------------------------------------------------------------
     3. CRASHLAB — LIVE BLACK-BOX AMBER WAVEFORM
     ------------------------------------------------------------- */
  const wave = document.getElementById('crashlab-wave');
  if (wave) {
    const ctx = wave.getContext('2d');
    const w = wave.width;
    const h = wave.height;
    let t = 0;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const mid = h * 0.5;

      ctx.strokeStyle = 'rgba(243, 241, 236, 0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, mid);
      ctx.lineTo(w, mid);
      ctx.stroke();

      ctx.strokeStyle = '#e8a838';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const nx = x / w;
        const env = Math.sin(nx * Math.PI);
        const y = mid
          + Math.sin(nx * 20 - t * 2.4) * 16 * env
          + Math.sin(nx * 46 - t * 4.2) * 5 * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      if (!reduced) {
        t += 0.025;
        requestAnimationFrame(draw);
      }
    };
    draw();
  }

  /* -------------------------------------------------------------
     4. INTERACTIVE MNIST PREPROCESSOR
     ------------------------------------------------------------- */
  const pad = document.getElementById('digit-pad');
  const matrix = document.getElementById('digit-matrix');
  const centroidOut = document.getElementById('centroid-readout');
  const topOut = document.getElementById('top-match');
  const probList = document.getElementById('prob-list');
  const clearBtn = document.getElementById('pad-clear');
  const sampleBtn = document.getElementById('pad-sample');

  if (pad && matrix && probList) {
    const pCtx = pad.getContext('2d');
    const mCtx = matrix.getContext('2d');

    const rows = [];
    for (let d = 0; d < 10; d++) {
      const li = document.createElement('li');
      li.className = 'prob-row';
      li.innerHTML = `<span>${d}</span><span class="prob-track"><span class="prob-fill"></span></span><span class="prob-pct">0%</span>`;
      probList.appendChild(li);
      rows.push({ li, fill: li.querySelector('.prob-fill'), pct: li.querySelector('.prob-pct') });
    }

    const centerNorm = (vec) => {
      let sum = 0, sx = 0, sy = 0;
      for (let y = 0; y < 28; y++) {
        for (let x = 0; x < 28; x++) {
          const v = vec[y * 28 + x];
          sum += v; sx += x * v; sy += y * v;
        }
      }
      if (sum < 0.01) return { vec: new Float32Array(784), cx: 0.5, cy: 0.5, empty: true };
      const cx = sx / sum, cy = sy / sum;
      const dx = Math.round(13.5 - cx), dy = Math.round(13.5 - cy);
      const out = new Float32Array(784);
      for (let y = 0; y < 28; y++) {
        for (let x = 0; x < 28; x++) {
          const nx = x - dx, ny = y - dy;
          if (nx >= 0 && nx < 28 && ny >= 0 && ny < 28) out[y * 28 + x] = vec[ny * 28 + nx];
        }
      }
      return { vec: out, cx: cx / 27, cy: cy / 27, empty: false };
    };

    const makeTpl = (digit) => {
      const off = document.createElement('canvas');
      off.width = 28; off.height = 28;
      const c = off.getContext('2d');
      c.fillStyle = '#000'; c.fillRect(0, 0, 28, 28);
      c.fillStyle = '#fff'; c.font = '700 22px sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(String(digit), 14, 15);
      const data = c.getImageData(0, 0, 28, 28).data;
      const v = new Float32Array(784);
      for (let i = 0; i < 784; i++) v[i] = data[i * 4] / 255;
      return centerNorm(v).vec;
    };

    const cosine = (a, b) => {
      let dot = 0, na = 0, nb = 0;
      for (let i = 0; i < 784; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
      return na && nb ? dot / (Math.sqrt(na) * Math.sqrt(nb)) : 0;
    };

    const tpls = Array.from({ length: 10 }, (_, d) => makeTpl(d));
    const clearPad = () => { pCtx.fillStyle = '#060709'; pCtx.fillRect(0, 0, pad.width, pad.height); };

    const evaluate = () => {
      const down = document.createElement('canvas');
      down.width = 28; down.height = 28;
      const dCtx = down.getContext('2d');
      dCtx.drawImage(pad, 0, 0, 28, 28);
      const img = dCtx.getImageData(0, 0, 28, 28).data;
      const raw = new Float32Array(784);
      for (let i = 0; i < 784; i++) raw[i] = Math.max(0, (img[i * 4] - 12) / 243);

      const res = centerNorm(raw);
      if (centroidOut) centroidOut.textContent = `Centroid: ${res.cx.toFixed(2)}, ${res.cy.toFixed(2)}`;

      mCtx.fillStyle = '#060709';
      mCtx.fillRect(0, 0, matrix.width, matrix.height);
      const cell = matrix.width / 28;
      for (let y = 0; y < 28; y++) {
        for (let x = 0; x < 28; x++) {
          const v = res.vec[y * 28 + x];
          if (v > 0.03) {
            mCtx.fillStyle = `rgba(243, 241, 236, ${clamp(v * 1.15)})`;
            mCtx.fillRect(x * cell, y * cell, cell - 0.5, cell - 0.5);
          }
        }
      }

      if (!res.empty) {
        mCtx.strokeStyle = 'rgba(232, 168, 56, 0.85)';
        mCtx.lineWidth = 1;
        mCtx.beginPath();
        mCtx.moveTo(matrix.width / 2 - 8, matrix.height / 2);
        mCtx.lineTo(matrix.width / 2 + 8, matrix.height / 2);
        mCtx.moveTo(matrix.width / 2, matrix.height / 2 - 8);
        mCtx.lineTo(matrix.width / 2, matrix.height / 2 + 8);
        mCtx.stroke();
      }

      if (res.empty) {
        if (topOut) topOut.textContent = 'Draw a digit';
        rows.forEach((r) => { r.li.classList.remove('is-top'); r.fill.style.transform = 'scaleX(0)'; r.pct.textContent = '0%'; });
        return;
      }

      const scores = tpls.map((tpl) => cosine(res.vec, tpl));
      const exps = scores.map((s) => Math.exp(s * 7.5));
      const sum = exps.reduce((a, b) => a + b, 0);
      const probs = exps.map((e) => e / sum);
      let best = 0;
      for (let i = 1; i < 10; i++) if (probs[i] > probs[best]) best = i;

      if (topOut) topOut.textContent = `Estimated: ${best}`;
      rows.forEach((r, i) => {
        r.li.classList.toggle('is-top', i === best);
        r.fill.style.transform = `scaleX(${probs[i].toFixed(3)})`;
        r.pct.textContent = `${Math.round(probs[i] * 100)}%`;
      });
    };

    const drawSample = (d) => {
      clearPad();
      pCtx.strokeStyle = '#f3f1ec';
      pCtx.lineWidth = 19;
      pCtx.lineCap = 'round';
      pCtx.lineJoin = 'round';
      const paths = {
        7: [[62, 54], [178, 54], [104, 192]],
        3: [[76, 62], [158, 54], [164, 96], [112, 118], [166, 144], [158, 188], [72, 178]],
        2: [[70, 74], [112, 48], [164, 58], [164, 102], [72, 188], [174, 188]],
        8: [[120, 116], [82, 88], [90, 52], [150, 52], [160, 88], [120, 116], [76, 152], [88, 190], [154, 190], [166, 152], [120, 116]],
        5: [[166, 54], [82, 54], [78, 116], [142, 114], [166, 144], [152, 188], [76, 184]]
      };
      const pts = paths[d] || paths[7];
      pCtx.beginPath();
      pCtx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) pCtx.lineTo(pts[i][0], pts[i][1]);
      pCtx.stroke();
      evaluate();
    };

    const order = [7, 3, 2, 8, 5];
    let idx = 0, drawing = false, lx = 0, ly = 0;

    const getPos = (e) => {
      const r = pad.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * pad.width, y: ((e.clientY - r.top) / r.height) * pad.height };
    };

    pad.addEventListener('pointerdown', (e) => {
      drawing = true; pad.setPointerCapture(e.pointerId);
      const p = getPos(e); lx = p.x; ly = p.y;
      pCtx.fillStyle = '#f3f1ec';
      pCtx.beginPath(); pCtx.arc(p.x, p.y, 9.5, 0, Math.PI * 2); pCtx.fill();
      evaluate();
    });

    pad.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = getPos(e);
      pCtx.strokeStyle = '#f3f1ec'; pCtx.lineWidth = 19; pCtx.lineCap = 'round';
      pCtx.beginPath(); pCtx.moveTo(lx, ly); pCtx.lineTo(p.x, p.y); pCtx.stroke();
      lx = p.x; ly = p.y; evaluate();
    });

    const stop = () => { drawing = false; };
    pad.addEventListener('pointerup', stop);
    pad.addEventListener('pointercancel', stop);

    if (clearBtn) clearBtn.addEventListener('click', () => { clearPad(); evaluate(); });
    if (sampleBtn) sampleBtn.addEventListener('click', () => { idx = (idx + 1) % order.length; drawSample(order[idx]); });

    drawSample(7);
  }
})();
